import React, { useState } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';

export default function SearchBar({ onResults }) {
  const [term, setTerm] = useState('');

  const handleSearch = async () => {
    const q = query(
      collection(db, 'posts'),
      where('title', '>=', term),
      where('title', '<=', term + '\uf8ff')
    );
    const snapshot = await getDocs(q);
    const results = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    onResults(results);
  };

  return (
    <div style={{ marginBottom: '20px' }}>
      <input
        type="text"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        placeholder="Search posts..."
        style={{ padding: '8px', width: '70%' }}
      />
      <button onClick={handleSearch} style={{ marginLeft: '10px' }}>
        Search
      </button>
    </div>
  );
}