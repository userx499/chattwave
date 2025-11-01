import React, { useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export default function EditProfile() {
  const [profile, setProfile] = useState({ displayName: '', bio: '', avatarUrl: '' });
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      const docRef = doc(db, 'users', auth.currentUser.uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setProfile(docSnap.data());
      }
      setLoading(false);
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const storage = getStorage();
    const storageRef = ref(storage, `avatars/${auth.currentUser.uid}.jpg`);
    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);
    setProfile(prev => ({ ...prev, avatarUrl: url }));
    setUploading(false);
  };

  const handleSave = async () => {
    const docRef = doc(db, 'users', auth.currentUser.uid);
    await updateDoc(docRef, profile);
    alert('Profile updated!');
  };

  if (loading) {
    return (
      <div style={styles.spinnerContainer}>
        <div style={styles.spinner}></div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Edit Your Profile</h2>

      <label style={styles.label}>Display Name</label>
      <input
        name="displayName"
        value={profile.displayName}
        onChange={handleChange}
        style={styles.input}
        placeholder="Display Name"
      />

      <label style={styles.label}>Bio</label>
      <textarea
        name="bio"
        value={profile.bio}
        onChange={handleChange}
        style={styles.textarea}
        placeholder="Tell us about yourself"
        rows={3}
      />

      <label style={styles.label}>Avatar URL</label>
      <input
        name="avatarUrl"
        value={profile.avatarUrl}
        onChange={handleChange}
        style={styles.input}
        placeholder="Link to your profile photo"
      />

      <label style={styles.label}>Upload Avatar</label>
      <input type="file" accept="image/*" onChange={handleFileUpload} />

      {uploading && (
        <div style={styles.spinnerContainer}>
          <div style={styles.spinner}></div>
        </div>
      )}

      {profile.avatarUrl && (
        <img
          src={profile.avatarUrl}
          alt="Avatar Preview"
          style={styles.avatar}
        />
      )}

      <button onClick={handleSave} style={styles.button}>
        Save Changes
      </button>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '500px',
    margin: '0 auto',
    padding: '20px',
    background: '#f9f9f9',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  heading: {
    marginBottom: '20px',
    fontSize: '24px',
    textAlign: 'center',
  },
  label: {
    display: 'block',
    marginBottom: '6px',
    fontWeight: 'bold',
    color: '#333',
  },
  input: {
    width: '100%',
    padding: '10px',
    marginBottom: '15px',
    borderRadius: '4px',
    border: '1px solid #ccc',
  },
  textarea: {
    width: '100%',
    padding: '10px',
    marginBottom: '15px',
    borderRadius: '4px',
    border: '1px solid #ccc',
    resize: 'vertical',
  },
  avatar: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    objectFit: 'cover',
    marginBottom: '15px',
  },
  button: {
    width: '100%',
    padding: '12px',
    backgroundColor: '#4a90e2',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
  spinnerContainer: {
    display: 'flex',
    justifyContent: 'center',
    padding: '20px',
  },
  spinner: {
    width: '30px',
    height: '30px',
    border: '4px solid #ccc',
    borderTop: '4px solid #4a90e2',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
};

// Add this to your global CSS (e.g. index.css)