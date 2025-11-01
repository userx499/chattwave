import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';

import Navbar from './components/Navbar';
import Discover from './components/Discover';
import Explore from './components/Explore';
import Profile from './components/Profile';
import VideoFeed from './components/VideoFeed';
import Videos from './components/Videos';
import LiveStream from './components/LiveStream';
import MessagingPage from './components/MessagingPage';
import ViewMovie from './components/ViewMovie';
import LiveNowGrid from './components/LiveNowGrid';
import Home from './components/Home';
import Movies from './components/Movies';
import Notifications from './components/Notifications';
import LoginPage from './components/Login';
import SignupPage from './components/SignupPage';
import ViewVideo from './components/ViewVideo';
import CreatePost from './components/CreatePost';
import AppSettingsPanel from './components/AppSettingsPanel';

import { ThemeContext } from './ThemeContext';
import { ToneProvider } from './ToneContext';

const Page = ({ name }) => (
  <div style={{ padding: 40 }}>
    <h2>{name}</h2>
    <p>This is the {name} page.</p>
  </div>
);

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, setUser);
    return () => unsub();
  }, []);

  return (
    <ThemeContext.Provider value={{ darkMode, setDarkMode }}>
      <ToneProvider>
        <BrowserRouter>
          <Navbar />
          <Routes>
            <Route path="/" element={<Page name="Home" />} />
            <Route path="/feed" element={<Home />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/videos" element={<Videos darkMode={darkMode} />} />
            <Route path="/video/:videoId" element={<ViewVideo darkMode={darkMode} />} />
            <Route path="/create" element={<CreatePost />} />
            <Route path="/messages" element={<Page name="Messages" />} />
            <Route
              path="/messaging"
              element={user ? <MessagingPage /> : <Navigate to="/login" replace />}
            />
            <Route path="/profile" element={<Profile />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/movie/:movieId" element={<ViewMovie darkMode={darkMode} />} />
            <Route path="/live/:streamId" element={<LiveStream darkMode={darkMode} />} />
            <Route path="/live-now" element={<LiveNowGrid darkMode={darkMode} />} />
            <Route path="/discover" element={<Discover />} />
            <Route
              path="/app-settings"
              element={<AppSettingsPanel darkMode={darkMode} setDarkMode={setDarkMode} />}
            />
            <Route
              path="/login"
              element={user ? <Navigate to="/messaging" replace /> : <LoginPage />}
            />
            <Route
              path="/signup"
              element={user ? <Navigate to="/messaging" replace /> : <SignupPage />}
            />
          </Routes>
        </BrowserRouter>
      </ToneProvider>
    </ThemeContext.Provider>
  );
}