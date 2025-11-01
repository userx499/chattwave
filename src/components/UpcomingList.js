import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

export default function UpcomingList() {
  const [upcoming, setUpcoming] = useState([]);

  useEffect(() => {
    const fetchUpcoming = async () => {
      const now = new Date();
      const q = query(collection(db, 'livestreams'), where('status', '==', 'upcoming'));
      const snapshot = await getDocs(q);
      const results = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(stream => new Date(stream.startTime.toDate()) > now);
      setUpcoming(results);
    };
    fetchUpcoming();
  }, []);

  return (
    <div>
      <h3>⏳ Upcoming Streams</h3>
      {upcoming.length === 0 ? <p>No upcoming streams.</p> : (
        <ul>
          {upcoming.map(stream => (
            <li key={stream.id} style={{ marginBottom: '12px' }}>
              <strong>{stream.title}</strong> — starts at {new Date(stream.startTime.toDate()).toLocaleString()}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}