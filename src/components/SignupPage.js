import React, { useState } from 'react';
import { auth } from '../firebase';
import { RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase'; // make sure db is exported from firebase.js

export default function Signup() {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmationResult, setConfirmationResult] = useState(null);
  const navigate = useNavigate();

  const sendOTP = async () => {
    window.recaptchaVerifier = new RecaptchaVerifier('recaptcha-container', {
      size: 'invisible',
      callback: () => {},
    }, auth);

    try {
      const appVerifier = window.recaptchaVerifier;
      const result = await signInWithPhoneNumber(auth, phone, appVerifier);
      setConfirmationResult(result);
      alert('OTP sent to your phone!');
    } catch (error) {
      alert('Failed to send OTP: ' + error.message);
    }
  };

  const verifyOTP = async () => {
    try {
      const result = await confirmationResult.confirm(otp);
      const user = result.user;

      // Create user profile in Firestore
      await setDoc(doc(db, 'users', user.uid), {
        phone: user.phoneNumber,
        createdAt: new Date()
      });

      alert('Account created!');
      navigate('/feed');
    } catch (error) {
      alert('OTP verification failed: ' + error.message);
    }
  };

  return (
    <div style={{ background: '#fff', padding: '40px', minHeight: '100vh' }}>
      <h2>Signup with Phone Number</h2>
      <input
        type="tel"
        placeholder="+260971234567"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        style={{ display: 'block', marginBottom: '10px', width: '100%' }}
      />
      <button onClick={sendOTP}>Send OTP</button>

      <input
        type="text"
        placeholder="Enter OTP"
        value={otp}
        onChange={(e) => setOtp(e.target.value)}
        style={{ display: 'block', marginTop: '10px', width: '100%' }}
      />
      <button onClick={verifyOTP}>Verify & Create Account</button>

      <div id="recaptcha-container"></div>
    </div>
  );
}