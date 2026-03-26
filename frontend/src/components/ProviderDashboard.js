import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const ProviderDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  return (
    <div style={{ padding: '2rem', color: 'white' }}>
      <h1>Provider Dashboard</h1>
      <p>Welcome Provider {user?.username}!</p>
      <p>This is a simple text page for testing provider routing.</p>
      <button onClick={() => { logout(); navigate('/login'); }}>Log Out</button>
    </div>
  );
};

export default ProviderDashboard;
