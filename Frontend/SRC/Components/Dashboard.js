import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Bar } from 'react-chartjs-2';

const Dashboard = ({ user }) => {
  const [customers, setCustomers] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    new: 0,
    contacted: 0,
    inProgress: 0,
    closed: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Load customers
      const customersRes = await axios.get('/customers');
      setCustomers(customersRes.data);

      // Load users
      const usersRes = await axios.get('/users');
      setUsers(usersRes.data);

      // Calculate stats
      const total = customersRes.data.length;
      const newCount = customersRes.data.filter(c => c.status === 'New').length;
      const contactedCount = customersRes.data.filter(c => c.status === 'Contacted').length;
      const inProgressCount = customersRes.data.filter(c => c.status === 'In Progress').length;
      const closedCount = customersRes.data.filter(c => c.status === 'Closed').length;

      setStats({
        total,
        new: newCount,
        contacted: contactedCount,
        inProgress: inProgressCount,
        closed: closedCount
      });

      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  // Chart data
  const chartData = {
    labels: ['New', 'Contacted', 'In Progress', 'Closed'],
    datasets: [
      {
        label: 'Customer Status Distribution',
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
      }
    ]
  };

  // Chart options
  const chartOptions = {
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
        beginAtZero: true,
        ticks: {
          stepSize: 1
        }
      },
      x: {
        title: {
          display: true,
          text: 'Status'
        }
      }
    }
  };

  if (loading) {
    return (
      <div className="container mt-4">
        <h2>Dashboard</h2>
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
      <h2>Dashboard</h2>

      <div className="row mb-4">
        <div className="col-md-2 mb-3">
          <div className="card text-white bg-primary">
            <div className="card-body">
              <h5 className="card-title">Total Customers</h5>
              <h3>{stats.total}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-2 mb-3">
          <div className="card text-white bg-info">
            <div className="card-body">
              <h5 className="card-title">New</h5>
              <h3>{stats.new}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-2 mb-3">
          <div className="card text-white bg-warning">
            <div className="card-body">
              <h5 className="card-title">Contacted</h5>
              <h3>{stats.contacted}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-2 mb-3">
          <div className="card text-white bg-success">
            <div className="card-body">
              <h5 className="card-title">In Progress</h5>
              <h3>{stats.inProgress}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-2 mb-3">
          <div className="card text-white bg-dark">
            <div className="card-body">
              <h5 className="card-title">Closed</h5>
              <h3>{stats.closed}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-2 mb-3">
          <div className="card text-white bg-secondary">
            <div className="card-body">
              <h5 className="card-title">Total Users</h5>
              <h3>{users.length}</h3>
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
              {customers.length > 0 ? (
                <Bar data={chartData} options={chartOptions} />
              ) : (
                <p className="text-center">No customers to display</p>
              )}
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card">
            <div className="card-header">
              <h4>Recent Activity</h4>
            </div>
            <div className="card-body">
              <h5>Recent Customers</h5>
              <ul className="list-group">
                {customers.slice(0, 5).map(customer => (
                  <li key={customer._id} className="list-group-item">
                    <div className="d-flex justify-content-between">
                      <span><strong>{customer.name}</strong></span>
                      <span className={`badge ${
                        customer.status === 'New' ? 'badge-info' :
                        customer.status === 'Contacted' ? 'badge-warning' :
                        customer.status === 'In Progress' ? 'badge-success' : 'badge-dark'
                      }`}>
                        {customer.status}
                      </span>
                    </div>
                    <small className="text-muted">{new Date(customer.date).toLocaleDateString()}</small>
                  </li>
                ))}
              </ul>

              {customers.length === 0 && (
                <p className="text-muted">No customers found</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;