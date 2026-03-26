import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const UserDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  return (
    <div style={{ padding: '2rem', color: 'white' }}>
      <h1>User Dashboard</h1>
      <p>Welcome User {user?.username}!</p>
      <p>This is a simple text page for testing user routing.</p>
      <button onClick={() => { logout(); navigate('/login'); }}>Log Out</button>
    </div>
  );
};

export default UserDashboard;
