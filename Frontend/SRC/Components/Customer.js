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
    loadUsers();
  }, []);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/customers');
      setCustomers(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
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
        alert('Customer updated successfully!');
      } else {
        await axios.post('/customers', formData);
        alert('Customer added successfully!');
      }

      loadCustomers();
      resetForm();
    } catch (err) {
      console.error(err);
      alert('Error saving customer: ' + (err.response?.data?.msg || err.message));
    }
  };

  const editCustomer = customer => {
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
    if (window.confirm('Are you sure you want to delete this customer? This action cannot be undone.')) {
      try {
        await axios.delete(`/customers/${id}`);
        alert('Customer deleted successfully!');
        loadCustomers();
      } catch (err) {
        console.error(err);
        alert('Error deleting customer: ' + (err.response?.data?.msg || err.message));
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

  if (loading) {
    return (
      <div className="container mt-4">
        <h2>Customers</h2>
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
        <h2>Customers</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Hide Form' : 'Add Customer'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-4">
          <div className="card-header">
            <h4>{editingId ? 'Edit Customer' : 'Add New Customer'}</h4>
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
                  <label>Phone *</label>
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
                  <label>Company *</label>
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
                    {users.map(user => (
                      <option key={user._id} value={user._id}>
                        {user.name} ({user.role})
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
                  placeholder="Additional notes about this customer..."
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

      <div className="table-responsive">
        <table className="table table-striped table-hover">
          <thead className="thead-dark">
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Company</th>
              <th>Status</th>
              <th>Assigned To</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.map(customer => (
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
                  {customer.assignedTo && customer.assignedTo.length > 0
                    ? customer.assignedTo.map(user => user.name).join(', ')
                    : 'Not assigned'}
                </td>
                <td>{new Date(customer.date).toLocaleDateString()}</td>
                <td>
                  <button
                    className="btn btn-sm btn-primary mr-1"
                    onClick={() => editCustomer(customer)}
                    title="Edit customer"
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => deleteCustomer(customer._id)}
                    title="Delete customer"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {customers.length === 0 && (
        <div className="text-center mt-5">
          <h4>No customers found</h4>
          <p className="text-muted">Add your first customer using the "Add Customer" button above.</p>
        </div>
      )}
    </div>
  );
};

export default Customers;