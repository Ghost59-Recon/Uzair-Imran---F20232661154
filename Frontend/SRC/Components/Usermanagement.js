import React, { useState, useEffect } from 'react';
import axios from 'axios';

const UserManagement = ({ user: currentUser }) => {
  const [users, setUsers] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'team-member'
  });
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/users');
      setUsers(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const onChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const onSubmit = async e => {
    e.preventDefault();

    try {
      if (editingId) {
        await axios.put(`/users/${editingId}`, formData);
        alert('User updated successfully!');
      } else {
        await axios.post('/users', formData);
        alert('User added successfully!');
      }

      loadUsers();
      resetForm();
    } catch (err) {
      console.error(err);
      alert('Error saving user: ' + (err.response?.data?.msg || err.message));
    }
  };

  const editUser = user => {
    setFormData({
      name: user.name,
      email: user.email,
      role: user.role
    });
    setEditingId(user._id);
    setShowForm(true);
  };

  const deleteUser = async id => {
    if (id === currentUser.id) {
      alert('You cannot delete your own account!');
      return;
    }

    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      try {
        await axios.delete(`/users/${id}`);
        alert('User deleted successfully!');
        loadUsers();
      } catch (err) {
        console.error(err);
        alert('Error deleting user: ' + (err.response?.data?.msg || err.message));
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'team-member'
    });
    setEditingId(null);
    setShowForm(false);
  };

  if (loading) {
    return (
      <div className="container mt-4">
        <h2>User Management</h2>
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="sr-only">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>User Management</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Hide Form' : 'Add User'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-4">
          <div className="card-header">
            <h4>{editingId ? 'Edit User' : 'Add New User'}</h4>
          </div>
          <div className="card-body">
            <form onSubmit={onSubmit}>
              <div className="form-row">
                <div className="form-group col-md-6">
                  <label>Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={onChange}
                    className="form-control"
                    required
                  />
                </div>
                <div className="form-group col-md-6">
                  <label>Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={onChange}
                    className="form-control"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group col-md-6">
                  <label>Password {editingId ? '(Leave blank to keep current)' : '(Required)'}</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={onChange}
                    className="form-control"
                    required={!editingId}
                    placeholder={editingId ? 'Leave blank to keep current password' : ''}
                  />
                </div>
                <div className="form-group col-md-6">
                  <label>Role</label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={onChange}
                    className="form-control"
                    disabled={editingId && formData._id === currentUser.id}
                  >
                    <option value="admin">Admin</option>
                    <option value="crm-manager">CRM Manager</option>
                    <option value="team-member">Team Member</option>
                  </select>
                </div>
              </div>

              <button type="submit" className="btn btn-primary mr-2">
                {editingId ? 'Update User' : 'Add User'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={resetForm}>
                Cancel
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="table-responsive">
        <table className="table table-striped table-hover">
          <thead className="thead-dark">
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Join Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user._id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>
                  <span className={`badge ${
                    user.role === 'admin' ? 'badge-danger' :
                    user.role === 'crm-manager' ? 'badge-warning' : 'badge-info'
                  }`}>
                    {user.role}
                  </span>
                </td>
                <td>{new Date(user.date).toLocaleDateString()}</td>
                <td>
                  <button
                    className="btn btn-sm btn-primary mr-1"
                    onClick={() => editUser(user)}
                    title="Edit user"
                    disabled={user._id === currentUser.id}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => deleteUser(user._id)}
                    title="Delete user"
                    disabled={user._id === currentUser.id}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {users.length === 0 && (
        <div className="text-center mt-5">
          <h4>No users found</h4>
          <p className="text-muted">Add your first user using the "Add User" button above.</p>
        </div>
      )}
    </div>
  );
};

export default UserManagement;