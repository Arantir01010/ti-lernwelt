/* Icons: schlichte Linien-Icons (24×24, Strich 1,6, runde Enden, currentColor).
   ICON(name, cls?) liefert ein Inline-SVG als String. ICON.names listet alle Namen.
   Neues Icon: Eintrag in P (SVG-Inhalt ohne <svg>-Hülle). */
(function () {
  const c = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
  const P = {
    compass: c(12, 12, 9) + '<path d="M15.6 8.4 13.4 13.4 8.4 15.6 10.6 10.6Z"/>',
    map: '<path d="M3 6.6 9 4l6 2.6L21 4v13.4L15 20l-6-2.6L3 20Z"/><path d="M9 4v13.4M15 6.6V20"/>',
    building: '<path d="M3 9.4 12 4l9 5.4"/><path d="M4.5 9.6h15M6.5 10.5v6.5M10.2 10.5v6.5M13.8 10.5v6.5M17.5 10.5v6.5M4 17.6h16M3 20.5h18"/>',
    doc: '<path d="M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"/><path d="M14 3v5h5M9 12.5h6.5M9 16h6.5"/>',
    key: c(7.5, 15.5, 3.6) + '<path d="M10.1 13 19.5 3.6M15.6 7.5l2.4 2.4M13.5 9.6l1.5 1.5"/>',
    seal: c(12, 9.5, 5.6) + '<path d="m9.6 9.7 1.6 1.6 3.2-3.2M8.9 14.2 7.6 21l4.4-2.3 4.4 2.3-1.3-6.8"/>',
    card: '<rect x="3" y="5.5" width="18" height="13" rx="2.2"/><rect x="6" y="9" width="4.2" height="3.4" rx=".8"/><path d="M13 15.2h5"/>',
    person: c(12, 8, 3.6) + '<path d="M5 20c.8-3.8 3.6-6 7-6s6.2 2.2 7 6"/>',
    plug: '<path d="M9 3v4M15 3v4M6.5 7h11v3.5a5.5 5.5 0 0 1-11 0ZM12 16v5"/>',
    list: '<path d="M9.5 6.5H20M9.5 12H20M9.5 17.5H20"/><path d="M4.9 6.5h.2M4.9 12h.2M4.9 17.5h.2" stroke-width="2.4"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="m3.8 7.2 8.2 6 8.2-6"/>',
    pill: '<rect x="2.6" y="8.6" width="18.8" height="6.8" rx="3.4" transform="rotate(-45 12 12)"/><path d="m9.6 9.6 4.8 4.8"/>',
    folder: '<path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h5l2 2h8A1.5 1.5 0 0 1 21 9.5v8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5Z"/>',
    chat: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4 3.5V16h.5A2.5 2.5 0 0 1 4 13.5Z"/>',
    grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>',
    shield: '<path d="M12 3 19.5 6v5.5c0 4.5-3.2 8.1-7.5 9.5-4.3-1.4-7.5-5-7.5-9.5V6Z"/><path d="m9 12 2.2 2.2 4-4"/>',
    pin: '<path d="M12 21s6.5-6.2 6.5-11.2a6.5 6.5 0 0 0-13 0C5.5 14.8 12 21 12 21Z"/>' + c(12, 9.8, 2.4),
    refresh: '<path d="M19.5 12a7.5 7.5 0 0 1-13.3 4.8M4.5 12a7.5 7.5 0 0 1 13.3-4.8"/><path d="M17.8 3.6v3.6h-3.6M6.2 20.4v-3.6h3.6"/>',
    cloud: '<path d="M7 18.5h10a4 4 0 0 0 .6-7.9 6 6 0 0 0-11.5 1.1A3.5 3.5 0 0 0 7 18.5Z"/>',
    check: c(12, 12, 9) + '<path d="m8 12.3 2.8 2.7L16 9.6"/>',
    tick: '<path d="m5.5 12.5 4.2 4.2L18.5 7.8"/>',
    magnifier: c(10.5, 10.5, 6.5) + '<path d="m15.3 15.3 5.2 5.2"/>',
    phone: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.6"/><path d="M10.5 18.5h3"/>',
    road: '<path d="M8.5 3 5 21M15.5 3 19 21M12 4v2.5M12 10v3M12 16.5V20"/>',
    rocket: '<path d="M12 3c3.5 2.5 4.5 6.5 3.5 11h-7c-1-4.5 0-8.5 3.5-11Z"/>' + c(12, 9, 1.6) + '<path d="M8.5 14 6 17.5h2.8M15.5 14l2.5 3.5h-2.8M10.4 17.5 12 21l1.6-3.5"/>',
    wrench: '<path d="M14.8 4.2a4.6 4.6 0 0 0-4.4 6.5l-6.6 6.6a1.9 1.9 0 0 0 2.7 2.7l6.6-6.6a4.6 4.6 0 0 0 6.5-4.4l-2.7 2.7-2.5-.3-.3-2.5Z"/>',
    flag: '<path d="M5 21V4M5 4.5c4-2 6 2 10 .5l4-1v9c-4 1.5-6-2.5-10-.5l-4 1"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5v-3a4 4 0 0 1 8 0v3M12 14.5v2"/>',
    server: '<rect x="4" y="4" width="16" height="7" rx="1.8"/><rect x="4" y="13" width="16" height="7" rx="1.8"/><path d="M11 7.5h5.5M11 16.5h5.5"/><path d="M7.5 7.5h.1M7.5 16.5h.1" stroke-width="2.4"/>',
    book: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13.5c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5ZM12 6.5V20"/>',
    info: c(12, 12, 9) + '<path d="M12 11v5.5"/><path d="M12 7.7h.01" stroke-width="2.4"/>',
    help: c(12, 12, 9) + '<path d="M9.6 9.4a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1.1.9-1.1 1.7v.4"/><path d="M12 16.9h.01" stroke-width="2.4"/>',
    warn: '<path d="M12 3.8 21.2 19.5H2.8Z"/><path d="M12 10v4"/><path d="M12 16.9h.01" stroke-width="2.4"/>',
    play: '<path d="M8 5.5v13l10.5-6.5Z" fill="currentColor"/>',
    pause: '<rect x="7" y="5.5" width="3.4" height="13" rx="1" fill="currentColor" stroke="none"/><rect x="13.6" y="5.5" width="3.4" height="13" rx="1" fill="currentColor" stroke="none"/>',
    stop: '<rect x="7" y="7" width="10" height="10" rx="1.6" fill="currentColor" stroke="none"/>',
    x: '<path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5"/>',
    chevron: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>',
    'chevron-left': '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
    'chevron-down': '<path d="m5.5 9.5 6.5 6.5 6.5-6.5"/>',
    search: c(10.5, 10.5, 6.5) + '<path d="m15.3 15.3 5.2 5.2"/>',
    sun: c(12, 12, 4) + '<path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    download: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>',
    clock: c(12, 12, 9) + '<path d="M12 7.5V12l3 2"/>',
    'arrow-right': '<path d="M5 12h14M13.5 6.5 19 12l-5.5 5.5"/>',
    'arrow-left': '<path d="M19 12H5M10.5 6.5 5 12l5.5 5.5"/>',
    target: c(12, 12, 9) + c(12, 12, 5) + '<path d="M12 12h.01" stroke-width="2.6"/>',
    bulb: '<path d="M9.5 18h5M10.3 21h3.4M12 3a6 6 0 0 0-3.5 10.9c.8.6 1 1.5 1 2.6h5c0-1.1.2-2 1-2.6A6 6 0 0 0 12 3Z"/>',
    speaker: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4Z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    layers: '<path d="m12 4 8.5 4.5L12 13 3.5 8.5Z"/><path d="m3.5 12.5 8.5 4.5 8.5-4.5M3.5 16.5 12 21l8.5-4.5"/>',
    cube: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/>'
  };
  const ALIAS = { quiz: 'help', source: 'book', sources: 'book', progress: 'check' };
  function ICON(name, cls) {
    const k = P[name] ? name : (ALIAS[name] || 'doc');
    return `<svg class="ico${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${P[k]}</svg>`;
  }
  ICON.names = Object.keys(P);
  ICON.has = n => !!P[n];
  window.ICON = ICON;
})();
