import { clock, extendQueue, nextId, originals, searchTracks, sequence } from './library.js';
import { fileId, localTrack, readDuration, readFiles, removeFile, saveFile } from './storage.js';
import { icon, insertIcons } from './icons.js';

const $ = selector => document.querySelector(selector);
const audio = $('#audio');
const seek = $('#seek');
const volume = $('#volume');
const dialog = $('dialog');
const tracks = [...originals];
let current = tracks[0];
let playlist = tracks.map(t => t.id);
let queue = [...playlist];
let followLibrary = true;
let shuffled = false;
let repeat = 'off';
let filter = 'all';
let toastTimer;
let toRemove;
const storageKey = 'song.preferences.v1';
let prefs;
try { prefs = JSON.parse(localStorage.getItem(storageKey)); }
catch { prefs = {}; }
const favorites = new Set(Array.isArray(prefs?.favorites) ? prefs.favorites : []);
audio.volume = Number.isFinite(prefs?.volume) ? Math.min(1, Math.max(0, prefs.volume)) : 0.75;
audio.muted = prefs?.muted === true;
insertIcons(document);
insertIcons($('#track-template').content);

function message(text) {
  clearTimeout(toastTimer);
  $('.toast').textContent = text;
  $('.toast').hidden = false;
  toastTimer = setTimeout(() => $('.toast').hidden = true, 4200);
}

function savePrefs() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      favorites: [...favorites],
      volume: audio.volume,
      muted: audio.muted
    }));
  } catch {
    message('Tùy chọn chỉ được giữ trong lần mở này.');
  }
}

function label(button, text) {
  button.setAttribute('aria-label', text);
  button.title = text;
}

function results() {
  return searchTracks(tracks, filter, $('#search').value, favorites);
}

function updateHearts() {
  $('#favorite').setAttribute('aria-pressed', favorites.has(current.id));
  for (const row of $('#tracks').children) {
    row.querySelector('.heart').setAttribute('aria-pressed', favorites.has(row.dataset.id));
  }
}

function toggleFavorite(track) {
  if (favorites.has(track.id)) favorites.delete(track.id);
  else favorites.add(track.id);
  savePrefs();
  if (filter === 'favorites') render();
  else updateHearts();
}

function updatePlayback() {
  const playing = !audio.paused && !audio.ended;
  $('#player').classList.toggle('playing', playing);
  $('#state').textContent = playing ? 'Đang phát' : (audio.currentTime ? 'Tạm dừng' : 'Trình phát');
  $('#play').innerHTML = icon(playing ? 'pause' : 'play');
  label($('#play'), playing ? 'Tạm dừng' : 'Phát');
  for (const [index, row] of Array.from($('#tracks').children).entries()) {
    const active = row.dataset.id === current.id;
    row.classList.toggle('active', active);
    const button = row.querySelector('.select');
    const name = row.querySelector('strong').textContent;
    label(button, (active && playing ? 'Tạm dừng ' : 'Phát ') + name);
    button.setAttribute('aria-current', active);
    const number = row.querySelector('.number');
    if (active) number.innerHTML = icon(playing ? 'pause' : 'play');
    else number.textContent = String(index + 1).padStart(2, '0');
  }
}

function render() {
  const list = results();
  $('#count').textContent = list.length + ' bài hát';
  $('#empty').hidden = list.length > 0;
  $('#empty-label').textContent = $('#search').value ? 'Không tìm thấy bài hát phù hợp.' :
    (filter === 'local' ? 'Chọn “Thêm nhạc” để mở tệp âm thanh trên máy.' : 'Bấm vào trái tim để lưu bài hát tại đây.');
  for (const button of document.querySelectorAll('[data-filter]')) {
    button.setAttribute('aria-pressed', filter === button.dataset.filter);
  }
  const rows = list.map(track => {
    const row = $('#track-template').content.firstElementChild.cloneNode(true);
    row.dataset.id = track.id;
    row.querySelector('strong').textContent = track.title;
    row.querySelector('.by').textContent = track.artist;
    row.querySelector('.genre').textContent = track.genre;
    row.querySelector('.time').textContent = clock(track.duration);
    row.querySelector('.select').onclick = () => {
      followLibrary = filter === 'all' && !$('#search').value.trim();
      playlist = list.map(t => t.id);
      queue = sequence(playlist, track.id, shuffled);
      if (track === current) togglePlay();
      else select(track, true);
      if (matchMedia('(max-width: 820px)').matches) $('#player').scrollIntoView({ block: 'nearest' });
    };
    const heart = row.querySelector('.heart');
    label(heart, 'Yêu thích ' + track.title);
    heart.onclick = () => toggleFavorite(track);
    if (track.local) {
      row.querySelector('img').hidden = true;
      row.querySelector('.local-art').hidden = false;
      const remove = row.querySelector('.remove');
      remove.hidden = false;
      label(remove, 'Gỡ bản sao ' + track.title);
      remove.onclick = () => {
        toRemove = track;
        $('#file-name').textContent = track.title;
        dialog.returnValue = '';
        dialog.showModal();
      };
    } else row.querySelector('img').src = track.cover;
    return row;
  });
  $('#tracks').replaceChildren(...rows);
  updateHearts();
  updatePlayback();
}

function progress() {
  const length = Number.isFinite(audio.duration) ? audio.duration : current.duration;
  seek.max = length;
  seek.value = audio.currentTime;
  seek.style.setProperty('--fill', (100 * audio.currentTime / length) + '%');
  $('#elapsed').textContent = clock(audio.currentTime);
  $('#duration').textContent = clock(length);
  seek.setAttribute('aria-valuetext', clock(audio.currentTime) + ' / ' + clock(length));
}

function updateVolume() {
  const value = audio.muted ? 0 : audio.volume;
  volume.value = value;
  volume.style.setProperty('--fill', (100 * value) + '%');
  $('#percent').textContent = Math.round(value * 100) + '%';
  $('#mute').innerHTML = icon(value ? 'speaker' : 'muted');
  label($('#mute'), value ? 'Tắt tiếng' : 'Bật tiếng');
}

async function play() {
  try { await audio.play(); }
  catch (error) {
    if (error.name !== 'AbortError') message('Chưa phát được bài này. Hãy thử lại hoặc chọn tệp âm thanh khác.');
  }
}

function togglePlay() {
  if (audio.paused) play();
  else audio.pause();
}

function select(track, autoplay) {
  current = track;
  audio.src = track.src;
  $('#cover').hidden = Boolean(track.local);
  $('#art .local-art').hidden = !track.local;
  if (track.cover) $('#cover').src = track.cover;
  $('#title').textContent = track.title;
  $('#title').title = track.title;
  $('#artist').textContent = track.artist + ' · ' + track.genre;
  document.title = track.title + ' — Sóng';
  updateHearts();
  updatePlayback();
  progress();
  if (autoplay) play();
}

function move(direction, automatic = false) {
  const id = nextId(queue, current.id, direction, repeat, automatic);
  if (id === null) {
    audio.currentTime = 0;
    updatePlayback();
    return;
  }
  const track = tracks.find(t => t.id === id);
  select(track, true);
}

$('#play').onclick = togglePlay;
$('#previous').onclick = () => move(-1);
$('#next').onclick = () => move(1);
$('#favorite').onclick = () => toggleFavorite(current);
$('#shuffle').onclick = () => {
  shuffled = !shuffled;
  $('#shuffle').setAttribute('aria-pressed', shuffled);
  queue = sequence(playlist, current.id, shuffled);
  message(shuffled ? 'Đã bật phát ngẫu nhiên' : 'Phát theo thứ tự danh sách');
};
$('#repeat').onclick = () => {
  repeat = { off: 'all', all: 'one', one: 'off' }[repeat];
  const name = { off: 'Tắt lặp lại', all: 'Lặp danh sách', one: 'Lặp một bài' }[repeat];
  $('#repeat').dataset.repeat = repeat;
  label($('#repeat'), name);
  message(name);
};
$('#mute').onclick = () => {
  if (audio.volume === 0) {
    audio.volume = 0.75;
    audio.muted = false;
  } else audio.muted = !audio.muted;
  savePrefs();
};
volume.oninput = () => {
  audio.muted = false;
  audio.volume = Number(volume.value);
  savePrefs();
};
seek.oninput = () => {
  if (Number.isFinite(audio.duration)) audio.currentTime = Number(seek.value);
  progress();
};
audio.onvolumechange = updateVolume;
audio.ontimeupdate = progress;
audio.onloadedmetadata = progress;
audio.onplay = audio.onpause = updatePlayback;
audio.onended = () => move(1, true);
audio.onerror = () => message('Không đọc được âm thanh. Hãy chọn một bài khác.');
$('#search').oninput = render;
document.querySelectorAll('[data-filter]').forEach(button => {
  button.onclick = () => { filter = button.dataset.filter; render(); };
});
$('#reset').onclick = () => {
  $('#search').value = '';
  filter = 'all';
  render();
};
document.addEventListener('keydown', event => {
  if (dialog.open || event.altKey || event.ctrlKey || event.metaKey ||
      event.target.closest('input,button,a')) return;
  const commands = { Space: togglePlay, ArrowRight: () => move(1), ArrowLeft: () => move(-1) };
  if (Object.hasOwn(commands, event.code)) {
    event.preventDefault();
    commands[event.code]();
  }
});

function appendTracks(batch) {
  if (!batch.length) return;
  tracks.push(...batch);
  const ids = batch.map(track => track.id);
  ({ playlist, queue } = extendQueue(playlist, queue, ids, followLibrary));
}

$('#add').onclick = () => $('#files').click();
$('#files').onchange = async event => {
  const files = Array.from(event.target.files);
  event.target.value = '';
  $('#add').disabled = true;
  const batch = [];
  const knownIds = new Set(tracks.map(track => track.id));
  let failed = 0, temporary = 0, duplicate = 0;
  for (const file of files) {
    const id = fileId(file);
    if (knownIds.has(id)) { duplicate++; continue; }
    try {
      const duration = await readDuration(file);
      const entry = { id, file, duration };
      const track = localTrack(entry);
      try { await saveFile(entry); }
      catch { track.temporary = true; temporary++; }
      batch.push(track);
      knownIds.add(id);
    } catch { failed++; }
  }
  $('#add').disabled = false;
  const added = batch.length;
  appendTracks(batch);
  if (added || duplicate) {
    filter = 'local';
    $('#search').value = '';
    render();
    $('#library').scrollIntoView({ block: 'nearest' });
  }
  message([
    added && `Đã thêm ${added} bài`, duplicate && `${duplicate} bài trùng`,
    failed && `${failed} tệp không đọc được`, temporary && `${temporary} bài chỉ phát trong lần mở này`
  ].filter(Boolean).join(' · '));
};

dialog.onclose = async () => {
  const track = toRemove;
  if (dialog.returnValue !== 'remove' || !track) return;
  try { if (!track.temporary) await removeFile(track.id); }
  catch { message('Chưa thể gỡ bản sao khỏi trình duyệt.'); return; }
  tracks.splice(tracks.indexOf(track), 1);
  favorites.delete(track.id);
  playlist = playlist.filter(id => id !== track.id);
  queue = queue.filter(id => id !== track.id);
  if (!queue.length) {
    followLibrary = true;
    playlist = tracks.map(t => t.id);
    queue = sequence(playlist, playlist[0], shuffled);
  }
  if (current === track) select(tracks.find(t => t.id === queue[0]), false);
  URL.revokeObjectURL(track.src);
  savePrefs();
  render();
  message('Đã gỡ bản sao khỏi thư viện.');
};

async function init() {
  $('#add').disabled = true;
  select(current, false);
  render();
  updateVolume();
  try {
    const entries = await readFiles();
    const restored = [];
    for (const entry of entries) {
      if (entry.file instanceof File && fileId(entry.file) === entry.id &&
          Number.isFinite(entry.duration) && entry.duration > 0) {
        restored.push(localTrack(entry));
      }
    }
    if (restored.length) {
      appendTracks(restored);
      render();
    }
  } catch {
    $('#hint').textContent = 'Bộ nhớ trình duyệt không khả dụng. Nhạc thêm vào chỉ phát trong lần mở này.';
  }
  $('#add').disabled = false;
}

init();
