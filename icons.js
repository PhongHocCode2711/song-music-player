const paths = {
  plus: 'M12 4v16M4 12h16',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  heart: 'M12 21C7 17 2 13.5 2 8.6 2 3.4 8 1 12 6c4-5 10-2.6 10 2.6 0 4.9-5 8.4-10 12.4Z',
  folder: 'M2 6q0-2 2-2h5l2 3h9q2 0 2 2v9q0 2-2 2H4q-2 0-2-2ZM3 10h18',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
  play: 'M6 4.4c0-1.1 1-1.5 1.9-1L20 10.9q1.5 1.1 0 2.2L7.9 20.6c-.9.5-1.9.1-1.9-1Z',
  pause: 'M5 4h4v16H5ZM15 4h4v16h-4Z',
  previous: 'M4 5h1v14H4ZM19 5 8 12l11 7Z',
  next: 'M19 5h1v14h-1ZM5 5l11 7-11 7Z',
  shuffle: 'M3 6h2c5 0 9 12 14 12h2m-3-3 3 3-3 3M3 18h2q2.5 0 4.5-3M14 9q2.5-3 5-3h2m-3-3 3 3-3 3',
  repeat: 'M17 2l4 4-4 4m4-4H7c-3 0-4 2-4 5M7 22l-4-4 4-4m-4 4h14c3 0 4-2 4-5',
  speaker: 'M3 9h4l5-5v16l-5-5H3ZM16 9q2 3 0 6m3-9q5 6 0 12',
  muted: 'M3 9h4l5-5v16l-5-5H3ZM16 10l5 5m0-5-5 5',
  delete: 'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7',
  music: 'M9 18V6l11-3v12M9 10l11-3M9 18a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0Zm11-3a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0Z',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3'
};

export function icon(name) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" class="${name}"><path d="${paths[name]}"/></svg>`;
}

export function insertIcons(root) {
  root.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
}
