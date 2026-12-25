/* Sprecher. Reihenfolge: 1) Aufnahme aus audio/ (TIW_AUDIO.files), 2) vorab erzeugte Computerstimme aus audio/ (TIW_AUDIO.ersatz),
   3) Sprachausgabe des Browsers.
   Eigener Anbieter: TTS.use({ name, speak(text, {rate,onend,onstate}) , stop() })  – siehe README.
   iPhone und iPad erlauben Ton nur nach einem Fingertipp. Deshalb gibt es genau ein Audio-Element, das nach dem ersten Tipp
   für alle weiteren Stücke freigeschaltet bleibt, und die erste Sprachausgabe startet direkt im Tipp. */
window.TTS = (function () {
  const el = id => document.getElementById(id);
  const kann = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  const STILLE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
  let ton = null, custom = null, current = null, playing = false, liste = [], pos = 0;
  let lauf = 0;          // Nummer der laufenden Wiedergabe: späte Rückmeldungen einer beendeten werden daran erkannt
  let art = '', satz = 0, frei = false, uhr = 0, abbruch = 0, halt = null;
  const state = (s, fehler) => { const p = el('pState'); p.textContent = s; p.classList.toggle('pwarn', !!fehler); };
  const ic = n => (window.ICON ? ICON(n) : '');
  const btn = on => { const b = el('pPlay'); b.innerHTML = ic(on ? 'pause' : 'play'); b.setAttribute('aria-label', on ? 'Pause' : 'Wiedergabe'); };
  const browserVoice = () => { const v = speechSynthesis.getVoices(); return v.find(x => /^de/i.test(x.lang) && /Neural|Natural|Online|Google/i.test(x.name)) || v.find(x => /^de/i.test(x.lang)); };
  const datei = id => { const a = window.TIW_AUDIO || {}; const e = a.ersatz || {}; return (a.files || {})[id] ? { src: a.files[id], n: 'Sprecheraufnahme' + (a.voice ? ' · ' + a.voice : '') } : (e.files || {})[id] ? { src: e.files[id], n: 'Computerstimme' + (e.voice ? ' · ' + e.voice : '') } : null; };
  const rate = () => +el('pRate').value;

  // Hält an. Die Stelle im Stück bleibt erhalten, bis zurueck() oder ein anderes Stück folgt.
  function halten() {
    lauf++; playing = false; clearTimeout(uhr); btn(false);
    if (ton) { ton.onended = ton.onerror = null; ton.pause(); }
    if (custom) custom.stop();
    if (kann && (speechSynthesis.speaking || speechSynthesis.pending)) { speechSynthesis.cancel(); abbruch = Date.now(); }
  }
  function stop() { halten(); art = ''; satz = 0; }
  function fertig() {
    if (pos < liste.length - 1) { zeige(pos + 1); return; }
    stop(); state('fertig');
  }
  function fehler(s) { halten(); state(s, true); }

  function play() {
    if (!current) return;
    const weiter = art; halten(); playing = true; btn(true); const nr = lauf;
    const f = datei(current.id);
    if (f && weiter !== 'stimme') return spieleDatei(f, nr, weiter === 'datei');
    if (custom) { art = 'eigen'; state(custom.name); custom.speak(current.text, { rate: rate(), onend: () => { if (nr === lauf) fertig(); }, onstate: s => { if (nr === lauf) state(s); } }); return; }
    spieleStimme(nr);
  }
  function spieleDatei(f, nr, fortsetzen) {
    if (!ton) { ton = new Audio(); ton.preload = 'auto'; }
    freischalten(false);
    if (!fortsetzen || !ton.src) { ton.src = f.src; state('lädt …'); }
    art = 'datei'; ton.defaultPlaybackRate = ton.playbackRate = rate();
    ton.onended = () => { if (nr === lauf) fertig(); };
    ton.onerror = () => { if (nr === lauf) { ton.removeAttribute('src'); spieleStimme(nr); } };
    const p = ton.play();
    if (p) p.then(() => { if (nr === lauf) state(f.n); }).catch(e => {
      if (nr !== lauf) return;
      if (e && e.name === 'NotAllowedError') { fehler('Zum Abspielen auf ▶ tippen'); return; }
      if (art === 'datei') spieleStimme(nr);
    });
  }
  // Gibt es in der Reihe beide Arten von Stücken, wird die andere Art gleich beim ersten Tipp mit freigeschaltet
  function freischalten(fuerDatei) {
    if (frei || liste.length < 2) return; frei = true;
    try {
      if (fuerDatei) { ton = new Audio(STILLE); const p = ton.play(); if (p) p.catch(() => { /* bleibt gesperrt */ }); }
      else if (kann && liste.some(s => !datei(s.id))) speechSynthesis.speak(new SpeechSynthesisUtterance(''));
    } catch (e) { /* Freischalten ist nur ein Versuch */ }
  }

  // Kurze Häppchen je Satz: Manche Browser brechen lange Texte nach rund 15 Sekunden ab
  function saetze(t) {
    const out = [];
    for (const zeile of t.split(/\n+/)) for (const s of zeile.match(/[^.!?:]+(?:[.!?:]+(?!\s)[^.!?:]+)*[.!?:]*\s*/g) || []) {
      const k = out.length - 1, x = s.trim(); if (!x) continue;
      if (k >= 0 && out[k].length + x.length < 140) out[k] += ' ' + x; else out.push(x);
    }
    return out;
  }
  const KEINE = 'Dein Browser liest hier nicht vor. Öffne die Seite in Safari oder Chrome.';
  function spieleStimme(nr) {
    if (!kann) { fehler(KEINE); return; }
    art = 'stimme'; freischalten(true);
    const teile = saetze(current.text), v = browserVoice(); let nummer = 0, neu = 0;
    if (satz >= teile.length) satz = 0;
    state('Browserstimme' + (v ? ' · ' + v.name : ''));
    const sprich = () => {
      if (nr !== lauf) return; if (satz >= teile.length) { satz = 0; fertig(); return; }
      let los = false; const meine = ++nummer, gilt = () => nr === lauf && meine === nummer;
      const u = halt = new SpeechSynthesisUtterance(teile[satz]);   // halt: sonst räumt der Browser das Objekt vor dem Ende weg
      u.lang = 'de-DE'; u.rate = rate(); if (v) u.voice = v;
      u.onstart = u.onboundary = () => { los = true; };
      u.onend = () => { if (gilt()) { clearTimeout(uhr); satz++; neu = 0; sprich(); } };
      u.onerror = e => { if (gilt()) fehler(e.error === 'not-allowed' ? 'Zum Abspielen auf ▶ tippen' : KEINE); };
      speechSynthesis.resume(); speechSynthesis.speak(u);
      // Bleibt die Stimme stumm hängen: einmal neu ansetzen, danach sagen, was los ist
      clearTimeout(uhr);
      uhr = setTimeout(() => {
        if (!gilt() || los) return;
        if (neu++) { fehler(KEINE); return; }
        nummer++; speechSynthesis.cancel(); uhr = setTimeout(sprich, 120);
      }, 4000);
    };
    // Direkt nach einem Abbruch verschluckt Safari den nächsten Satz, deshalb kurz warten
    if (Date.now() - abbruch < 150) setTimeout(sprich, 150); else sprich();
  }

  function open(id, title, text) { reihe([{ id, title, text }]); }
  // Mehrere Stücke nacheinander: [{ id, title, text }], optional ab Stelle ab
  function reihe(l, ab) { liste = l; zeige(ab || 0); }
  function zeige(i) {
    stop(); pos = i; current = liste[i]; el('player').hidden = false; el('pTitle').textContent = current.title;
    el('pTitle').title = liste.length > 1 ? `${i + 1} von ${liste.length}: ${current.title}` : current.title;
    el('pNext').hidden = i >= liste.length - 1; state('bereit'); play();
  }
  document.addEventListener('DOMContentLoaded', () => {
    btn(false); el('pStop').innerHTML = ic('stop'); el('pClose').innerHTML = ic('x'); el('pNext').innerHTML = ic('chevron');
    el('pNext').onclick = () => { if (pos < liste.length - 1) zeige(pos + 1); };
    el('pPlay').onclick = () => { if (playing) { halten(); state('Pause'); } else play(); };
    el('pStop').onclick = () => { stop(); state('bereit'); };
    el('pClose').onclick = () => { stop(); el('player').hidden = true; };
    el('pRate').onchange = () => { if (ton) ton.playbackRate = rate(); };
    if (kann) speechSynthesis.getVoices();
  });
  return { open, reihe, stop, datei, use(p) { custom = p; } };
})();
