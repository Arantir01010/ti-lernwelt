/* Sprecher. Reihenfolge: 1) vorproduzierte MP3 aus audio/ (z. B. ElevenLabs), 2) Sprachausgabe des Browsers.
   Eigener Anbieter: TTS.use({ name, speak(text, {rate,onend,onstate}) , stop() })  – siehe README. */
window.TTS = (function () {
  const el = id => document.getElementById(id);
  let audio = null, custom = null, current = null, playing = false;
  const state = s => { el('pState').textContent = s; };
  const ic = n => (window.ICON ? ICON(n) : '');
  const btn = on => { const b = el('pPlay'); b.innerHTML = ic(on ? 'pause' : 'play'); b.setAttribute('aria-label', on ? 'Pause' : 'Wiedergabe'); };
  const browserVoice = () => { const v = speechSynthesis.getVoices(); return v.find(x => /^de/i.test(x.lang) && /Neural|Natural|Online|Google/i.test(x.name)) || v.find(x => /^de/i.test(x.lang)); };
  function stop() {
    playing = false; btn(false);
    if (audio) { audio.pause(); audio = null; }
    if (custom) custom.stop();
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }
  function play() {
    if (!current) return; stop(); playing = true; btn(true);
    const rate = +el('pRate').value, done = () => { playing = false; btn(false); state('fertig'); };
    const file = window.TIW_AUDIO && TIW_AUDIO.files[current.id];
    if (file) {
      audio = new Audio(file); audio.playbackRate = rate; audio.onended = done;
      audio.onerror = () => { audio = null; speakBrowser(rate, done); };
      audio.play().then(() => state('Sprecheraufnahme' + (TIW_AUDIO.voice ? ' · ' + TIW_AUDIO.voice : ''))).catch(() => speakBrowser(rate, done));
      return;
    }
    if (custom) { state(custom.name); custom.speak(current.text, { rate, onend: done, onstate: state }); return; }
    speakBrowser(rate, done);
  }
  function speakBrowser(rate, done) {
    if (!('speechSynthesis' in window)) { state('Keine Sprachausgabe verfügbar'); return; }
    const parts = current.text.split(/\n+/).filter(Boolean); let i = 0;
    const v = browserVoice(); state('Browserstimme' + (v ? ' · ' + v.name : ''));
    const next = () => {
      if (!playing) return; if (i >= parts.length) return done();
      const u = new SpeechSynthesisUtterance(parts[i++]); u.lang = 'de-DE'; u.rate = rate; if (v) u.voice = v; u.onend = next; u.onerror = next; speechSynthesis.speak(u);
    };
    next();
  }
  function open(id, title, text) {
    stop(); current = { id, title, text }; el('player').hidden = false; el('pTitle').textContent = title; state('bereit'); play();
  }
  document.addEventListener('DOMContentLoaded', () => {
    btn(false); el('pStop').innerHTML = ic('stop'); el('pClose').innerHTML = ic('x');
    el('pPlay').onclick = () => playing ? stop() : play();
    el('pStop').onclick = stop;
    el('pClose').onclick = () => { stop(); el('player').hidden = true; };
    el('pRate').onchange = () => { if (audio) audio.playbackRate = +el('pRate').value; };
    if ('speechSynthesis' in window) speechSynthesis.getVoices();
  });
  return { open, stop, use(p) { custom = p; } };
})();
