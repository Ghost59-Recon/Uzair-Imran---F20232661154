import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Bar } from 'react-chartjs-2';

const Dashboard = ({ user }) => {
  const [customers, setCustomers] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    new: 0,
    contacted: 0,
    inProgress: 0,
    closed: 0
  });

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      const res = await axios.get('/customers');
      setCustomers(res.data);

      const total = res.data.length;
      const newCount = res.data.filter(c => c.status === 'New').length;
      const contactedCount = res.data.filter(c => c.status === 'Contacted').length;
      const inProgressCount = res.data.filter(c => c.status === 'In Progress').length;
      const closedCount = res.data.filter(c => c.status === 'Closed').length;

      setStats({ total, new: newCount, contacted: contactedCount, inProgress: inProgressCount, closed: closedCount });
    } catch (err) {
      console.error(err);
    }
  };

  // Show different dashboard based on role
  if (user.role === 'admin') {
    return (
      <div className="container mt-4">
        <h2>Admin Dashboard</h2>
        <div className="row mb-4">
          <div className="col-md-2">
            <div className="card text-white bg-primary">
              <div className="card-body">
                <h5 className="card-title">Total Customers</h5>
                <h3>{stats.total}</h3>
              </div>
            </div>
          </div>
          <div className="col-md-2">
            <div className="card text-white bg-info">
              <div className="card-body">
                <h5 className="card-title">New</h5>
                <h3>{stats.new}</h3>
              </div>
            </div>
          </div>
          <div className="col-md-2">
            <div className="card text-white bg-warning">
              <div className="card-body">
                <h5 className="card-title">Contacted</h5>
                <h3>{stats.contacted}</h3>
              </div>
            </div>
          </div>
          <div className="col-md-2">
            <div className="card text-white bg-success">
              <div className="card-body">
                <h5 className="card-title">In Progress</h5>
                <h3>{stats.inProgress}</h3>
              </div>
            </div>
          </div>
          <div className="col-md-2">
            <div className="card text-white bg-dark">
              <div className="card-body">
                <h5 className="card-title">Closed</h5>
                <h3>{stats.closed}</h3>
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-md-8">
            <div className="card">
              <div className="card-header">
                <h4>Customer Status Distribution</h4>
              </div>
              <div className="card-body">
                <Bar
                  data={{
                    labels: ['New', 'Contacted', 'In Progress', 'Closed'],
                    datasets: [{
                      label: 'Customer Status',
                      data: [stats.new, stats.contacted, stats.inProgress, stats.closed],
                      backgroundColor: [
                        'rgba(54, 162, 235, 0.6)',
                        'rgba(255, 206, 86, 0.6)',
                        'rgba(75, 192, 192, 0.6)',
                        'rgba(153, 102, 255, 0.6)'
                      ],
                      borderColor: [
                        'rgba(54, 162, 235, 1)',
                        'rgba(255, 206, 86, 1)',
                        'rgba(75, 192, 192, 1)',
                        'rgba(153, 102, 255, 1)'
                      ],
                      borderWidth: 1
                    }]
                  }}
                  options={{
                    responsive: true,
                    plugins: {
                      legend: {
                        position: 'top',
                      },
                      title: {
                        display: true,
                        text: 'Customer Status Distribution'
                      }
                    },
                    scales: {
                      y: {
                        beginAtZero: true
                      }
                    }
                  }}
                />
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card">
              <div className="card-header">
                <h4>Recent Customers</h4>
              </div>
              <div className="card-body">
                <ul className="list-group">
                  {customers.slice(0, 5).map(customer => (
                    <li key={customer._id} className="list-group-item">
                      <strong>{customer.name}</strong> - {customer.status}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Admin-specific section */}
        <div className="mt-4">
          <h3>Quick Actions</h3>
          <div className="row">
            <div className="col-md-4">
              <button className="btn btn-primary w-100" onClick={() => window.location.href = '/customers'}>
                Manage Customers
              </button>
            </div>
            <div className="col-md-4">
              <button className="btn btn-success w-100" onClick={() => window.location.href = '/users'}>
                Manage Users
              </button>
            </div>
            <div className="col-md-4">
              <button className="btn btn-info w-100" onClick={() => window.location.href = '/dashboard'}>
                Refresh Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Employee dashboard (only their assigned customers)
  if (user.role === 'team-member' || user.role === 'crm-manager') {
    const assignedCustomers = customers.filter(c =>
      c.assignedTo.some(u => u._id.toString() === user.id)
    );

    return (
      <div className="container mt-4">
        <h2>Welcome, {user.name}!</h2>
        <p>You have <strong>{assignedCustomers.length}</strong> assigned customers.</p>

        <div className="row mb-4">
          <div className="col-md-3">
            <div className="card text-white bg-primary">
              <div className="card-body">
                <h5 className="card-title">Your Customers</h5>
                <h3>{assignedCustomers.length}</h3>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-white bg-info">
              <div className="card-body">
                <h5 className="card-title">New</h5>
                <h3>{assignedCustomers.filter(c => c.status === 'New').length}</h3>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-white bg-warning">
              <div className="card-body">
                <h5 className="card-title">Contacted</h5>
                <h3>{assignedCustomers.filter(c => c.status === 'Contacted').length}</h3>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-white bg-success">
              <div className="card-body">
                <h5 className="card-title">In Progress</h5>
                <h3>{assignedCustomers.filter(c => c.status === 'In Progress').length}</h3>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h4>Your Assigned Customers</h4>
          </div>
          <div className="card-body">
            {assignedCustomers.length === 0 ? (
              <p className="text-center text-muted">You don't have any assigned customers yet.</p>
            ) : (
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Company</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {assignedCustomers.map(customer => (
                    <tr key={customer._id}>
                      <td>{customer.name}</td>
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
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() => window.location.href = `/customers/${customer._id}`}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    );
  }

  return <div className="container mt-4">Loading...</div>;
};

export default Dashboard;