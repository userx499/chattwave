import React, { useState } from 'react';
import { auth, db } from '../firebase';
import { doc, setDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

export default function ProfileSetup() {
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState('');
  const navigate = useNavigate();
  const user = auth.currentUser;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('You must be logged in to set up a profile.');
      return;
    }

    try {
      await setDoc(doc(db, 'profiles', user.uid), {
        name,
        bio,
        avatar,
        uid: user.uid,
        email: user.email,
        timestamp: new Date(),
      });
      alert('Profile created!');
      navigate('/feed');
    } catch (error) {
      alert('Error saving profile: ' + error.message);
    }
  };

  return (
    <div style={pageStyle}>
      <form onSubmit={handleSubmit} style={formStyle}>
        <h2 style={titleStyle}>Set Up Your Profile</h2>

        <input
          type="text"
          placeholder="Your Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={inputStyle}
          required
        />

        <textarea
          placeholder="Short Bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          style={textareaStyle}
        />

        <input
          type="text"
          placeholder="Avatar Image URL"
          value={avatar}
          onChange={(e) => setAvatar(e.target.value)}
          style={inputStyle}
        />

        <button type="submit" style={buttonStyle}>
          Save Profile
        </button>
      </form>
    </div>
  );
}

// Styles
const pageStyle = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: '40px',
  background: '#f0f2f5',
  minHeight: '100vh',
};

const formStyle = {
  maxWidth: '400px',
  width: '100%',
  background: '#fff',
  padding: '30px',
  borderRadius: '12px',
  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
};

const titleStyle = {
  textAlign: 'center',
  marginBottom: '20px',
  fontSize: '22px',
  color: '#333',
};

const inputStyle = {
  display: 'block',
  width: '100%',
  padding: '12px',
  marginBottom: '12px',
  borderRadius: '8px',
  border: '1px solid #ccc',
  fontSize: '16px',
};

const textareaStyle = {
  ...inputStyle,
  height: '80px',
  resize: 'none',
};

const buttonStyle = {
  display: 'block',
  width: '100%',
  padding: '12px',
  borderRadius: '8px',
  border: 'none',
  backgroundColor: '#4CAF50',
  color: '#fff',
  fontSize: '16px',
  fontWeight: '600',
  cursor: 'pointer',
};