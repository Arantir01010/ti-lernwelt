/* Anhören: Knöpfe für AFOs, Steckbriefe und Teile der Landkarte, dazu die Hörreihen aus data/hoerreihen.js.
   Schlüssel: 'afo:<Nummer>', 'st:<Steckbrief>', 'reihe:<id>' (alles ab Anfang) oder die id eines Stücks.
   Gibt es zu einem Stück keine Datei in audio/, liest die Sprachausgabe des Browsers (js/tts.js). */
window.HOER = (function () {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ic = n => (window.ICON ? ICON(n) : '');
  const roh = r => r.gruppen.flatMap(g => g.s);
  const alle = () => TI.hoer.flatMap(roh);
  const text = s => s.x || TI.sprech[s.id.replace(/^komp-/, '')] || '';
  const stueck = s => ({ id: s.id, title: s.t, text: text(s) });
  const stuecke = r => roh(r).map(stueck);
  const aufnahme = id => !!(window.TIW_AUDIO && TIW_AUDIO.files && TIW_AUDIO.files[id]);

  function knopf(key, label) { return `<p class="hoer-k"><button class="btn small sec" type="button" data-hoer="${esc(key)}">${ic('play')} ${esc(label || 'Anhören')}</button></p>`; }
  function teilKnopf(node, teil) {
    const r = TI.hoer.find(x => x.knoten === node), s = r && roh(r).find(x => x.teil === teil);
    return s ? knopf(s.id) : '';
  }
  function link(node) { const r = TI.hoer.find(x => x.knoten === node); return r ? ` <a class="btn small sec" href="#sprecher:${esc(r.id)}">Hörreihe mit ${roh(r).length} Stücken</a>` : ''; }
  function reiheHTML(r) {
    return `<section class="hoer" id="hoer-${esc(r.id)}"><h2>Hörreihe: ${esc(r.titel)}</h2><p>${esc(r.lead)}</p>${knopf('reihe:' + r.id, 'Alles nacheinander anhören')}
      ${r.gruppen.map(g => `<h3>${esc(g.g)}</h3><ul class="hoer-l">${g.s.map(s => `<li><button class="btn small sec" type="button" data-hoer="${esc(s.id)}" aria-label="${esc(s.t)} anhören">${ic('play')}</button><details><summary>${esc(s.t)}${aufnahme(s.id) ? ' <span class="chip g">Aufnahme</span>' : ''}</summary><p class="hoer-x">${esc(text(s))}</p></details></li>`).join('')}</ul>`).join('')}</section>`;
  }

  function spiele(key) {
    const [art, id] = [key.slice(0, key.indexOf(':')), key.slice(key.indexOf(':') + 1)];
    if (art === 'reihe') { const r = TI.hoer.find(x => x.id === id); if (r) TTS.reihe(stuecke(r)); return; }
    const s = alle().find(x => (art === 'afo' ? x.afo === id : art === 'st' ? x.st === id : x.id === key));
    if (s) { TTS.open(s.id, s.t, text(s)); return; }
    if (art === 'st' && TI.zusammen[id]) TTS.open(key, (TI.produkte[id] || {}).produkt || id, TI.zusammen[id].text);
    if (art === 'afo') {
      const los = r => TTS.open(key, id, [r.k, r.w, r.y].join('\n')), da = TI.wissenDa(id);
      // Schon geladen: direkt im Fingertipp starten, sonst sperren iPhone und iPad den Ton
      if (da) los(da); else TI.wissenLaden(id).then(los).catch(() => { /* Datenstück nicht erreichbar */ });
    }
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-hoer]'); if (b) { e.preventDefault(); spiele(b.dataset.hoer); } });
  return { knopf, teilKnopf, link, reiheHTML, stuecke, aufnahme };
})();
