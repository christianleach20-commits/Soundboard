// Uploaded clips live in IndexedDB so they survive page reloads.

const DB = 'meme-soundboard';
const STORE = 'clips';

function open() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run(mode, fn) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = fn(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req?.result);
    tx.onerror = () => reject(tx.error);
  });
}

export const listClips = () => run('readonly', (s) => s.getAll());
export const saveClip = (clip) => run('readwrite', (s) => s.put(clip));
export const deleteClip = (id) => run('readwrite', (s) => s.delete(id));
