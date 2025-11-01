// src/components/Notifications.js
import React, { useEffect, useState, useRef } from 'react';
import { db, auth } from '../firebase';
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
  writeBatch
} from 'firebase/firestore';
import { Link } from 'react-router-dom';

/**
 * Notifications component
 * - Accepts theme prop: 'dark' or 'light'
 * - If no theme prop provided, auto-detects via window.__APP_THEME, CSS var --theme, html.dark, or prefers-color-scheme
 */
export default function Notifications({ showDotOnly = false, user: propUser, theme: themeProp }) {
  const [notifications, setNotifications] = useState([]);
  const [activeFolderKey, setActiveFolderKey] = useState('all');
  const user = propUser || auth.currentUser;
  const touchRefs = useRef({});

  const foldersConfig = [
    { key: 'all', label: 'All', predicate: () => true, color: ['#6b7280', '#94a3b8'] },
    { key: 'waves', label: 'Waves', predicate: (n) => ['like','reaction','wave','emoji','mention','reply','comment'].includes(n.type), color: ['#06b6d4','#0ea5a5'] },
    { key: 'tides', label: 'Tides', predicate: (n) => ['friend_request','new_friend'].includes(n.type), color: ['#f97316','#fb923c'] },
    { key: 'currents', label: 'Currents', predicate: (n) => ['trending','system','stream'].includes(n.type), color: ['#ef4444','#f43f5e'] },
    { key: 'echoes', label: 'Echoes', predicate: (n) => ['reminder','apptip'].includes(n.type), color: ['#8b5cf6','#6366f1'] }
  ];

  const resolveTheme = () => {
    if (themeProp === 'dark' || themeProp === 'light') return themeProp;
    try {
      if (typeof window !== 'undefined' && window.__APP_THEME) {
        const w = String(window.__APP_THEME).trim();
        if (w === 'dark' || w === 'light') return w;
      }
    } catch (e) {}
    try {
      const root = document.documentElement;
      const cssTheme = getComputedStyle(root).getPropertyValue('--theme').trim();
      if (cssTheme === 'dark' || cssTheme === 'light') return cssTheme;
    } catch (e) {}
    try {
      if (document.documentElement.classList.contains('dark')) return 'dark';
    } catch (e) {}
    try {
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    } catch (e) {}
    return 'light';
  };

  const [themeState, setThemeState] = useState(resolveTheme());
  const themeResolved = themeState;
  const styles = getStyles(themeResolved);

  useEffect(() => {
    if (themeProp === 'dark' || themeProp === 'light') {
      setThemeState(themeProp);
      return;
    }
    setThemeState(resolveTheme());
    const mql = (typeof window !== 'undefined' && window.matchMedia) ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    const handler = () => setThemeState(resolveTheme());
    if (mql) {
      if (mql.addEventListener) mql.addEventListener('change', handler);
      else if (mql.addListener) mql.addListener(handler);
    }
    let observer;
    try {
      observer = new MutationObserver(handler);
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] });
    } catch (e) { observer = null; }

    return () => {
      if (mql) {
        if (mql.removeEventListener) mql.removeEventListener('change', handler);
        else if (mql.removeListener) mql.removeListener(handler);
      }
      if (observer) observer.disconnect();
    };
  }, [themeProp]);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'notifications'),
      where('recipientUid', '==', user.uid),
      orderBy('timestamp', 'desc')
    );
    const unsub = onSnapshot(q, (snap) => {
      setNotifications(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [user]);

  const safeTimestampToString = (ts) => {
    if (!ts) return '';
    try { if (ts.toDate) return new Date(ts.toDate()).toLocaleString(); return new Date(ts).toLocaleString(); }
    catch { return ''; }
  };

  const markAsRead = async (id) => {
    try { await updateDoc(doc(db, 'notifications', id), { read: true }); }
    catch (err) { console.error('markAsRead error', err); }
  };

  const markAllAsRead = async () => {
    try {
      const unread = notifications.filter(n => !n.read);
      if (!unread.length) return;
      const batch = writeBatch(db);
      unread.forEach(n => batch.update(doc(db, 'notifications', n.id), { read: true }));
      await batch.commit();
    } catch (err) { console.error('markAllAsRead error', err); }
  };

  const folderPredicate = (note, folderKey) => {
    const cfg = foldersConfig.find(f => f.key === folderKey);
    return cfg ? cfg.predicate(note) : false;
  };

  const unreadCounts = foldersConfig.reduce((acc, folder) => {
    acc[folder.key] = notifications.filter(n => !n.read && folder.predicate(n)).length;
    return acc;
  }, {});

  const filtered = notifications.filter(n => folderPredicate(n, activeFolderKey));
  const hasUnread = notifications.some(n => !n.read);

  const markFolderAsRead = async () => {
    try {
      const unreadInFolder = filtered.filter(n => !n.read);
      if (!unreadInFolder.length) return;
      const batch = writeBatch(db);
      unreadInFolder.forEach(n => batch.update(doc(db, 'notifications', n.id), { read: true }));
      await batch.commit();
    } catch (err) { console.error('markFolderAsRead error', err); }
  };

  if (showDotOnly) return hasUnread ? <div style={styles.redDot} /> : null;

  return (
    <div style={styles.viewport}>
      <div style={styles.shell}>
        <header style={styles.header}>
          <div>
            <h1 style={styles.title}>Notifications</h1>
            <div style={styles.subtitle}>{filtered.length} item{filtered.length !== 1 ? 's' : ''}</div>
          </div>
          <div style={styles.headerRight}>
            <div style={styles.headerButtons}>
              {hasUnread && <button style={styles.primaryBtn} onClick={markAllAsRead}>Mark all read</button>}
              {filtered.some(n => !n.read) && <button style={styles.secondaryBtn} onClick={markFolderAsRead}>Mark folder read</button>}
            </div>
          </div>
        </header>

        <nav style={styles.folderBar} aria-label="Notification folders">
          <div style={styles.folderBarInner}>
            {foldersConfig.map(folder => {
              const isActive = activeFolderKey === folder.key;
              const gradient = `linear-gradient(135deg, ${folder.color[0]}, ${folder.color[1]})`;
              return (
                <button
                  key={folder.key}
                  onClick={() => setActiveFolderKey(folder.key)}
                  style={{
                    ...styles.colorfulTab,
                    background: isActive ? gradient : styles.tabNeutralBg,
                    color: isActive ? '#fff' : styles.tabNeutralColor,
                    boxShadow: isActive ? styles.tabActiveShadow : 'none',
                    transform: isActive ? 'translateY(-2px)' : 'none'
                  }}
                  aria-pressed={isActive}
                >
                  <span style={{ fontWeight: 800 }}>{folder.label}</span>
                  {unreadCounts[folder.key] > 0 && (
                    <span style={{ ...styles.tabCount, background: isActive ? 'rgba(255,255,255,0.14)' : folder.color[1] }}>
                      {unreadCounts[folder.key]}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        <main style={styles.main}>
          <section style={styles.panel}>
            {filtered.length === 0 ? (
              <div style={styles.empty}><p style={styles.emptyText}>No notifications in this folder.</p></div>
            ) : (
              <ul style={styles.list}>
                {filtered.map(note => {
                  const id = note.id;
                  const onTouchStart = (e) => { touchRefs.current[id] = e.touches[0].clientX; };
                  const onTouchEnd = (e) => {
                    const startX = touchRefs.current[id] || 0;
                    const endX = e.changedTouches[0].clientX;
                    const delta = startX - endX;
                    if (delta > 80 && !note.read) markAsRead(id);
                    delete touchRefs.current[id];
                  };

                  return (
                    <li
                      key={id}
                      onTouchStart={onTouchStart}
                      onTouchEnd={onTouchEnd}
                      onClick={() => !note.read && markAsRead(id)}
                      style={{
                        ...styles.item,
                        background: note.read ? styles.itemBgRead : styles.itemBgUnread,
                        borderLeft: note.read ? '4px solid transparent' : `4px solid ${styles.accent}`
                      }}
                    >
                      <div style={styles.gridThumb}>
                        {note.thumbnailUrl ? <img src={note.thumbnailUrl} alt="" style={styles.thumb} /> : <div style={styles.fallbackThumb}>{typeLabelSmall(note.type)}</div>}
                      </div>

                      <div style={styles.gridContent}>
                        <div style={styles.rowTop}>
                          <div style={styles.typeTag}>{typeLabel(note.type)}</div>
                          <div style={styles.timeText}>{safeTimestampToString(note.timestamp)}</div>
                        </div>

                        <div style={styles.messageBlock}>
                          <div style={styles.messageText}>{note.message}</div>
                          {note.streamStartTime && <div style={styles.startsText}>Starts: {safeTimestampToString(note.streamStartTime)}</div>}
                          {note.preview && <div style={styles.previewText}>{note.preview}</div>}
                        </div>
                      </div>

                      <div style={styles.gridActions}>
                        {note.relatedPostId && <Link to={`/post/${note.relatedPostId}`} style={styles.actionLink}>View</Link>}
                        {note.relatedMovieId && <Link to={`/movie/${note.relatedMovieId}`} style={styles.actionLink}>Watch</Link>}
                        {note.relatedStreamId && <Link to={`/live/${note.relatedStreamId}`} style={styles.actionPrimary}>Join</Link>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

/* ---------- small helpers ---------- */

function typeLabel(type) {
  const map = {
    like: 'Like', reaction: 'Reaction', wave: 'Wave', emoji: 'Emoji',
    mention: 'Mention', reply: 'Reply', comment: 'Comment',
    friend_request: 'Friend Request', new_friend: 'New Friend',
    trending: 'Trending', system: 'System', stream: 'Stream',
    reminder: 'Reminder', apptip: 'Tip'
  };
  return map[type] || (type ? type : 'Notice');
}

function typeLabelSmall(type) {
  const map = {
    like: '♥', reaction: '★', wave: '👋', emoji: '😊',
    mention: '📣', reply: '↩', comment: '💬',
    friend_request: '🤝', new_friend: '🧑‍🤝‍🧑', trending: '🔥',
    system: '⚙️', stream: '🔴', reminder: '⏰', apptip: '💡'
  };
  return map[type] || '•';
}

/* ---------- styles (theme-driven) ---------- */

function getStyles(theme) {
  const isDark = theme === 'dark';
  const pageBg = isDark ? '#061225' : '#f3f7fb';
  const shellBg = isDark ? '#071427' : '#ffffff';
  const panelBg = isDark ? '#071428' : '#ffffff';
  const itemBgUnread = isDark ? '#052a37' : '#eef9fb';
  const itemBgRead = isDark ? '#071427' : '#ffffff';
  const text = isDark ? '#e6eef6' : '#0b1220';
  const subText = isDark ? '#98a9b8' : '#556';
  const accent = '#0ea5a5';
  const actionPrimaryBg = '#ef4444';
  const actionColor = '#fff';

  return {
    viewport: { width: '100vw', height: '100vh', backgroundColor: pageBg, color: text, overflow: 'hidden', display: 'flex', alignItems: 'stretch', justifyContent: 'center', boxSizing: 'border-box' },
    shell: { width: '100%', height: '100%', maxWidth: '100%', display: 'flex', flexDirection: 'column', padding: 28, boxSizing: 'border-box', background: shellBg },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 20, marginBottom: 18 },
    title: { margin: 0, fontSize: 24, fontWeight: 800, color: text },
    subtitle: { marginTop: 6, color: subText, fontSize: 13 },
    headerRight: { display: 'flex', gap: 12, alignItems: 'center' },
    headerButtons: { display: 'flex', gap: 10 },
    primaryBtn: { padding: '10px 14px', borderRadius: 10, background: '#10b981', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 700 },
    secondaryBtn: { padding: '10px 14px', borderRadius: 10, background: '#6366f1', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 700 },
    folderBar: { display: 'flex', gap: 12, marginBottom: 18, flexWrap: 'wrap' },
    folderBarInner: { display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' },
    colorfulTab: { display: 'inline-flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 12, border: 'none', cursor: 'pointer', minHeight: 44, transition: 'transform 160ms cubic-bezier(.2,.9,.2,1), box-shadow 160ms', boxShadow: 'none', color: '#fff', backgroundClip: 'padding-box', letterSpacing: 0.2 },
    tabNeutralBg: isDark ? 'linear-gradient(135deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01))' : '#f1f5f9',
    tabNeutralColor: isDark ? '#cbd5e1' : '#334155',
    tabActiveShadow: isDark ? '0 8px 30px rgba(6, 60, 60, 0.35)' : '0 6px 20px rgba(14,165,165,0.12)',
    tabCount: { marginLeft: 8, padding: '4px 8px', borderRadius: 999, fontWeight: 800, fontSize: 12, color: '#fff', background: 'rgba(0,0,0,0.12)' },
    main: { flex: 1, display: 'flex', gap: 20, overflow: 'hidden' },
    panel: { flex: 1, background: panelBg, borderRadius: 14, padding: 20, boxSizing: 'border-box', boxShadow: isDark ? '0 12px 40px rgba(0,0,0,0.6)' : '0 6px 22px rgba(2,6,23,0.04)', overflowY: 'auto' },
    empty: { padding: 32, borderRadius: 12, textAlign: 'center' },
    emptyText: { color: subText },
    list: { listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 12 },
    item: { display: 'grid', gridTemplateColumns: '96px 1fr 220px', gap: 18, alignItems: 'center', padding: 18, borderRadius: 12, transition: 'transform 140ms ease, box-shadow 140ms ease', cursor: 'pointer', overflow: 'hidden', background: panelBg },
    itemBgUnread, itemBgRead, accent,
    gridThumb: { display: 'flex', alignItems: 'center', justifyContent: 'center' },
    thumb: { width: 88, height: 56, objectFit: 'cover', borderRadius: 8 },
    fallbackThumb: { width: 88, height: 56, borderRadius: 8, background: isDark ? '#0f2430' : '#eef6f8', display: 'flex', alignItems: 'center', justifyContent: 'center', color: subText, fontWeight: 700 },
    gridContent: { minWidth: 0 },
    rowTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
    typeTag: { display: 'inline-block', padding: '6px 10px', borderRadius: 8, background: isDark ? '#062e36' : '#eef6f8', color: isDark ? '#a9d3d9' : '#0b1220', fontWeight: 700, fontSize: 13 },
    timeText: { fontSize: 13, color: subText },
    messageBlock: { marginTop: 8 },
    messageText: { fontSize: 15, color: text, fontWeight: 600, lineHeight: 1.3 },
    startsText: { marginTop: 6, fontSize: 13, color: subText },
    previewText: { marginTop: 8, fontSize: 13, color: subText },
    gridActions: { display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-end' },
    actionLink: { padding: '8px 12px', borderRadius: 8, background: isDark ? '#0b2f2b' : '#e6f8f6', color: isDark ? '#9fe3d6' : '#0b6860', textDecoration: 'none', fontWeight: 700 },
    actionPrimary: { padding: '8px 12px', borderRadius: 8, background: actionPrimaryBg, color: actionColor, textDecoration: 'none', fontWeight: 800 },
    text, subText,
    redDot: { width: 10, height: 10, borderRadius: '50%', background: '#ef4444', position: 'absolute', top: 12, right: 12 }
  };
}