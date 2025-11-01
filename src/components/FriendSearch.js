import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';

export default function FriendSearch({ onSelect }) {
  const [term, setTerm] = useState('');
  const [results, setResults] = useState([]);

  useEffect(() => {
    if (!term) return setResults([]);
    const fetch = async () => {
      const q = query(
        collection(db, 'users'),
        where('displayName', '>=', term),
        where('displayName', '<=', term + '\uf8ff')
      );
      const snap = await getDocs(q);
      setResults(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    };
    fetch();
  }, [term]);

  return (
    <div>
      <input
        value={term}
        onChange={e => setTerm(e.target.value)}
        placeholder="Search friends..."
        style={{ padding: 8, borderRadius: 6 }}
      />
      <ul>
        {results.map(user => (
          <li key={user.id} onClick={() => onSelect(user)}>
            <img src={user.avatar} alt="" style={{ width: 32, borderRadius: '50%' }} />
            {user.displayName}
          </li>
        ))}
      </ul>
    </div>
  );
}