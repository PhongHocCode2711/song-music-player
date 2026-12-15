export const originals = [
  ['coast', 'Chiều bên biển', 'Lo-fi', 55.81],
  ['mist', 'Rừng trong mây', 'Ambient', 70.59],
  ['rain', 'Mưa Sài Gòn', 'Garage', 50],
  ['vinyl', 'Đĩa than buổi sáng', 'Lo-fi', 61.54],
  ['moon', 'Dưới ánh trăng', 'Ambient', 66.67],
  ['boat', 'Cánh buồm đỏ', 'Electronic', 45.28]
].map(([id, title, genre, duration]) => ({
  id, title, genre, duration, artist: 'Sóng Studio',
  src: 'assets/' + id + '.mp3', cover: 'assets/' + id + '.webp'
}));

export function clock(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '–:––';
  const rounded = Math.round(seconds);
  return Math.floor(rounded / 60) + ':' + String(rounded % 60).padStart(2, '0');
}

function normalize(text) {
  return text.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd');
}

export function searchTracks(tracks, filter, query, favorites) {
  const term = normalize(query);
  return tracks.filter(track => {
    if (filter === 'local' && !track.local) return false;
    if (filter === 'favorites' && !favorites.has(track.id)) return false;
    return normalize([track.title, track.artist, track.genre].join(' ')).includes(term);
  });
}

// Snapshot the visible selection so typing a search never interrupts playback.
export function sequence(ids, current, shuffle, random = Math.random) {
  if (!shuffle) return [...ids];
  const rest = ids.filter(id => id !== current);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return [current, ...rest];
}

export function nextId(queue, current, direction, repeat, automatic = false) {
  if (!queue.length) return null;
  if (automatic && repeat === 'one') return current;
  const next = queue.indexOf(current) + direction;
  if (automatic && next >= queue.length && repeat === 'off') return null;
  return queue[(next + queue.length) % queue.length];
}

// Only the full library follows imports. A filtered selection is a snapshot.
export function extendQueue(playlist, queue, added, followLibrary) {
  if (!followLibrary || !added.length) return { playlist, queue };
  const known = new Set(playlist);
  const fresh = [...new Set(added)].filter(id => !known.has(id));
  return { playlist: [...playlist, ...fresh], queue: [...queue, ...fresh] };
}
