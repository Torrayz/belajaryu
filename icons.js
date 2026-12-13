const icons = {
  compass: '<circle cx="12" cy="12" r="9.5"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5z"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',

  book: '<path d="M12 6C9 4 5 4 2 5v14q5-1.5 10 1 5-2.5 10-1V5q-5-1.5-10 1m0 0v14"/>',
  code: '<path d="m7 7-5 5 5 5M17 7l5 5-5 5M14 4l-4 16"/>',
  dictionary:
    '<path d="M19 17H6a2.5 2.5 0 0 0 0 5h13V2H6a2.5 2.5 0 0 0-2.5 2.5v15M8 13l3.5-8 3.5 8M9 11h5"/>',
  books: '<path d="M4 4v16M9 4v16M14 5l4-1 4 15-4 1z"/>',
  moon: '<path d="M21 13.3A9.4 9.4 0 1 1 10.7 3 7.5 7.5 0 0 0 21 13.3Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  search: '<circle cx="10.8" cy="10.8" r="7.6"/><path d="m16.4 16.4 5 5"/>',
  mark: '<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z"/>',
  play: '<path fill="currentColor" stroke="none" d="M5 4.6C5 2.9 6.7 2 8 2.8L20.3 10a2.3 2.3 0 0 1 0 4L8 21.2C6.7 22 5 21.1 5 19.4Z"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.3M3 12h.3M3 18h.3" stroke-width="2.1"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  bars: '<path d="M5 19v-5m6 5V9m6 10V4" stroke-width="3"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  chart: '<path d="M12 3a9 9 0 1 0 9 9h-9zM16 2v6h6a9 9 0 0 0-6-6Z"/>',
  done: '<circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5 5.5-5.5"/>',
  circle: '<circle cx="12" cy="12" r="8.6"/>',
  zoom: '<circle cx="10" cy="10" r="7.5"/><path d="m16 16 6 6M7 10h6M10 7v6"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 4V3H3v12h1"/>',
  link: '<path d="m10 14 4-4m-6 2-2 1a4 4 0 1 0 5 6l3-3m2-4 2-1a4 4 0 1 0-5-6l-3 3"/>',
  reset: '<path d="M4 10a8 8 0 1 1 1 6M4 4v6h6"/>',
  eye: '<path d="M2 12Q12-4 22 12 12 28 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  sliders:
    '<path d="M4 6h6m4 0h6M4 12h10m4 0h2M4 18h3m4 0h9"/><circle cx="12" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="9" cy="18" r="2"/>',
  trophy: '<path d="M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 3v6m-4 0h8"/>',
  layers: '<path d="m2 7 10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5"/>',
};
function icon(name, size = 20, fill = false) {
  return (
    '<svg width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" fill="' +
    (fill ? 'currentColor' : 'none') +
    '" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    icons[name] +
    '</svg>'
  );
}
