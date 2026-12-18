export const icons: Record<string, string> = {
  search: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  right: '<path d="M3 12h18m-6-6 6 6-6 6"/>',
  back: '<path d="M21 12H3m6 6-6-6 6-6"/>',
  plus: '<path d="M4 12h16M12 4v16"/>',
  minus: '<path d="M4 12h16"/>',
  home: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/><circle cx="12" cy="12" r="2"/>',
  layers: '<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  list: '<path d="M8 5h13M8 12h13M8 19h13M3 5h1m-1 7h1m-1 7h1"/>',
  map: '<path d="m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15"/>',
  play: '<path fill="currentColor" d="M7 4v16l13-8z"/>',
  pause: '<path fill="currentColor" d="M6 5h3v14H6zM15 5h3v14h-3z"/>',
  menu: '<path d="M2 5h20M2 12h20M2 19h20"/>',
  close: '<path d="M5 5l14 14M5 19 19 5"/>',
  globe:
    '<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20"/>',
  pin: '<path d="M12 22S4.5 14 4.5 9a7.5 7.5 0 1 1 15 0C19.5 14 12 22 12 22Z"/><circle cx="12" cy="9" r="2.5"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
};
export const icon = (s: string, w = 20) =>
  `<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${icons[s]}</svg>`;
export const wheel = `<svg class="wheel" viewBox="-22 -22 44 44" aria-hidden="true" fill="currentColor"><circle r="20" fill="none" stroke="currentColor" stroke-width="2"/><circle r="4"/>${Array.from({ length: 24 }, (_, i) => `<g transform="rotate(${15 * i})"><path d="M0 0 -1 8 0 20 1 8Z"/><circle cx="2.5" cy="18.7" r=".88"/></g>`).join("")}</svg>`;
export const compass = `<svg class="compass" aria-hidden="true" viewBox="-40 -58 80 98"><text x="0" y="-40" fill="currentColor" text-anchor="middle" font-size="14">N</text><g stroke="currentColor" fill="none" stroke-width="1"><circle r="20"/><circle r="17"/><path d="M-15-15 15 15M15-15-15 15"/>${[0, 90, 180, 270].map((a) => `<g transform="rotate(${a})"><path d="M0-34 -5 0H5Z" fill="#f5f6f4"/><path fill="currentColor" d="M0-34 -5 0H0Z"/></g>`).join("")}</g></svg>`;
