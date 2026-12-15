// A browser-local object store keeps audio blobs out of the preferences JSON.
let connection;
function database() {
  if (!connection) {
    connection = new Promise((resolve, reject) => {
      const request = indexedDB.open('song-audio-v1', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('music', { keyPath: 'id' });
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  return connection;
}

async function transaction(mode, operation) {
  const db = await database();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('music', mode);
    const request = operation(tx.objectStore('music'));
    tx.oncomplete = () => resolve(request.result);
    tx.onabort = () => reject(tx.error);
  });
}

export const readFiles = () => transaction('readonly', store => store.getAll());
export const saveFile = entry => transaction('readwrite', store => store.put(entry));
export const removeFile = id => transaction('readwrite', store => store.delete(id));

export function fileId(file) {
  return 'local-' + file.size + '-' + file.lastModified + '-' + file.name;
}

export function localTrack({ id, file, duration }) {
  return {
    id, duration, local: true,
    title: file.name.replace(/\.[^.]+$/, '') || file.name,
    artist: 'Từ máy', genre: file.name.split('.').pop().toUpperCase().slice(0, 6),
    src: URL.createObjectURL(file)
  };
}

export function readDuration(file) {
  return new Promise((resolve, reject) => {
    const media = new Audio();
    const url = URL.createObjectURL(file);
    const timeout = setTimeout(() => done(NaN), 15000);
    function done(value) {
      clearTimeout(timeout);
      media.onloadedmetadata = media.onerror = null;
      media.removeAttribute('src');
      media.load();
      URL.revokeObjectURL(url);
      if (Number.isFinite(value) && value > 0) resolve(value);
      else reject(new Error('Unsupported audio'));
    }
    media.preload = 'metadata';
    media.onerror = () => done(NaN);
    media.onloadedmetadata = () => done(media.duration);
    media.src = url;
  });
}
