import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Switch } from 'react-router-dom';
import axios from 'axios';

// Components
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Customers from './components/Customers';
import UserManagement from './components/UserManagement';
import Navbar from './components/Navbar';

// Set up axios defaults
axios.defaults.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);

  const checkAuth = async () => {
    if (localStorage.token) {
      axios.defaults.headers.common['x-auth-token'] = localStorage.token;

      try {
        const res = await axios.get('/auth');
        setUser(res.data);
        setIsAuthenticated(true);
      } catch (err) {
        setIsAuthenticated(false);
        setUser(null);
      }
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  return (
    <Router>
      <div className="App">
        {isAuthenticated && <Navbar user={user} setIsAuthenticated={setIsAuthenticated} />}

        <Switch>
          <Route exact path="/" render={() => (
            isAuthenticated ? <Dashboard user={user} /> : <Login setIsAuthenticated={setIsAuthenticated} setUser={setUser} />
          )} />
          <Route exact path="/login" render={() => (
            !isAuthenticated ? <Login setIsAuthenticated={setIsAuthenticated} setUser={setUser} /> : <Dashboard user={user} />
          )} />
          <Route exact path="/dashboard" render={() => (
            isAuthenticated ? <Dashboard user={user} /> : <Login setIsAuthenticated={setIsAuthenticated} setUser={setUser} />
          )} />
          <Route exact path="/customers" render={() => (
            isAuthenticated ? <Customers user={user} /> : <Login setIsAuthenticated={setIsAuthenticated} setUser={setUser} />
          )} />
          <Route exact path="/users" render={() => (
            isAuthenticated && user.role === 'admin' ? <UserManagement user={user} /> :
            isAuthenticated ? <Dashboard user={user} /> :
            <Login setIsAuthenticated={setIsAuthenticated} setUser={setUser} />
          )} />
        </Switch>
      </div>
    </Router>
  );
}

export default App;