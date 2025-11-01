import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPhoneNumber,
  RecaptchaVerifier,
} from 'firebase/auth';
import { auth } from '../firebase';

export default function AuthPage() {
  const [mode, setMode] = useState('login'); // 'login' or 'signup'
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [otp, setOtp] = useState('');
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      if (identifier.includes('@')) {
        const result = await signInWithEmailAndPassword(auth, identifier, password);
        alert('Logged in!');
        navigate('/feed');
      } else {
        if (auth && auth.settings) {
          auth.settings.appVerificationDisabledForTesting = true;
        }

        if (!window.recaptchaVerifier) {
          window.recaptchaVerifier = new RecaptchaVerifier(
            'recaptcha-container',
            { size: 'invisible' },
            auth
          );
          await window.recaptchaVerifier.render();
        }

        const appVerifier = window.recaptchaVerifier;
        const result = await signInWithPhoneNumber(auth, identifier, appVerifier);
        setConfirmationResult(result);
        alert('OTP sent!');
      }
    } catch (error) {
      alert('Login error: ' + error.message);
    }
  };

  const verifyOTP = async () => {
    try {
      if (!confirmationResult) {
        alert('OTP was not sent. Please click "Log In" first.');
        return;
      }

      const result = await confirmationResult.confirm(otp);
      alert('Phone verified!');
      navigate('/feed');
    } catch (error) {
      alert('OTP error: ' + error.message);
    }
  };

  const handleSignup = async () => {
    if (password !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    try {
      const result = await createUserWithEmailAndPassword(auth, identifier, password);
      alert('Account created!');
      navigate('/onboarding');
    } catch (error) {
      alert('Signup error: ' + error.message);
    }
  };

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <h1 style={titleStyle}>ChatWave 🌊</h1>
        <p style={taglineStyle}>Connect, share, and vibe with your community.</p>

        <input
          type="text"
          placeholder="Phone or Email"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          style={inputStyle}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={inputStyle}
        />

        {mode === 'signup' && (
          <input
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            style={inputStyle}
          />
        )}

        <button
          onClick={mode === 'login' ? handleLogin : handleSignup}
          style={buttonStyle}
        >
          {mode === 'login' ? 'Log In' : 'Sign Up'}
        </button>

        {mode === 'login' && (
          <>
            <p style={linkStyle} onClick={() => navigate('/forgot-password')}>
              Forgot Password?
            </p>

            {confirmationResult && (
              <>
                <input
                  type="text"
                  placeholder="Enter OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  style={inputStyle}
                />
                <button onClick={verifyOTP} style={buttonStyle}>
                  Verify OTP
                </button>
              </>
            )}
          </>
        )}

        <hr style={dividerStyle} />

        <button
          onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
          style={signupButtonStyle}
        >
          {mode === 'login' ? 'Create New Account' : 'Back to Login'}
        </button>

        <div id="recaptcha-container"></div>
      </div>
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

const cardStyle = {
  maxWidth: '400px',
  width: '100%',
  background: '#fff',
  padding: '30px',
  borderRadius: '12px',
  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
};

const titleStyle = {
  color: '#333',
  textAlign: 'center',
  fontSize: '28px',
  marginBottom: '10px',
};

const taglineStyle = {
  textAlign: 'center',
  marginBottom: '30px',
  fontSize: '14px',
  color: '#666',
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

const buttonStyle = {
  display: 'block',
  width: '100%',
  padding: '12px',
  marginBottom: '12px',
  borderRadius: '8px',
  border: 'none',
  backgroundColor: '#4CAF50',
  color: '#fff',
  fontSize: '16px',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'background 0.3s',
};

const signupButtonStyle = {
  ...buttonStyle,
  backgroundColor: '#fff',
  color: '#4CAF50',
  border: '1px solid #4CAF50',
};

const linkStyle = {
  textAlign: 'center',
  color: '#4CAF50',
  fontWeight: '500',
  cursor: 'pointer',
  marginBottom: '20px',
};

const dividerStyle = {
  margin: '30px 0 10px',
  border: 'none',
  borderTop: '1px solid #eee',
};