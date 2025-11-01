import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);

  const slides = [
    {
      title: 'Welcome to ChatWave 🌊',
      description: 'Connect, share, and vibe with your community. ChatWave is your space to be real.',
      image: 'https://cdn-icons-png.flaticon.com/512/4712/4712107.png',
    },
    {
      title: 'Express Yourself',
      description: 'Post updates, photos, emojis, and more. Your feed is your vibe.',
      image: 'https://cdn-icons-png.flaticon.com/512/4712/4712130.png',
    },
    {
      title: 'Discover Your People',
      description: 'Follow friends, explore trending posts, and join the wave.',
      image: 'https://cdn-icons-png.flaticon.com/512/4712/4712123.png',
    },
  ];

  const handleNext = () => {
    if (step < slides.length - 1) {
      setStep(step + 1);
    } else {
      navigate('/feed'); // or '/profile' if you want setup first
    }
  };

  const { title, description, image } = slides[step];

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <img src={image} alt="Slide" style={imageStyle} />
        <h2 style={titleStyle}>{title}</h2>
        <p style={descStyle}>{description}</p>
        <button onClick={handleNext} style={buttonStyle}>
          {step < slides.length - 1 ? 'Next' : 'Get Started'}
        </button>
      </div>
    </div>
  );
}

const pageStyle = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  background: '#f5f6fa',
  minHeight: '100vh',
  padding: '20px',
};

const cardStyle = {
  background: '#fff',
  padding: '30px',
  borderRadius: '12px',
  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
  maxWidth: '400px',
  width: '100%',
  textAlign: 'center',
};

const imageStyle = {
  width: '120px',
  marginBottom: '20px',
};

const titleStyle = {
  fontSize: '22px',
  fontWeight: '600',
  marginBottom: '10px',
  color: '#333',
};

const descStyle = {
  fontSize: '16px',
  color: '#666',
  marginBottom: '30px',
};

const buttonStyle = {
  padding: '12px 20px',
  fontSize: '16px',
  fontWeight: '600',
  backgroundColor: '#4CAF50',
  color: '#fff',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
};