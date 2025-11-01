import React from 'react';

export default function GroupHeader({ participants }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
      {participants.map(user => (
        <div key={user.uid} style={{ textAlign: 'center' }}>
          <img
            src={user.avatar || ''}
            alt={user.displayName}
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              objectFit: 'cover',
              boxShadow: '0 0 4px rgba(0,0,0,0.2)'
            }}
          />
          <div style={{ fontSize: 12, marginTop: 4 }}>{user.displayName}</div>
        </div>
      ))}
    </div>
  );
}