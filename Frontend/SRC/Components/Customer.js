import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Customers = ({ user }) => {
  const [customers, setCustomers] = useState([]);
  const [users, setUsers] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    status: 'New',
    assignedTo: [],
    notes: ''
  });
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCustomers();
    if (user.role === 'admin') {
      loadUsers();
    }
  }, [user]);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/customers');
      setCustomers(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const res = await axios.get('/users');
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const onChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const onAssignChange = e => {
    const options = e.target.options;
    const values = [];
    for (let i = 0; i < options.length; i++) {
      if (options[i].selected) {
        values.push(options[i].value);
      }
    }
    setFormData({ ...formData, assignedTo: values });
  };

  const onSubmit = async e => {
    e.preventDefault();

    try {
      if (editingId) {
        await axios.put(`/customers/${editingId}`, formData);
      } else {
        await axios.post('/customers', formData);
      }

      loadCustomers();
      resetForm();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.msg || 'Error saving customer');
    }
  };

  const editCustomer = customer => {
    // Check if user has permission to edit this customer
    if (user.role !== 'admin' &&
        !customer.assignedTo.some(u => u._id.toString() === user.id)) {
      alert('You are not authorized to edit this customer');
      return;
    }

    setFormData({
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      company: customer.company,
      status: customer.status,
      assignedTo: customer.assignedTo.map(u => u._id),
      notes: customer.notes || ''
    });
    setEditingId(customer._id);
    setShowForm(true);
  };

  const deleteCustomer = async id => {
    // Check if user has permission to delete this customer
    const customer = customers.find(c => c._id === id);
    if (user.role !== 'admin' &&
        !customer.assignedTo.some(u => u._id.toString() === user.id)) {
      alert('You are not authorized to delete this customer');
      return;
    }

    if (window.confirm('Are you sure you want to delete this customer?')) {
      try {
        await axios.delete(`/customers/${id}`);
        loadCustomers();
      } catch (err) {
        console.error(err);
        alert('Error deleting customer');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      company: '',
      status: 'New',
      assignedTo: [],
      notes: ''
    });
    setEditingId(null);
    setShowForm(false);
  };

  // Filter customers for employee view
  const displayedCustomers = user.role === 'admin'
    ? customers
    : customers.filter(c => c.assignedTo.some(u => u._id.toString() === user.id));

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Customers</h2>
        {user.role === 'admin' && (
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Hide Form' : 'Add Customer'}
          </button>
        )}
      </div>

      {showForm && user.role === 'admin' && (
        <div className="card mb-4">
          <div className="card-header">
            <h4>{editingId ? 'Edit Customer' : 'Add New Customer'}</h4>
          </div>
          <div className="card-body">
            <form onSubmit={onSubmit}>
              <div className="form-row">
                <div className="form-group col-md-6">
                  <label>Name</label>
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
                  <label>Email</label>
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
                  <label>Phone</label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={onChange}
                    className="form-control"
                    required
                  />
                </div>
                <div className="form-group col-md-6">
                  <label>Company</label>
                  <input
                    type="text"
                    name="company"
                    value={formData.company}
                    onChange={onChange}
                    className="form-control"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group col-md-6">
                  <label>Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={onChange}
                    className="form-control"
                  >
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>

                <div className="form-group col-md-6">
                  <label>Assigned To</label>
                  <select
                    name="assignedTo"
                    multiple
                    value={formData.assignedTo}
                    onChange={onAssignChange}
                    className="form-control"
                  >
                    {users.map((usr) => (  // Changed from 'user' to 'usr' to avoid naming conflict
                      <option key={usr._id} value={usr._id}>
                        {usr.name} ({usr.role})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Notes</label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={onChange}
                  className="form-control"
                  rows="3"
                ></textarea>
              </div>

              <button type="submit" className="btn btn-primary mr-2">
                {editingId ? 'Update Customer' : 'Add Customer'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={resetForm}>
                Cancel
              </button>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border" role="status">
            <span className="sr-only">Loading...</span>
          </div>
        </div>
      ) : (
        <table className="table table-striped">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Company</th>
              <th>Status</th>
              <th>Assigned To</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {displayedCustomers.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center text-muted">
                  {user.role === 'admin'
                    ? 'No customers found. Add your first customer.'
                    : 'You have no assigned customers.'}
                </td>
              </tr>
            ) : (
              displayedCustomers.map(customer => (
                <tr key={customer._id}>
                  <td>{customer.name}</td>
                  <td>{customer.email}</td>
                  <td>{customer.company}</td>
                  <td>
                    <span className={`badge ${
                      customer.status === 'New' ? 'badge-info' :
                      customer.status === 'Contacted' ? 'badge-warning' :
                      customer.status === 'In Progress' ? 'badge-success' : 'badge-dark'
                    }`}>
                      {customer.status}
                    </span>
                  </td>
                  <td>
                    {customer.assignedTo.map(usr => usr.name).join(', ')}  // Changed from 'user' to 'usr'
                  </td>
                  <td>
                    {user.role === 'admin' && (
                      <>
                        <button
                          className="btn btn-sm btn-primary mr-1"
                          onClick={() => editCustomer(customer)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => deleteCustomer(customer._id)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                    {(user.role === 'team-member' || user.role === 'crm-manager') && (
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => window.location.href = `/customers/${customer._id}`}
                      >
                        View
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Customers;