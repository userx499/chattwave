import React, { createContext, useState } from 'react';

export const ToneContext = createContext({
  tone: 'Minimal',
  setTone: () => {}
});

export function ToneProvider({ children }) {
  const [tone, setTone] = useState('Minimal');

  return (
    <ToneContext.Provider value={{ tone, setTone }}>
      {children}
    </ToneContext.Provider>
  );
}