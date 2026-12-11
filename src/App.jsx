import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { sounds, categories } from './sounds';
import { setVolume, stopAll, playBuffer, forgetBuffer } from './audio';
import { listClips, saveClip, deleteClip } from './customStore';
import './App.css';

const KEYS = '1234567890qwertyuiopasdfghjklzxcvbnm'.split('');
const CLIP_COLORS = ['#ff6b81', '#7bed9f', '#70a1ff', '#eccc68', '#a29bfe', '#ff7f50', '#1abc9c'];
const MAX_CLIP_BYTES = 5 * 1024 * 1024;

function usePersisted(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? initial : JSON.parse(raw);
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
}

function SoundButton({ sound, hotkey, isPlaying, isFav, onPlay, onFav, onDelete }) {
  return (
    <div className={`sound-btn ${isPlaying ? 'playing' : ''}`} style={{ '--accent': sound.color }}>
      <button className="sound-hit" onClick={() => onPlay(sound)} aria-label={`Play ${sound.name}`}>
        <span className="emoji">{sound.emoji}</span>
        <span className="label">{sound.name}</span>
        {isPlaying && <span className="ripple" />}
      </button>
      {hotkey && <kbd className="hotkey">{hotkey.toUpperCase()}</kbd>}
      <button
        className={`fav ${isFav ? 'on' : ''}`}
        onClick={() => onFav(sound.id)}
        aria-label={isFav ? `Unfavorite ${sound.name}` : `Favorite ${sound.name}`}
        title={isFav ? 'Unfavorite' : 'Favorite'}
      >
        {isFav ? '★' : '☆'}
      </button>
      {onDelete && (
        <button className="del" onClick={() => onDelete(sound.id)} aria-label={`Delete ${sound.name}`} title="Delete clip">
          ✕
        </button>
      )}
    </div>
  );
}

export default function App() {
  const [playing, setPlaying] = useState(() => new Set());
  const [volume, setVol] = usePersisted('sb-volume', 0.7);
  const [favs, setFavs] = usePersisted('sb-favs', []);
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [clips, setClips] = useState([]);
  const [toast, setToast] = useState('');
  const timers = useRef(new Map());
  const fileInput = useRef(null);

  useEffect(() => {
    listClips().then(setClips).catch(() => {});
  }, []);

  useEffect(() => {
    setVolume(volume);
  }, [volume]);

  const say = useCallback((msg) => {
    setToast(msg);
    clearTimeout(timers.current.get('toast'));
    timers.current.set('toast', setTimeout(() => setToast(''), 2500));
  }, []);

  const customSounds = useMemo(
    () =>
      clips.map((c, i) => ({
        id: c.id,
        name: c.name,
        emoji: '🎙️',
        color: CLIP_COLORS[i % CLIP_COLORS.length],
        category: 'My Clips',
        custom: true,
        data: c.data,
      })),
    [clips],
  );

  const allSounds = useMemo(() => [...sounds, ...customSounds], [customSounds]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allSounds.filter((s) => {
      if (filter === 'Favorites' && !favs.includes(s.id)) return false;
      if (filter !== 'All' && filter !== 'Favorites' && s.category !== filter) return false;
      return !q || s.name.toLowerCase().includes(q);
    });
  }, [allSounds, filter, query, favs]);

  const markPlaying = useCallback((id, seconds) => {
    setPlaying((p) => new Set(p).add(id));
    clearTimeout(timers.current.get(id));
    timers.current.set(
      id,
      setTimeout(() => {
        setPlaying((p) => {
          const n = new Set(p);
          n.delete(id);
          return n;
        });
      }, Math.max(300, seconds * 1000)),
    );
  }, []);

  const play = useCallback(
    async (sound) => {
      if (sound.custom) {
        try {
          const secs = await playBuffer(sound.id, sound.data);
          markPlaying(sound.id, secs);
        } catch {
          say(`Couldn't play "${sound.name}" — is it an audio file?`);
        }
      } else {
        sound.play();
        markPlaying(sound.id, sound.dur ?? 0.8);
      }
    },
    [markPlaying, say],
  );

  const handleStop = useCallback(() => {
    stopAll();
    timers.current.forEach((t, k) => k !== 'toast' && clearTimeout(t));
    setPlaying(new Set());
  }, []);

  const playRandom = useCallback(() => {
    const pool = visible.length ? visible : allSounds;
    play(pool[Math.floor(Math.random() * pool.length)]);
  }, [visible, allSounds, play]);

  const toggleFav = useCallback(
    (id) => setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id])),
    [setFavs],
  );

  const handleUpload = async (e) => {
    const files = [...e.target.files];
    e.target.value = '';
    for (const file of files) {
      if (file.size > MAX_CLIP_BYTES) {
        say(`"${file.name}" is over 5 MB — try a shorter clip.`);
        continue;
      }
      const clip = {
        id: `clip-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name.replace(/\.[^.]+$/, '').slice(0, 28),
        data: await file.arrayBuffer(),
      };
      try {
        await saveClip(clip);
        setClips((c) => [...c, clip]);
        say(`Added "${clip.name}"`);
      } catch {
        say('Could not save that clip in this browser.');
      }
    }
    setFilter('My Clips');
  };

  const handleDelete = async (id) => {
    await deleteClip(id).catch(() => {});
    forgetBuffer(id);
    setClips((c) => c.filter((x) => x.id !== id));
    setFavs((f) => f.filter((x) => x !== id));
  };

  // Keyboard: hotkeys map to the sounds currently shown; Space = stop, Enter = random.
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest('input, textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === ' ' || e.key === 'Escape') {
        e.preventDefault();
        handleStop();
        return;
      }
      if (e.key === 'Enter' && e.target === document.body) {
        playRandom();
        return;
      }
      const idx = KEYS.indexOf(e.key.toLowerCase());
      if (idx !== -1 && visible[idx] && !e.repeat) play(visible[idx]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, play, handleStop, playRandom]);

  const tabs = ['All', 'Favorites', ...categories, ...(clips.length ? ['My Clips'] : [])];

  return (
    <div className="app">
      <header className="header">
        <h1 className="title">
          <span className="title-icon">🎵</span>
          Meme Soundboard
          <span className="title-icon">🎵</span>
        </h1>
        <p className="subtitle">Click a button. Annoy everyone nearby.</p>
      </header>

      <section className="controls">
        <input
          className="search"
          type="search"
          placeholder="Search sounds…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search sounds"
        />
        <label className="volume" title="Volume">
          <span aria-hidden>{volume === 0 ? '🔇' : volume < 0.4 ? '🔈' : volume < 0.8 ? '🔉' : '🔊'}</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => setVol(Number(e.target.value))}
            aria-label="Volume"
          />
        </label>
        <button className="ctrl random" onClick={playRandom} title="Play a random sound (Enter)">
          🎲 Random
        </button>
        <button className="ctrl stop" onClick={handleStop} title="Stop all sounds (Space)">
          ⏹ Stop
        </button>
        <button className="ctrl upload" onClick={() => fileInput.current.click()} title="Add your own audio clips">
          ＋ Add clip
        </button>
        <input ref={fileInput} type="file" accept="audio/*" multiple hidden onChange={handleUpload} />
      </section>

      <nav className="tabs" aria-label="Categories">
        {tabs.map((t) => (
          <button key={t} className={`tab ${filter === t ? 'active' : ''}`} onClick={() => setFilter(t)}>
            {t === 'Favorites' ? `★ ${t}` : t}
          </button>
        ))}
      </nav>

      <main className="grid">
        {visible.map((sound, i) => (
          <SoundButton
            key={sound.id}
            sound={sound}
            hotkey={KEYS[i]}
            isPlaying={playing.has(sound.id)}
            isFav={favs.includes(sound.id)}
            onPlay={play}
            onFav={toggleFav}
            onDelete={sound.custom ? handleDelete : null}
          />
        ))}
        {visible.length === 0 && (
          <p className="empty">
            {filter === 'Favorites' ? 'No favorites yet — tap ☆ on a sound to pin it here.' : 'No sounds match that.'}
          </p>
        )}
      </main>

      <footer className="footer">
        <p>
          <kbd>1</kbd>–<kbd>M</kbd> play · <kbd>Space</kbd> stop · <kbd>Enter</kbd> random
        </p>
        <p>All built-in sounds are synthesized live with the Web Audio API. Your clips stay in your browser.</p>
      </footer>

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
