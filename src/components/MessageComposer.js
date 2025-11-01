import React, { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../firebase';

export default function MessageComposer({ threadId }) {
  const [text, setText] = useState('');
  const [media, setMedia] = useState(null);

  const handleSend = async () => {
    if (!text && !media) return;
    const message = {
      threadId,
      senderId: auth.currentUser.uid,
      timestamp: serverTimestamp(),
      text,
    };
    if (media) {
      message.mediaUrl = URL.createObjectURL(media);
      message.mediaCaption = 'Uploaded image';
    }
    await addDoc(collection(db, 'messages'), message);
    setText('');
    setMedia(null);
  };

  return (
    <div style={{ marginTop: 20 }}>
      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="Type a message..."
        style={{ width: '100%', padding: 10, borderRadius: 6 }}
      />
      <input type="file" accept="image/*" onChange={e => setMedia(e.target.files[0])} />
      <button onClick={handleSend} style={{ marginTop: 8, padding: '6px 12px' }}>
        Send
      </button>
    </div>
  );
}