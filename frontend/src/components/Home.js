import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>Welcome to Dashboard</h1>
        <p style={styles.subtitle}>
          Logged in as <strong>{user?.username}</strong>
        </p>
        <button style={styles.button} onClick={handleLogout}>
          Log Out
        </button>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #1e1e2f, #2a2a40)',
    fontFamily: '"Inter", sans-serif',
  },
  card: {
    background: 'rgba(255, 255, 255, 0.05)',
    backdropFilter: 'blur(10px)',
    padding: '3rem',
    borderRadius: '20px',
    textAlign: 'center',
    boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
  },
  title: {
    color: '#fff',
    margin: '0 0 1rem 0',
    fontSize: '2.5rem',
  },
  subtitle: {
    color: '#b0b0c0',
    marginBottom: '2rem',
    fontSize: '1.2rem',
  },
  button: {
    padding: '0.8rem 2rem',
    background: 'linear-gradient(45deg, #ff4b4b, #ff7b7b)',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontSize: '1rem',
    cursor: 'pointer',
    fontWeight: 'bold',
  }
};

export default Home;
