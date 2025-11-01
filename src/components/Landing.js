import React from 'react';
import { Link } from 'react-router-dom';

export default function Landing() {
  return (
    <div style={{ textAlign: 'center', paddingTop: '50px' }}>
      <h2>Welcome to ChatWave 🌊</h2>
      <p>Connect, share, and vibe with your community.</p>
      <Link to="/signup">
        <button style={{ marginRight: '10px' }}>Get Started</button>
      </Link>
      <Link to="/login">
        <button>Login</button>
      </Link>
    </div>
  );
}