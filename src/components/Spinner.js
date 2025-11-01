import React from 'react';

export default function Spinner() {
  return (
    <div style={styles.spinnerContainer}>
      <div style={styles.spinner}></div>
    </div>
  );
}

const styles = {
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