/* TI-Lernwelt – AFO-Prüfstände (Daten). Engine: js/afosim.js. Registry: TI.afosim(def) in js/core.js.
   Jeder Prüfstand stellt eine Situation nach, in der mehrere AFOs greifen: Akteure, Stellschrauben, Regeln, Erklärungen.
   Regeln für Inhalte: AFO-Nummern und Titel nur aus TI.afos. Was eine AFO verlangt (explain[AFO].req), stammt aus belegtem Text;
   die Fundstelle steht in qsrc oder beleg. Adressen, Protokollzeilen, Regelwerke und die Reihenfolge der Prüfungen sind Lernbeispiele.
   Statuscodes und Reaktionen ohne Quelle tragen lb: true und erscheinen als „Lernbeispiel“.
   Die Datei läuft auch in tools/check.mjs ohne Browser: nur Daten und reine Funktionen, kein Zugriff auf document. */
(function () {
  const NA = m => ({ r: 'na', m });
  const ARR = v => (Array.isArray(v) ? v : v == null ? [] : [v]);

  /* ===================== a) Basis-Consumer: Pakete an der Firewall ===================== */
  const IP4 = { cl: '10.20.0.23', at: '10.20.0.66', bc: '10.30.0.1', bcw: '10.30.9.66', tz: '10.40.1.5', of: '10.41.2.9', wb: '10.50.0.7', ws: '10.51.0.4', bcast: '10.20.0.255' };
  const IP6 = { cl: 'fd00::23', at: 'fd00::66', bc: 'fd00::1', bcw: 'fd30::1', tz: 'fd40::5', of: 'fd41::9', wb: 'fd50::7', ws: 'fd51::4', bcast: 'ff02::1' };
  const PNUM = { TCP: 6, UDP: 17, ICMP: 1, GRE: 47, OSPF: 89 };
  const PNAME = { TCP: 'TCP (Protokoll 6)', UDP: 'UDP (Protokoll 17)', ICMP: 'ICMP (Protokoll 1)', GRE: 'GRE (Protokoll 47)', OSPF: 'OSPF (Protokoll 89)' };
  const AN = { bc: 'an den Basis-Consumer', tz: 'an TI zentral', of: 'an die offenen Fachdienste', wb: 'an WANDA Basic', ws: 'an WANDA Smart', cl: 'an den Client im Kundennetz' };
  /* Beispiel-Regelwerk zum Lernen, nicht aus der Spezifikation */
  const RS = [
    { n: 1, s: ['cl'], d: 'bc', p: 'TCP', v: ['443'], w: 'Clientschnittstelle des Basis-Consumers' },
    { n: 2, s: ['bc'], d: 'tz', p: 'UDP', v: ['53'], w: 'DNS-Anfragen des Basis-Consumers' },
    { n: 3, s: ['cl'], d: 'of', p: 'TCP', v: ['443'], w: 'Weiterleitung zu offenen Fachdiensten' },
    { n: 4, s: ['cl'], d: 'ws', p: 'TCP', v: ['443'], w: 'Weiterleitung zu WANDA Smart' },
    { n: 5, s: ['cl'], d: 'wb', p: 'TCP', v: ['443'], w: 'Weiterleitung zu WANDA Basic' },
    { n: 6, s: ['*'], d: '*', p: 'ICMP', v: ['8', '0'], w: 'Echo Request und Echo Reply' }
  ];
  const bcMatch = s => RS.find(r => (r.s[0] === '*' || r.s.includes(s.s)) && (r.d === '*' || r.d === s.d) && r.p === s.p && r.v.includes(String(s.n)));
  const bcWall = s => (s.s === 'bc' || s.s === 'ext' ? 'fwR' : 'fwL');
  const bcPath = s => {
    if (s.ev === 'cfg') return ['bc', 'lg'];
    if (s.bc) return [s.s, 'fwL', 'bc'];
    if (s.s === 'ext') return s.d === 'cl' ? ['ws', 'sz', 'fwR', 'bc', 'fwL', 'cl'] : ['ws', 'sz', 'fwR', 'bc'];
    if (s.s === 'bc') return ['bc', 'fwR', 'sz', s.d];
    return s.d === 'bc' ? [s.s, 'fwL', 'bc'] : [s.s, 'fwL', 'bc', 'fwR', 'sz', s.d];
  };
  const bcLabel = s => (s.ev === 'cfg' ? 'Regeländerung' : s.bc ? 'Broadcast' : `${s.v === '6' ? 'IPv6' : 'IPv4'} ${s.p}${s.n ? (s.p === 'ICMP' ? ' Typ ' + s.n : ' ' + s.n) : ''}${s.op ? ' + ' + s.op : ''}`);
  const bcRouting = s => (s.p === 'OSPF' ? 'OSPF (Protokoll 89)' : s.p === 'TCP' && s.n === '179' ? 'BGP (TCP 179)' : s.p === 'UDP' && s.n === '520' ? 'RIP (UDP 520)' : '');
  const bcAddr = s => {
    const T = s.v === '6' ? IP6 : IP4;
    const src = s.s === 'ext' ? T.ws : s.s === 'bc' ? T.bcw : T[s.s];
    const dst = s.bc ? T.bcast : s.d === 'bc' ? (s.s === 'ext' ? T.bcw : T.bc) : T[s.d];
    return { src, dst };
  };
  const noPkt = s => s.ev === 'cfg';

  TI.afosim({
    id: 'bc-netz',
    title: 'Basis-Consumer: Pakete an der Firewall',
    product: 'Basis-Consumer',
    node: 'bc',
    afos: ['A_17397-01', 'A_17405-01', 'A_17406-01', 'A_17415-01', 'A_17417-01', 'A_17424-01'],
    short: { 'A_17397-01': 'Source Route', 'A_17405-01': 'Nur IPv4', 'A_17406-01': 'Kein dynamisches Routing', 'A_17415-01': 'NET_TI_ZENTRAL', 'A_17417-01': 'Default deny', 'A_17424-01': 'Protokollierung' },
    lead: 'Ein IP-Paket läuft vom Kundennetz durch den Basis-Consumer in die TI oder kommt aus der TI zurück. Du stellst Version, Optionen, Absender, Ziel und Protokoll ein und siehst, an welcher Firewall welche Netz-AFO greift.',
    kurz: '<p>Der Basis-Consumer ist ein Produkt der Telematikinfrastruktur (TI), das in einem Rechenzentrum läuft. Über ihn nehmen Organisationen zum Beispiel an KIM teil, der sicheren E-Mail der TI. Auf der einen Seite liegt das Kundennetz (NET_CONSUMER), auf der anderen Seite der SZZP, der sichere zentrale Zugangspunkt zur TI. Auf beiden Seiten prüft eine Firewall jedes IP-Paket einzeln.</p><p>Ein IP-Paket ist eine Dateneinheit im Netz. Sein Kopf (Header) nennt unter anderem die IP-Version, Absender und Ziel, das Protokoll (zum Beispiel TCP, UDP oder ICMP) und den Zielport, also den Dienst beim Empfänger.</p>',
    send: 'Paket senden',
    labels: { ok: 'Zugestellt', drop: 'Verworfen', note: 'Vermerkt' },
    note: 'Reihenfolge und Regelwerk sind ein Lernmodell. Die Spezifikation legt die Anforderungen fest, nicht die interne Reihenfolge der Prüfungen.',
    foot: 'Das Regelwerk mit sechs Regeln und alle Adressen sind Beispiele zum Lernen und stammen nicht aus der Spezifikation. Kurze Zitate in Anführungszeichen sind Originalauszüge, alles andere ist zusammengefasst.',
    src: ['spec-bc'],
    actors: {
      cl: { t: 'Clients', s: 'NET_CONSUMER', x: -8, z: 0, k: 'client', dat: 'bei den Clients' },
      at: { t: 'Fremdes Gerät', s: 'im Kundennetz', x: -8, z: 5, k: 'device' },
      fwL: { t: 'Firewall LAN', s: 'Seite Kundennetz', x: -4.5, z: 0, k: 'wall', d: 4.4, lz: 1.6, dat: 'an der Firewall LAN' },
      bc: { t: 'Basis-Consumer', s: 'Rechenzentrum', x: -2, z: 0, k: 'core', dat: 'am Basis-Consumer' },
      fwR: { t: 'Firewall WAN', s: 'Seite TI', x: 0.5, z: 0, k: 'wall', d: 4.4, lz: 1.6, dat: 'an der Firewall WAN' },
      sz: { t: 'SZZP', s: 'Zugangspunkt zur TI', x: 4, z: 0, k: 'gate' },
      tz: { t: 'TI zentral', s: 'NET_TI_ZENTRAL', x: 9.4, z: -4.8, k: 'service' },
      of: { t: 'Offene Fachdienste', s: 'NET_TI_OFFENE_FD', x: 9.4, z: -1.6, k: 'service' },
      wb: { t: 'WANDA Basic', s: 'NET_WANDA_Basic', x: 9.4, z: 1.6, k: 'service' },
      ws: { t: 'WANDA Smart', s: 'NET_WANDA_Smart', x: 9.4, z: 4.8, k: 'service', dat: 'bei WANDA Smart' },
      lg: { t: 'Log-Speicher', s: 'Protokolle', x: -2, z: -5, k: 'store', dat: 'im Log-Speicher' }
    },
    zones: [
      { x: -8, z: 2.4, w: 4.4, d: 10.2, t: 'Kundennetz', c: 'ink3' },
      { x: -2, z: -1.2, w: 7.8, d: 11.4, t: 'Rechenzentrum', c: 'accent' },
      { x: 9.4, z: 0, w: 4.4, d: 13, t: 'TI-Seite', c: 'ink3' }
    ],
    links: [['cl', 'fwL'], ['at', 'fwL'], ['fwL', 'bc'], ['bc', 'fwR'], ['fwR', 'sz'], ['sz', 'tz'], ['sz', 'of'], ['sz', 'wb'], ['sz', 'ws'], ['bc', 'lg']],
    base: { ev: 'pkt', v: '4', op: '', s: 'cl', d: 'of', p: 'TCP', n: '443', bc: false },
    knobs: [
      { id: 'ev', g: 'Ereignis', t: 'Was passiert', afo: ['A_17424-01'], opts: [['pkt', 'Ein Paket kommt an'], ['cfg', 'Jemand ändert eine Firewall-Regel']] },
      { id: 'v', g: 'Paket', t: 'IP-Version', afo: ['A_17405-01'], off: noPkt, opts: [['4', 'IPv4'], ['6', 'IPv6']] },
      { id: 'op', g: 'Paket', t: 'Option im IP-Header', afo: ['A_17397-01'], off: noPkt, opts: [['', 'keine'], ['LSRR', 'LSRR, Typ 131 (Weg grob vorgeben)'], ['SSRR', 'SSRR, Typ 137 (Weg genau vorgeben)']] },
      { id: 's', g: 'Paket', t: 'Absender', afo: ['A_17415-01'], off: noPkt, opts: [['cl', 'Client im Kundennetz'], ['at', 'Fremdes Gerät im Kundennetz'], ['bc', 'Basis-Consumer selbst'], ['ext', 'Gegenstelle in der TI (WANDA Smart)']] },
      { id: 'd', g: 'Paket', t: 'Ziel', afo: ['A_17415-01'], off: s => noPkt(s) || s.bc, opts: s => (s.s === 'ext' ? [['bc', 'Basis-Consumer'], ['cl', 'Client im Kundennetz']] : s.s === 'bc' ? [['tz', 'TI zentral (NET_TI_ZENTRAL)']] : [['bc', 'Basis-Consumer'], ['tz', 'TI zentral (NET_TI_ZENTRAL)'], ['of', 'Offene Fachdienste'], ['wb', 'WANDA Basic'], ['ws', 'WANDA Smart']]) },
      { id: 'p', g: 'Paket', t: 'Protokoll', afo: ['A_17417-01', 'A_17406-01'], off: noPkt, opts: [['TCP', 'TCP (Protokoll 6)'], ['UDP', 'UDP (Protokoll 17)'], ['ICMP', 'ICMP (Protokoll 1)'], ['GRE', 'GRE (Protokoll 47, Tunnel)'], ['OSPF', 'OSPF (Protokoll 89, Routing)']] },
      { id: 'n', g: 'Paket', t: s => (s.p === 'ICMP' ? 'ICMP-Typ' : 'Zielport'), afo: ['A_17417-01'], off: s => noPkt(s) || !['TCP', 'UDP', 'ICMP'].includes(s.p), opts: s => (s.p === 'TCP' ? [['443', '443 (HTTPS)'], ['23', '23 (Telnet)'], ['3389', '3389 (Fernzugriff RDP)'], ['179', '179 (BGP, Routing)']] : s.p === 'UDP' ? [['53', '53 (DNS)'], ['123', '123 (NTP, Zeit)'], ['520', '520 (RIP, Routing)']] : s.p === 'ICMP' ? [['8', 'Typ 8 (Echo Request, ping)'], ['0', 'Typ 0 (Echo Reply)'], ['3', 'Typ 3 (Destination Unreachable)'], ['5', 'Typ 5 (Redirect)']] : [['', 'ohne Port']]) },
      { id: 'bc', g: 'Paket', t: 'An alle im Kundennetz (Broadcast)', type: 'switch', afo: ['A_17424-01'], off: s => noPkt(s) || s.s === 'bc' || s.s === 'ext' }
    ],
    presets: [
      { afo: 'A_17397-01', t: 'Normales Paket zu den offenen Fachdiensten', set: {} },
      { afo: 'A_17397-01', t: 'Paket mit LSRR-Option aus dem Kundennetz', set: { s: 'at', op: 'LSRR' } },
      { afo: 'A_17397-01', t: 'Paket mit SSRR-Option aus der TI', set: { s: 'ext', d: 'cl', op: 'SSRR' } },
      { afo: 'A_17405-01', t: 'IPv4-Paket zu den offenen Fachdiensten', set: {} },
      { afo: 'A_17405-01', t: 'IPv6-Paket aus dem Kundennetz', set: { v: '6' } },
      { afo: 'A_17405-01', t: 'IPv6-Paket aus der TI', set: { v: '6', s: 'ext', d: 'bc' } },
      { afo: 'A_17406-01', t: 'Paket über die feste Route zu WANDA Smart', set: { d: 'ws' } },
      { afo: 'A_17406-01', t: 'OSPF-Nachricht eines fremden Routers', set: { s: 'at', d: 'bc', p: 'OSPF' } },
      { afo: 'A_17406-01', t: 'BGP-Verbindung aus der TI (TCP 179)', set: { s: 'ext', d: 'bc', p: 'TCP', n: '179' } },
      { afo: 'A_17415-01', t: 'Basis-Consumer fragt DNS in TI zentral', set: { s: 'bc', d: 'tz', p: 'UDP', n: '53' } },
      { afo: 'A_17415-01', t: 'Client fragt TI zentral direkt', set: { d: 'tz', p: 'UDP', n: '53' } },
      { afo: 'A_17415-01', t: 'Client zu den offenen Fachdiensten', set: {} },
      { afo: 'A_17415-01', t: 'Client zu WANDA Basic', set: { d: 'wb' } },
      { afo: 'A_17417-01', t: 'TCP 443 zum Basis-Consumer', set: { d: 'bc' } },
      { afo: 'A_17417-01', t: 'Telnet (TCP 23) zum Basis-Consumer', set: { d: 'bc', n: '23' } },
      { afo: 'A_17417-01', t: 'ping (ICMP Typ 8) zum Basis-Consumer', set: { d: 'bc', p: 'ICMP', n: '8' } },
      { afo: 'A_17417-01', t: 'ICMP Redirect (Typ 5) von einem fremden Gerät', set: { s: 'at', d: 'bc', p: 'ICMP', n: '5' } },
      { afo: 'A_17417-01', t: 'GRE-Tunnel (Protokoll 47)', set: { s: 'at', p: 'GRE' } },
      { afo: 'A_17424-01', t: 'Fernzugriff von einem fremden Gerät (TCP 3389)', set: { s: 'at', d: 'bc', n: '3389' } },
      { afo: 'A_17424-01', t: 'Firewall-Regel ändern', set: { ev: 'cfg' } },
      { afo: 'A_17424-01', t: 'Broadcast im Kundennetz', set: { bc: true, p: 'UDP', n: '123' } }
    ],
    rules: [
      { afo: 'A_17405-01', t: 'IP-Version', at: bcWall, log: 'ipv6-drop', test: s => (noPkt(s) ? NA('Kein Paket.') : s.v === '6' ? { r: 'drop', m: 'IPv6-Paket: Der Basis-Consumer verwirft alle empfangenen IPv6-Pakete.' } : { r: 'ok', m: 'IPv4: wird weiter geprüft.' }) },
      { afo: 'A_17397-01', t: 'Source-Route-Option', at: bcWall, log: 'ip-options-drop', test: s => (noPkt(s) ? NA('Kein Paket.') : s.op ? { r: 'drop', m: `Option ${s.op} (Typ ${s.op === 'LSRR' ? 131 : 137}) gesetzt: Das Paket wird weder weitergeleitet noch beantwortet.` } : { r: 'ok', m: 'Keine Source-Route-Option im Header.' }) },
      { afo: 'A_17406-01', t: 'Kein dynamisches Routing', at: bcWall, log: 'no-dynamic-routing', test: s => { if (noPkt(s)) return NA('Kein Paket.'); const r = bcRouting(s); return r ? { r: 'drop', m: `${r}: Nachrichten dynamischer Routing-Protokolle werden nicht angenommen, die fest eingetragenen Routen bleiben.` } : { r: 'ok', m: 'Kein Routing-Protokoll.' }; } },
      { afo: 'A_17417-01', t: 'Nur ICMP, TCP und UDP', at: bcWall, log: 'proto-not-allowed', test: s => (noPkt(s) ? NA('Kein Paket.') : ['TCP', 'UDP', 'ICMP'].includes(s.p) ? { r: 'ok', m: `${PNAME[s.p]} ist zugelassen.` } : { r: 'drop', m: `${PNAME[s.p]} ist nicht zugelassen. Erlaubt sind nur ICMP, TCP und UDP.` }) },
      { afo: 'A_17415-01', t: 'NET_TI_ZENTRAL nur vom Basis-Consumer', at: 'fwR', log: 'no-forward-to-NET_TI_ZENTRAL', test: s => (noPkt(s) || s.bc || s.d !== 'tz' ? NA('Ziel ist nicht NET_TI_ZENTRAL.') : s.s === 'bc' ? { r: 'ok', m: 'Absender ist der Basis-Consumer selbst.' } : { r: 'drop', m: 'Ein Client darf NET_TI_ZENTRAL nicht direkt erreichen.' }) },
      { afo: 'A_17417-01', t: 'Regelwerk, sonst Default deny', at: bcWall, log: 'default-deny', test: s => {
        if (noPkt(s)) return NA('Kein Paket.');
        if (s.bc) return { r: 'drop', m: 'Broadcast an alle im Kundennetz: Keine Regel gibt ihn frei, er wird still verworfen.' };
        const r = bcMatch(s);
        if (r) return { r: 'ok', m: `Regel ${r.n} passt: ${r.w}.` };
        return { r: 'drop', m: s.p === 'ICMP' ? `ICMP Typ ${s.n} ist nicht freigegeben, nur Typ 8 und 0. Still verworfen, ohne ICMP Destination Unreachable.` : 'Keine Regel passt. Default deny: still verworfen, ohne ICMP Destination Unreachable.' };
      } },
      { afo: 'A_17424-01', post: true, t: 'Protokollierung', at: 'lg', test: (s, res) => (noPkt(s) ? { r: 'note', m: 'Regeländerung: Eintrag mit Zeitstempel, Aktion, Details und Auslöser.' } : res.drop ? (s.bc ? NA('Layer-3-Broadcast: Er darf ohne Eintrag verworfen werden.') : { r: 'ok', m: 'Das verworfene Paket steht im Protokoll.' }) : NA('Erlaubter Verkehr: Dafür verlangt die AFO keinen Eintrag.')) }
    ],
    path: bcPath,
    label: bcLabel,
    flow: (s, res) => {
      const p = bcPath(s), t = bcLabel(s);
      if (noPkt(s)) return [{ path: ['bc', 'lg'], kind: 'note', t: 'Regeländerung', st: 'Eintrag' }];
      if (res.drop) return s.bc ? [{ path: p, cut: res.at, kind: 'drop', t }] : [{ path: p, cut: res.at, kind: 'drop', t }, { path: [res.at, 'lg'], kind: 'note', t: 'Log-Eintrag', st: 'Eintrag' }];
      const legs = [{ path: p, kind: 'ok', t }];
      if (s.p === 'ICMP' && s.n === '8') legs.push({ path: p.slice().reverse(), kind: 'ok', t: 'ICMP Typ 0' });
      return legs;
    },
    outcome: (s, res) => {
      if (noPkt(s)) return { t: 'Regeländerung protokolliert', m: 'Die Firewall schreibt einen Eintrag mit Zeitstempel, Aktion, Details und Auslöser in den Log-Speicher.' };
      if (res.drop) return { m: `${res.drop.m} Der Absender bekommt keine Antwort.${s.bc ? ' Ein Broadcast darf ohne Protokolleintrag verworfen werden.' : ' Das Verwerfen steht im Protokoll.'}` };
      const nat = (s.s === 'cl' || s.s === 'at') && ['of', 'wb', 'ws'].includes(s.d);
      return {
        t: `Zugestellt ${AN[s.d] || ''}`.trim(),
        m: nat ? `Der Basis-Consumer leitet das Paket weiter (${s.d === 'wb' ? 'A_21998-01' : 'A_17411-01'}) und setzt die Absenderadresse per NAT, also Adressumsetzung, auf eine Adresse aus einem zentral zugeteilten Adresspool um (A_17400-02).` : s.p === 'ICMP' && s.n === '8' ? 'Der Echo Request kommt an, die Antwort (ICMP Typ 0) läuft zurück.' : 'Alle Prüfungen bestanden.'
      };
    },
    log: (s, res) => {
      if (noPkt(s)) return ['CONFIG user=admin2 action=rule-add details="ACCEPT tcp 443 NET_CONSUMER -> Basis-Consumer"'];
      if (!res.drop) return ['kein Eintrag nötig: erlaubter Verkehr'];
      if (s.bc) return ['kein Eintrag: Layer-3-Broadcast'];
      const a = bcAddr(s);
      return [`DROP src=${a.src} dst=${a.dst} proto=${s.p}${s.n ? (s.p === 'ICMP' ? ' type=' : ' dport=') + s.n : ''}${s.op ? ' ipopt=' + s.op : ''} rule=${res.drop.rule.log || 'default-deny'}`];
    },
    previewTitle: 'Kopfdaten des Pakets (Beispiel)',
    preview: s => {
      if (noPkt(s)) return 'Regeländerung an der Firewall\nAktion: Regel hinzufügen\nDetails: ACCEPT tcp 443 NET_CONSUMER -> Basis-Consumer\nAuslöser: admin2';
      const a = bcAddr(s), port = s.n ? (s.p === 'ICMP' ? ' · Typ ' : ' · Zielport ') + s.n : '';
      if (s.v === '6') return `Version 6 (EtherType 0x86DD)\nNext Header ${PNUM[s.p]} (${s.p})${port}\nQuelle ${a.src} -> Ziel ${a.dst}`;
      return `Version 4 · IHL ${s.op ? 8 : 5}${s.op ? ` · Option ${s.op === 'LSRR' ? 131 : 137} (${s.op})` : ''}\nProtocol ${PNUM[s.p]} (${s.p})${port}\nQuelle ${a.src} -> Ziel ${a.dst}`;
    },
    explain: {
      'A_17397-01': {
        memo: 'Den Weg bestimmt der Basis-Consumer, nie der Absender.',
        req: 'Der Anbieter muss sicherstellen, dass der Basis-Consumer IP-Pakete mit gesetzter Source Route Option weder selbst erzeugt noch weiterleitet. Wo das umgesetzt ist, zeigt er in seinen Sicherheitsnachweisen.',
        q: ['„dass keine IP-Pakete mit gesetzter Source Route Option gemäß [RFC791] erzeugt oder weitergeleitet werden.“'],
        qsrc: 'Originalauszug, gemSpec_Basis_Consumer V1.13.0',
        sim: 'Stell die Option im IP-Header auf LSRR oder SSRR. Die erste Firewall auf dem Weg erkennt die Option und verwirft das Paket, egal ob es aus dem Kundennetz oder aus der TI kommt. Es wird weder weitergeleitet noch beantwortet, und das Verwerfen steht im Protokoll.',
        why: 'Source Routing umgeht die Routing-Entscheidungen des Betreibers. Angreifer nutzen es, um Filter zu umgehen, gefälschte Absenderadressen glaubwürdig zu machen, weil die Antwort über den vorgegebenen Weg zurückkommt, oder um Netze auszukundschaften. In IPv6 wurde der vergleichbare Routing Header Typ 0 mit RFC 5095 deshalb abgeschafft.',
        basics: '<p>Normalerweise entscheiden die Router, welchen Weg ein Paket nimmt: Jeder Router schaut in seine Routing-Tabelle und reicht das Paket an die nächste Station weiter. RFC 791, die Norm für IPv4, erlaubt aber im Header-Feld Options, dass der Absender den Weg vorgibt:</p><ul><li><b>Loose Source and Record Route (LSRR, Typ 131):</b> Der Absender nennt Zwischenstationen, die das Paket passieren muss. Dazwischen wird frei geroutet.</li><li><b>Strict Source and Record Route (SSRR, Typ 137):</b> Der Absender legt jede einzelne Station fest.</li></ul><p>Ein Bild dazu: ein Brief mit dem Vermerk „bitte über Postamt X und Y“. Sonst entscheidet die Post selbst, jetzt entscheidet der Absender. Ob ein IPv4-Header Options enthält, zeigt das Feld IHL: Ohne Options ist es 5 (20 Byte), mit Options größer.</p>',
        proof: ['Kernel-Einstellung, unter Linux zum Beispiel <code>net.ipv4.conf.all.accept_source_route = 0</code> und dasselbe für <code>default</code>', 'Firewall-Regel, die Pakete mit den IP-Options LSRR und SSRR verwirft, im exportierten Regelwerk', 'Bei Netzgeräten die entsprechende Einstellung, etwa <code>no ip source-route</code>', 'Testnachweis: Ein gezielt erzeugtes LSRR-Paket wird nicht weitergeleitet und steht im Log als verworfen'],
        rel: []
      },
      'A_17405-01': {
        memo: 'Die Hardware kann IPv6, der Betrieb spricht nur IPv4.',
        req: 'IPv4 ist auf allen IP-Schnittstellen Pflicht. Die Hardware muss Dual-Stack-fähig sein, also IPv4 und IPv6 gleichzeitig können, damit später ein Wechsel auf IPv6 möglich ist. Bis dahin verwirft der Basis-Consumer alle empfangenen IPv6-Pakete.',
        q: ['„die IP-Version 4 (IPv4) für alle seine IP-Schnittstellen unterstützen.“', '„Die eingesetzte Hardware MUSS für den Einsatz von IPv4 und IPv6 im Dual-Stack-Mode geeignet sein.“', '„sämtliche empfangenen IP-Pakete der Version 6 (IPv6) verwerfen.“'],
        qsrc: 'Originalauszüge, gemSpec_Basis_Consumer V1.13.0',
        sim: 'Stell die IP-Version auf IPv6. Das Paket endet an der ersten Firewall, auf der Seite des Kundennetzes genauso wie auf der Seite der TI. Mit IPv4 läuft dasselbe Paket weiter.',
        why: 'Ein Protokoll, das nebenher läuft, aber nicht überwacht wird, ist ein Schlupfloch. Regeln für IPv4 gelten nicht automatisch für IPv6, und Tunnel wie 6to4 oder Teredo können IPv4-Filter umgehen. Ein einziges, sauber gefiltertes Protokoll verkleinert die Angriffsfläche. Die Dual-Stack-Hardware hält den späteren Wechsel offen.',
        basics: '<p>IPv4 nutzt 32 Bit lange Adressen wie <code>10.0.0.23</code>, IPv6 128 Bit lange wie <code>fd00::23</code>. Beide haben einen eigenen Header. Das erste Feld, Version, sagt, welches Protokoll vorliegt. Auf Ethernet unterscheidet schon der EtherType: <code>0x0800</code> steht für IPv4, <code>0x86DD</code> für IPv6.</p><p>Fallstrick: Viele Betriebssysteme schalten IPv6 von selbst ein. Über Router Advertisements (ICMPv6 Typ 134) bildet ein Server eigene IPv6-Adressen, ohne dass jemand das geplant hat. „Wir nutzen kein IPv6“ reicht deshalb nicht: IPv6 muss aktiv verworfen werden.</p>',
        proof: ['Schnittstellen-Konfiguration mit nur IPv4-Adressen, zum Beispiel Ausgabe von <code>ip -4 addr</code> und eine leere Ausgabe von <code>ip -6 addr</code>', 'IPv6 abgeschaltet oder mit Grundregel „verwerfen“ gefiltert, etwa <code>net.ipv6.conf.all.disable_ipv6 = 1</code>', 'Datenblatt der Hardware mit Dual-Stack-Fähigkeit', 'Test: Ein IPv6-ping oder ein Router Advertisement bleibt ohne Wirkung'],
        rel: []
      },
      'A_17406-01': {
        memo: 'Routen werden eingetragen, nicht gelernt.',
        req: 'Der Anbieter muss sicherstellen, dass keine dynamischen Routing-Protokolle eingesetzt werden. Der Basis-Consumer ist über einen SZZP an die zentrale TI angebunden, seine Routen sind fest eingetragen.',
        q: ['„Die Anbindung des Basis-Consumers an die zentrale TI erfolgt über einen Sicheren Zentralen Zugangspunkt (SZZP),“', '„dass nicht dynamische Routing-Protokolle eingesetzt werden.“'],
        qsrc: 'Originalauszüge, gemSpec_Basis_Consumer V1.13.0. Der erste Auszug steht direkt vor der AFO.',
        sim: 'Wähle OSPF als Protokoll, TCP 179 (BGP) oder UDP 520 (RIP). Die Firewall nimmt Nachrichten dynamischer Routing-Protokolle nicht an, die fest eingetragenen Routen bleiben unverändert. Ein normales Paket folgt weiter der festen Route über den SZZP.',
        why: 'Wer dynamisches Routing spricht, glaubt seinen Nachbarn. Ein manipulierter oder falsch eingestellter Router kann dann Routen einschleusen und Verkehr umleiten oder mitlesen. Fachleute nennen das Route Injection. Statische Routen sind vorhersagbar, prüfbar und lassen sich im Gutachten vollständig dokumentieren.',
        basics: '<p>Eine Routing-Tabelle sagt für jedes Zielnetz, an welche nächste Station ein Paket geht. Sie entsteht auf zwei Arten:</p><ul><li><b>Statisch:</b> Ein Administrator trägt die Routen fest ein, etwa „alles für NET_TI_ZENTRAL geht an den SZZP“.</li><li><b>Dynamisch:</b> Router tauschen laufend Informationen aus und berechnen Wege selbst. Typische Protokolle sind RIP (UDP-Port 520), OSPF (eigenes IP-Protokoll 89) und BGP (TCP-Port 179).</li></ul><pre>Ziel              Nächste Station  Herkunft\nNET_TI_ZENTRAL    SZZP             statisch\nNET_TI_OFFENE_FD  SZZP             statisch\nNET_WANDA_Basic   SZZP             statisch\nNET_WANDA_Smart   SZZP             statisch</pre><p>Beispieltabelle zum Lernen. Dynamisches Routing lohnt sich in großen, wechselnden Netzen. Der Basis-Consumer hat eine kleine, feste Umgebung: das Kundennetz auf der einen Seite, den SZZP und wenige TI-Segmente auf der anderen.</p>',
        proof: ['Routing-Tabelle mit ausschließlich statischen Einträgen, unter Linux etwa <code>ip route show</code> ohne Einträge mit <code>proto ospf</code> oder <code>proto bgp</code>', 'Nachweis, dass kein Routing-Dienst wie FRR, BIRD oder Quagga installiert oder aktiv ist', 'Firewall-Regeln, die RIP, OSPF und BGP nicht zulassen', 'Netzplan mit den festen Routen zum SZZP und zu den WANDA-Netzen'],
        rel: []
      },
      'A_17415-01': {
        memo: 'In die zentrale TI spricht nur der Basis-Consumer selbst.',
        req: 'IP-Pakete in Richtung NET_TI_ZENTRAL, dem Segment der zentralen Dienste der TI, dürfen nur vom Basis-Consumer selbst ausgehen, nicht von Clients aus dem Kundennetz. Die Umsetzung stellt der Anbieter in seinen Sicherheitsnachweisen dar.',
        q: ['IP-Pakete in Richtung NET_TI_ZENTRAL dürfen „ausschließlich vom Basis-Consumer ausgehen“.'],
        qsrc: 'Originalauszug, gemSpec_Basis_Consumer V1.13.0',
        sim: 'Schick ein Paket an TI zentral. Kommt es vom Basis-Consumer selbst, darf es durch. Kommt es von einem Client, endet es an der Firewall WAN. Pakete von Clients an die offenen Fachdienste oder an WANDA leitet der Basis-Consumer dagegen weiter und setzt dabei die Absenderadresse um.',
        why: 'Die zentralen Dienste sind das Rückgrat der TI. Wenn nur der Basis-Consumer dorthin spricht, gibt es genau einen kontrollierten Absender, der sich ausweist, protokolliert und filtert. Ein kompromittierter Client hat keinen direkten Weg zu zentralen Diensten.',
        basics: '<p>Die Spezifikation teilt die angebundenen Netze in Segmente:</p><table><thead><tr><th>Segment</th><th>Was gilt für Pakete von Clients</th></tr></thead><tbody><tr><td><code>NET_TI_ZENTRAL</code></td><td>nur der Basis-Consumer selbst darf dorthin senden</td></tr><tr><td><code>NET_TI_OFFENE_FD</code></td><td>wird weitergeleitet (A_17411-01)</td></tr><tr><td><code>NET_WANDA_Smart</code></td><td>wird weitergeleitet (A_17411-01)</td></tr><tr><td><code>NET_WANDA_Basic</code></td><td>wird weitergeleitet (A_21998-01)</td></tr><tr><td><code>NET_CONSUMER</code></td><td>Herkunft der Clients</td></tr></tbody></table><p>WANDA steht für weitere Anwendungen, die das Netz der TI mitnutzen. Der Basis-Consumer braucht zentrale Dienste selbst, etwa DNS oder die Prüfung von Zertifikaten. Clients nutzen diese Dienste über ihn, nicht direkt. Weitergeleitete Pakete von Clients setzt er per NAT, also Adressumsetzung, auf eine Adresse aus einem zentral zugeteilten Adresspool um (A_17400-02).</p>',
        proof: ['Regelwerk: Verkehr aus NET_CONSUMER mit Ziel NET_TI_ZENTRAL wird nicht weitergeleitet', 'Kommunikationsmatrix: welche Dienste des Basis-Consumers welche zentralen Dienste nutzen', 'Test: Ein Client versucht, NET_TI_ZENTRAL direkt zu erreichen, scheitert und steht im Log'],
        rel: ['A_17411-01', 'A_21998-01', 'A_17400-02']
      },
      'A_17417-01': {
        memo: 'Erlaubt ist nur, was ausdrücklich und begründet freigegeben ist.',
        req: 'Nicht genehmigter Verkehr ist zu blockieren. Zusammengefasst: Grundregel „alles verbieten“ (Default deny); nur die IP-Protokolle ICMP, eingeschränkt auf Typ 8 und 0, sowie UDP und TCP; nur die für den Betrieb unerlässlichen Ports; abgelehnte Pakete werden verworfen, ohne ICMP Destination Unreachable zu senden; dazu Maßnahmen, um unberechtigte Aktivitäten zu erkennen. Für die Seite des Kundennetzes und die Seite der TI dürfen zwei getrennte Regelsets genutzt werden.',
        sim: 'Probiere Protokolle und Ports aus. Erst prüft die Firewall, ob das Protokoll ICMP, TCP oder UDP ist. Dann sucht sie im Beispiel-Regelwerk von oben nach unten eine passende Regel. Passt keine, verwirft sie das Paket still: keine Fehlermeldung per ICMP, kein Reset.',
        why: 'Default deny dreht die Beweislast um: Nicht jeder gefährliche Dienst muss gesperrt werden, sondern jeder benötigte muss begründet freigegeben werden. Das verkleinert die Angriffsfläche und macht das Regelwerk prüfbar. Die enge Freigabe für ICMP erlaubt ping, sperrt aber Typen wie Redirect (5), mit denen sich Verkehr umleiten lässt.',
        basics: '<p>Eine Firewall arbeitet ihre Regelliste von oben nach unten ab. Jede Regel prüft Merkmale des Pakets: Absender, Ziel, Protokoll und Port. Die erste passende Regel entscheidet. Passt keine, gilt die Grundregel.</p><pre>Grundregel: verwerfen (DROP)\n1  ACCEPT tcp   Clients          -> Basis-Consumer      Port 443\n2  ACCEPT udp   Basis-Consumer   -> TI zentral          Port 53\n3  ACCEPT tcp   Clients          -> Offene Fachdienste  Port 443\n4  ACCEPT tcp   Clients          -> WANDA Smart         Port 443\n5  ACCEPT tcp   Clients          -> WANDA Basic         Port 443\n6  ACCEPT icmp  alle             -> alle                Typ 8 und 0</pre><p>Beispiel-Regelwerk zum Lernen, nicht aus der Spezifikation. Es gilt in diesem Prüfstand.</p><p>Die Protokollnummer steht im IP-Header: 1 ist ICMP, 6 ist TCP, 17 ist UDP. Alles andere, etwa 47 (GRE), 50 (ESP) oder 89 (OSPF), ist ausgeschlossen. Still verwerfen heißt: Ein Portscanner bekommt keine Antwort. Er sieht den Port als „filtered“ statt „closed“, erfährt weniger und verliert bei jeder Probe Zeit.</p>',
        proof: ['Vollständiger Export des Regelwerks mit Grundregel DROP, getrennt nach Seite Kundennetz und Seite TI', 'Portmatrix: jeder freigegebene Port mit Zweck und Begründung', 'Einstellung „drop“ statt „reject“', 'Beschreibung, wie unberechtigte Aktivitäten erkannt und behandelt werden, etwa Auswertung der Logs und Alarme', 'Portscan von außen, der nur die freigegebenen Ports zeigt'],
        rel: ['A_17424-01']
      },
      'A_17424-01': {
        memo: 'Jedes Verwerfen und jede Regeländerung hinterlässt eine Spur.',
        req: 'Zu protokollieren sind Konfigurationsänderungen an der Firewall, jeweils mit Zeitstempel, Aktion, Details und Auslöser, sowie die von der Firewall verworfenen IP-Pakete. Layer-3-Broadcasts dürfen ausgenommen werden. Die Umsetzung stellt der Anbieter in seinen Sicherheitsnachweisen dar.',
        sim: 'Jedes verworfene Paket erzeugt einen Eintrag im Prüfprotokoll und eine kleine Meldung an den Log-Speicher. Stellst du „Jemand ändert eine Firewall-Regel“ ein, entsteht ein Eintrag mit Zeitstempel, Aktion, Details und Auslöser. Ein Broadcast an alle im Kundennetz darf ohne Eintrag verworfen werden.',
        why: 'Ohne Protokoll ist ein Angriff nicht nachvollziehbar. Einträge über verworfene Pakete zeigen Scans früh. Einträge über Regeländerungen zeigen, ob jemand die Firewall unbemerkt aufgeweicht hat. Beides ist die Grundlage für das Erkennen nach A_17417-01 und für die Aufklärung nach einem Vorfall.',
        basics: '<p>Ein Log ist ein fortlaufendes Protokoll von Ereignissen. Für die Firewall zählen zwei Arten: Konfigurationsänderungen (wer hat wann welche Regel geändert) und verworfene Pakete (Absender, Ziel, Protokoll, Port und die Regel, die gegriffen hat).</p><pre>2026-12-14 09:12:04 DROP src=10.20.0.23 dst=10.30.0.1 proto=TCP dport=23 rule=default-deny\n2026-12-14 09:15:40 CONFIG user=admin2 action=rule-add details="ACCEPT tcp 443 NET_CONSUMER -> BC"</pre><p>Beispielzeilen, Format und Adressen sind ausgedacht. Broadcasts an alle Geräte eines Netzes entstehen ständig, etwa bei der automatischen Adressvergabe. Sie dürfen ausgenommen werden, damit das Log nicht im Rauschen untergeht. Logs sind nur so gut wie ihre Zeitstempel, darum hängen sie an einer genauen Uhr (A_17485).</p>',
        proof: ['Logging-Konfiguration: Log-Regel vor der Grundregel, Ziel der Log-Einträge', 'Beispieleinträge für ein verworfenes Paket und für eine Konfigurationsänderung mit allen Feldern', 'Zeitsynchronisation der Firewall', 'Schutz der Logs vor Veränderung, Aufbewahrung und Zuständigkeit für die Auswertung'],
        rel: ['A_17417-01', 'A_17485']
      }
    }
  });

  /* ===================== b) ZETA Guard: Anfragen am PEP HTTP-Proxy ===================== */
  const ZIP = { tok: '198.51.100.23', dsl: '198.51.100.87', thief: '203.0.113.77' };
  const zSrc = s => (s.ip === 'thief' ? 'fr' : 'cl');
  const zIp = s => (s.ip === 'same' ? ZIP.tok : ZIP[s.ip]);
  const ZAT = { ok: 'gültig', exp: 'abgelaufen', sig: 'Signatur verändert', aud: 'für einen anderen Dienst' };
  const ZPP = { ok: 'gültig', sig: 'nachträglich verändert', kid: 'kid unbekannt', iss: 'fremder Aussteller', old: 'iat im letzten Quartal', actor: 'actorId einer anderen Einrichtung' };
  const ZCODE = { 400: 'die Anfrage ist unvollständig, hier fehlt der Header PoPP', 401: 'fehlende oder ungültige Authentifizierung', 403: 'Zugriff auf die angeforderte Ressource durch den Proxy verweigert' };
  const zLabel = s => `GET /vsdservice${s.req && s.pp !== 'none' ? ' + PoPP' : ''}`;
  const z401 = (m, lb) => ({ r: 'drop', m, code: '401 Unauthorized', lb: !!lb });
  const z403 = (m, lb) => ({ r: 'drop', m, code: '403 Forbidden', lb: !!lb });
  const zReason = res => (res.drop ? res.drop.m.split(':')[0].split('.')[0] : '');

  TI.afosim({
    id: 'zeta-pep',
    title: 'ZETA Guard: Anfragen am PEP-Proxy',
    product: 'ZETA Guard',
    node: 'pep',
    afos: ['A_27802-02', 'A_28963', 'A_26477', 'A_26450', 'A_26452', 'A_28803', 'A_26661'],
    short: { 'A_27802-02': 'Access Token', 'A_28963': 'DPoP-Nachweis', 'A_26477': 'PoPP-Pflicht', 'A_26450': 'PoPP-Signatur', 'A_26452': 'PoPP-Claims', 'A_28803': 'Impossible Travel', 'A_26661': 'Statuscodes' },
    lead: 'Ein Primärsystem ruft einen Fachdienst der TI 2.0 auf. Vor dem Dienst steht der PEP HTTP-Proxy des ZETA Guards und prüft jede Anfrage. Du veränderst Access Token, DPoP-Nachweis, PoPP-Token und Absenderadresse und siehst, ob die Anfrage durchkommt oder mit welchem Statuscode sie endet.',
    kurz: '<p>ZETA steht für Zero Trust Access. Dienste der TI 2.0, etwa das Versichertenstammdatenmanagement VSDM 2.0, vertrauen keinem Netz mehr allein. Vor jedem Dienst steht ein eigener ZETA Guard. Sein Türsteher ist der PEP HTTP-Proxy. PEP heißt Policy Enforcement Point, also die Stelle, die die Regeln durchsetzt. Er prüft jede einzelne Anfrage, bevor sie den Fachdienst erreicht.</p><p>Das Primärsystem, also die Praxissoftware mit ihrem ZETA Client, bringt dafür Nachweise mit: ein Access Token, das der Autorisierungsserver des Guards nach der Anmeldung ausgestellt hat, einen DPoP-Nachweis, der zeigt, dass der Absender den Schlüssel zum Token besitzt, und dort, wo der Endpunkt es verlangt, ein PoPP-Token. Das belegt, dass die Gesundheitskarte der versicherten Person vor Ort gesteckt wurde. Alle drei sind JSON Web Tokens (JWT): signierte Datenpakete, die jeder lesen, aber niemand unbemerkt ändern kann.</p>',
    send: 'Anfrage senden',
    labels: { ok: 'Weitergeleitet', drop: 'Abgelehnt', note: 'Mit Notiz' },
    note: 'Die Reihenfolge der Prüfungen ist ein Lernmodell. Die Spezifikation legt fest, was der Guard prüft, nicht in welcher Reihenfolge.',
    foot: 'Adressen, Pfad, Host und Protokollzeilen sind Beispiele. Statuscodes ohne Kennzeichnung stammen aus der AFO-Fassung von A_26477 in gemSpec_ZETA V1.0.0 oder aus der Tabelle ZT_HTTP_Statuscodes der aktuellen Fassung; die Zuordnung mit dem Zeichen Lernbeispiel ist eine eigene Einordnung.',
    src: ['spec-zeta', 'spec-popp', 'eb-spec-vsdm-2-1-5-0', 'fl-zeta-api'],
    actors: {
      cl: { t: 'Primärsystem', s: 'mit ZETA Client', x: -8, z: 0, k: 'client', dat: 'beim Primärsystem' },
      fr: { t: 'Fremder Rechner', s: 'anderes Netz', x: -8, z: 5, k: 'device' },
      pep: { t: 'PEP HTTP-Proxy', s: 'ZETA Guard', x: -1.5, z: 0, k: 'core', dat: 'am PEP HTTP-Proxy' },
      pdp: { t: 'Autorisierungsserver', s: 'PDP, stellt Token aus', x: -1.5, z: -5.2, k: 'service', dat: 'am Autorisierungsserver' },
      popp: { t: 'PoPP-Dienst', s: 'signiert PoPP-Token', x: 5, z: -5.2, k: 'service' },
      rs: { t: 'Fachdienst', s: 'Resource Server, z. B. VSDM 2.0', x: 5.6, z: 0, k: 'service', dat: 'beim Fachdienst' }
    },
    zones: [
      { x: -8, z: 0, w: 4.6, d: 5.6, t: 'Einrichtung', c: 'ink3' },
      { x: -1.5, z: -2.5, w: 5.6, d: 11, t: 'ZETA Guard', c: 'accent' },
      { x: 5.3, z: -2.5, w: 5, d: 11, t: 'TI 2.0', c: 'ink3' }
    ],
    links: [['cl', 'pep'], ['fr', 'pep'], ['pep', 'rs'], ['pep', 'pdp'], ['popp', 'pep']],
    base: { at: 'ok', dp: 'ok', ip: 'same', req: true, pp: 'ok' },
    knobs: [
      { id: 'at', g: 'Nachweise des Clients', t: 'Access Token', afo: ['A_27802-02'], opts: [['ok', 'gültig'], ['exp', 'abgelaufen'], ['none', 'fehlt'], ['sig', 'Signatur passt nicht'], ['aud', 'für einen anderen Dienst ausgestellt']] },
      { id: 'dp', g: 'Nachweise des Clients', t: 'DPoP-Nachweis', afo: ['A_28963'], opts: [['ok', 'passt zu dieser Anfrage'], ['none', 'fehlt'], ['htm', 'für POST erstellt, die Anfrage ist GET'], ['htu', 'für eine andere Adresse erstellt'], ['key', 'mit einem fremden Schlüssel signiert']] },
      { id: 'ip', g: 'Nachweise des Clients', t: 'Absenderadresse', afo: ['A_28803'], opts: [['same', 'wie bei der Ausstellung des Tokens'], ['dsl', 'Praxis hat eine neue IP-Adresse'], ['thief', 'ein fremder Rechner nutzt das Token']] },
      { id: 'req', g: 'PoPP-Token', t: 'Endpunkt verlangt ein PoPP-Token', type: 'switch', afo: ['A_26477'] },
      { id: 'pp', g: 'PoPP-Token', t: 'PoPP-Token', afo: ['A_26477', 'A_26450', 'A_26452'], off: s => !s.req, opts: [['ok', 'gültig'], ['none', 'fehlt'], ['sig', 'nachträglich verändert'], ['kid', 'unbekannter Schlüssel (kid)'], ['iss', 'fremder Aussteller (iss)'], ['old', 'zu alt (iat im letzten Quartal)'], ['actor', 'andere Einrichtung (actorId)']] }
    ],
    presets: [
      { afo: 'A_27802-02', t: 'Gültige Anfrage mit allen Nachweisen', set: {} },
      { afo: 'A_27802-02', t: 'Access Token abgelaufen', set: { at: 'exp' } },
      { afo: 'A_27802-02', t: 'Access Token fehlt', set: { at: 'none' } },
      { afo: 'A_27802-02', t: 'Access Token mit veränderter Signatur', set: { at: 'sig' } },
      { afo: 'A_27802-02', t: 'Access Token für einen anderen Dienst', set: { at: 'aud' } },
      { afo: 'A_28963', t: 'DPoP-Nachweis passt zur Anfrage', set: {} },
      { afo: 'A_28963', t: 'DPoP-Nachweis fehlt', set: { dp: 'none' } },
      { afo: 'A_28963', t: 'Nachweis für POST, Anfrage ist GET', set: { dp: 'htm' } },
      { afo: 'A_28963', t: 'Nachweis für eine andere Adresse', set: { dp: 'htu' } },
      { afo: 'A_28963', t: 'Nachweis mit fremdem Schlüssel', set: { dp: 'key' } },
      { afo: 'A_26477', t: 'PoPP-Token vorhanden und gültig', set: {} },
      { afo: 'A_26477', t: 'PoPP-Token fehlt', set: { pp: 'none' } },
      { afo: 'A_26477', t: 'Endpunkt ohne PoPP-Pflicht, kein Token', set: { req: false, pp: 'none' } },
      { afo: 'A_26477', t: 'PoPP-Token einer anderen Einrichtung', set: { pp: 'actor' } },
      { afo: 'A_26450', t: 'PoPP-Token mit gültiger Signatur', set: {} },
      { afo: 'A_26450', t: 'PoPP-Token nachträglich verändert', set: { pp: 'sig' } },
      { afo: 'A_26450', t: 'PoPP-Token mit unbekanntem Schlüssel (kid)', set: { pp: 'kid' } },
      { afo: 'A_26452', t: 'PoPP-Token von einem fremden Aussteller', set: { pp: 'iss' } },
      { afo: 'A_26452', t: 'PoPP-Token aus dem letzten Quartal', set: { pp: 'old' } },
      { afo: 'A_26452', t: 'PoPP-Token für eine andere Einrichtung', set: { pp: 'actor' } },
      { afo: 'A_28803', t: 'Gleiche Adresse wie bei der Ausstellung', set: {} },
      { afo: 'A_28803', t: 'Praxis bekommt eine neue IP-Adresse', set: { ip: 'dsl' } },
      { afo: 'A_28803', t: 'Fremder Rechner nutzt das Token', set: { ip: 'thief' } },
      { afo: 'A_26661', t: 'Erfolg: Antwort 200 vom Fachdienst', set: {} },
      { afo: 'A_26661', t: 'Ohne Access Token: 401', set: { at: 'none' } },
      { afo: 'A_26661', t: 'Ohne PoPP-Header: 400', set: { pp: 'none' } },
      { afo: 'A_26661', t: 'PoPP-Token ungültig: 403', set: { pp: 'sig' } }
    ],
    rules: [
      { afo: 'A_27802-02', t: 'Access Token prüfen', at: 'pep', log: 'access_token', test: s => (
        s.at === 'none' ? z401('Kein Access Token im Header Authorization: Die Anfrage ist nicht authentisiert.')
          : s.at === 'exp' ? z401('Access Token abgelaufen: Seine Ablaufzeit (exp) liegt in der Vergangenheit.')
            : s.at === 'sig' ? z401('Signatur ungültig: Das Access Token passt nicht zum Schlüssel des Autorisierungsservers.')
              : s.at === 'aud' ? z401('Falsche Zielgruppe: Das Access Token wurde für einen anderen Dienst ausgestellt (aud).', true)
                : { r: 'ok', m: 'Signatur, Ablaufzeit und Zielgruppe passen.' }) },
      { afo: 'A_28963', t: 'DPoP-Nachweis prüfen', at: 'pep', log: 'dpop', test: s => (
        s.dp === 'none' ? z401('Kein DPoP-Nachweis: Das Token ist an einen Schlüssel gebunden, der Absender zeigt aber nicht, dass er ihn besitzt.', true)
          : s.dp === 'htm' ? z401('Methode passt nicht: Der Nachweis wurde für POST erstellt, die Anfrage ist ein GET (htm).', true)
            : s.dp === 'htu' ? z401('Adresse passt nicht: Der Nachweis nennt eine andere Adresse als die Anfrage (htu).', true)
              : s.dp === 'key' ? z401('Fremder Schlüssel: Der Nachweis ist nicht mit dem Schlüssel signiert, an den das Access Token gebunden ist.', true)
                : { r: 'ok', m: 'Frischer Nachweis, passend zu Methode, Adresse und Schlüssel des Tokens.' }) },
      { afo: 'A_28803', t: 'Absenderadresse wie im Token', at: 'pep', log: 'impossible_travel', test: s => (s.ip === 'same'
        ? { r: 'ok', m: `Absenderadresse ${ZIP.tok} wie im Token.` }
        : z403(`IP-Adresse weicht ab: Die Anfrage kommt von ${zIp(s)}, im Token steht ${ZIP.tok}. Der Guard sperrt Access Token und Refresh Token und bricht den Vorgang ab.`, true)) },
      { afo: 'A_26477', t: 'PoPP-Token vorhanden', at: 'pep', log: 'popp_missing', test: s => (!s.req ? NA('Dieser Endpunkt verlangt kein PoPP-Token.')
        : s.pp === 'none' ? { r: 'drop', m: 'PoPP-Token fehlt: Der Endpunkt verlangt ein PoPP-Token, der Header PoPP fehlt.', code: '400 Bad Request' }
          : { r: 'ok', m: 'Header PoPP ist vorhanden.' }) },
      { afo: 'A_26450', t: 'Signatur des PoPP-Tokens', at: 'pep', log: 'popp_signature', test: s => (!s.req || s.pp === 'none' ? NA('Kein PoPP-Token zu prüfen.')
        : s.pp === 'sig' ? z403('Signatur ungültig: Der Inhalt des PoPP-Tokens wurde nach dem Signieren verändert.')
          : s.pp === 'kid' ? z403('Unbekannter Schlüssel: Der Schlüssel, auf den kid verweist, steht nicht im JWK-Set des PoPP-Dienstes.')
            : { r: 'ok', m: 'Signatur gültig, Schlüssel aus dem JWK-Set des PoPP-Dienstes.' }) },
      { afo: ['A_26452', 'A_26477'], t: 'Claims des PoPP-Tokens', at: 'pep', log: 'popp_claims', test: s => (!s.req || ['none', 'sig', 'kid'].includes(s.pp) ? NA('Kein gültig signiertes PoPP-Token zu prüfen.')
        : s.pp === 'iss' ? z403('Fremder Aussteller: iss nennt nicht den PoPP-Dienst.')
          : s.pp === 'old' ? z403('Zu alt: Die Ausstellungszeit (iat) liegt außerhalb der Gültigkeit, die für diesen Endpunkt eingestellt ist. Für VSDM 2.0 gilt: nur Token aus dem laufenden Quartal.')
            : s.pp === 'actor' ? z403('Andere Einrichtung: actorId passt nicht zur Einrichtung im Access Token.')
              : { r: 'ok', m: 'iss, iat und actorId passen.' }) },
      { afo: 'A_26661', post: true, t: 'Antwort mit Statuscode', at: 'pep', test: (s, res) => {
        if (!res.drop) return { r: 'ok', m: 'Der Fachdienst antwortet, der Proxy reicht 200 OK zurück.' };
        const c = parseInt(res.code, 10);
        return { r: 'ok', m: `Antwort ${res.code}: ${ZCODE[c] || ''}.`, lb: !!res.drop.lb };
      } }
    ],
    path: s => [zSrc(s), 'pep', 'rs'],
    label: zLabel,
    flow: (s, res) => {
      const src = zSrc(s), t = zLabel(s);
      if (!res.drop) return [{ path: [src, 'pep', 'rs'], kind: 'ok', t }, { path: ['rs', 'pep', src], kind: 'ok', t: '200 OK', st: '200 OK' }];
      const legs = [{ path: [src, 'pep', 'rs'], cut: 'pep', kind: 'drop', t }];
      if (ARR(res.drop.rule.afo).includes('A_28803')) legs.push({ path: ['pep', 'pdp'], kind: 'note', t: 'Token sperren', st: 'gesperrt' });
      legs.push({ path: ['pep', src], kind: 'info', t: res.code, st: res.code.split(' ')[0] });
      return legs;
    },
    outcome: (s, res) => {
      if (!res.drop) return { t: 'Weitergeleitet an den Fachdienst', m: `Alle Prüfungen bestanden. Der PEP leitet die Anfrage weiter und reicht die Antwort 200 OK zurück. Geprüfte Angaben${s.req ? ', etwa aus dem PoPP-Token,' : ''} gibt er dem Fachdienst in zusätzlichen HTTP-Headern mit (A_25669-01).` };
      const tr = ARR(res.drop.rule.afo).includes('A_28803');
      return {
        t: tr ? 'Abgelehnt, Token gesperrt' : '',
        m: `${res.drop.m} Der Fachdienst sieht die Anfrage nie.${tr ? ' Der Client muss sich danach neu anmelden. Die Prüfung unterscheidet nicht, ob ein Dieb oder ein neuer Internetanschluss dahintersteckt.' : /^40[13]/.test(res.code) ? ' Bei 401 oder 403 erneuert der Client laut gemSpec_ZETA zuerst sein Token und meldet sich danach einmal vollständig neu an.' : ' Der Client muss die Anfrage mit PoPP-Token wiederholen.'}`
      };
    },
    log: (s, res) => {
      const ip = zIp(s);
      if (!res.drop) return [`200 GET /vsdservice src=${ip} upstream=fachdienst`];
      const L = [`${res.code.split(' ')[0]} GET /vsdservice src=${ip} check=${res.drop.rule.log} reason="${zReason(res)}"`];
      if (ARR(res.drop.rule.afo).includes('A_28803')) L.push(`TOKEN-SPERRE access_token+refresh_token token_ip=${ZIP.tok} src=${ip}`);
      return L;
    },
    previewTitle: 'HTTP-Anfrage (Beispiel)',
    preview: s => {
      const L = ['GET /vsdservice HTTP/1.1', 'Host: vsdm.example'];
      L.push(s.at === 'none' ? '(kein Header Authorization)' : `Authorization: DPoP <Access Token, ${ZAT[s.at]}>`);
      L.push(s.dp === 'none' ? '(kein Header DPoP)' : `DPoP: <Nachweis htm=${s.dp === 'htm' ? 'POST' : 'GET'} htu=https://vsdm.example/${s.dp === 'htu' ? 'anderer-pfad' : 'vsdservice'}${s.dp === 'key' ? ', fremder Schlüssel' : ''}>`);
      if (s.req) L.push(s.pp === 'none' ? '(kein Header PoPP)' : `PoPP: <PoPP-Token, ${ZPP[s.pp]}>`);
      L.push(`Absender ${zIp(s)} · im Token ${ZIP.tok}`);
      return L.join('\n');
    },
    explain: {
      'A_27802-02': {
        memo: 'Ohne gültiges Access Token kommt keine Anfrage am Proxy vorbei.',
        req: 'Der Wortlaut dieser AFO liegt hier nicht vor. Belegt sind ihr Titel „ZETA Guard, JWT Prüfung“ und aus dem Text der Spezifikation, was der PEP bei jeder Anfrage prüft: das Access Token, unter anderem seine Signatur, die Ablaufzeit, den Scope und die Zielgruppe (Audience). Die Entscheidung, ob ein Client ein Token bekommt, fällt vorher bei der Ausstellung durch den Autorisierungsserver und die Policy Engine.',
        qsrc: 'Zusammengefasst aus gemSpec_ZETA V1.3.2, Kapitel 3.3 und 4.8. Nicht der Wortlaut der AFO.',
        sim: 'Stell das Access Token auf abgelaufen, fehlt, Signatur passt nicht oder für einen anderen Dienst. Der PEP lehnt die Anfrage dann ab, bevor er irgendetwas anderes prüft, und antwortet mit 401 Unauthorized. Laut Tabelle ZT_HTTP_Statuscodes steht dieser Code beim HTTP-Proxy für fehlende oder ungültige Authentifizierung.',
        why: 'Das Access Token ist der Ausweis jeder Anfrage. Ein Guard, der es nur bei der Anmeldung prüft, ließe gestohlene, abgelaufene oder für andere Dienste gedachte Token durch. Kurze Laufzeiten begrenzen den Schaden, wenn ein Token in falsche Hände gerät, aber nur, wenn jede Anfrage die Ablaufzeit wirklich prüft.',
        basics: '<p>Ein JSON Web Token (JWT) besteht aus drei Teilen, getrennt durch Punkte: Kopf, Inhalt und Signatur. Kopf und Inhalt sind nur kodiert, nicht verschlüsselt. Jeder kann sie lesen. Die Signatur macht jede Änderung sichtbar.</p><ul><li><b>exp:</b> bis wann das Token gilt</li><li><b>aud:</b> für welchen Dienst es gilt (Audience, Zielgruppe)</li><li><b>iss:</b> wer es ausgestellt hat</li><li><b>scope:</b> was der Client damit darf</li></ul><p>Der PEP prüft die Signatur mit dem öffentlichen Schlüssel des eigenen Autorisierungsservers. Im Header steht das Token so: <code>Authorization: DPoP &lt;Access Token&gt;</code>. Das Wort DPoP statt Bearer zeigt, dass das Token an einen Schlüssel gebunden ist.</p>',
        proof: ['Testprotokoll: Anfragen ohne Token, mit abgelaufenem Token, mit veränderter Signatur und mit einem Token für einen anderen Dienst werden abgelehnt', 'Konfiguration des PEP: Prüfschlüssel des Autorisierungsservers, erwartete Zielgruppe, erlaubte Abweichung der Uhrzeit', 'Protokolleinträge abgelehnter Anfragen mit Grund'],
        beleg: 'Titel und Prüfverfahren aus TI.afos. Inhalt aus dem Spezifikationstext gemSpec_ZETA V1.3.2, Kapitel 3.3 und 4.8.',
        rel: ['A_26944', 'A_26281-01', 'A_25663']
      },
      'A_28963': {
        memo: 'Ein gestohlenes Token allein reicht nicht: Der Absender muss den passenden Schlüssel besitzen.',
        req: 'Der Wortlaut dieser AFO liegt hier nicht vor. Belegt sind ihr Titel „ZETA Guard, DPoP Prüfung“ und aus der Spezifikation, dass der PEP bei jeder Anfrage neben dem Access Token den DPoP-Nachweis prüft. Der Client muss DPoP nach RFC 9449 beherrschen (A_25767). RFC 9449 legt fest, was ein Nachweis enthält: unter anderem die HTTP-Methode (htm), die Adresse (htu), den Zeitpunkt (iat), eine einmalige Kennung (jti) und einen Hash des Access Tokens (ath).',
        qsrc: 'Zusammengefasst aus gemSpec_ZETA V1.3.2, Kapitel 3.3, und RFC 9449. Nicht der Wortlaut der AFO.',
        sim: 'Lass den Nachweis weg oder erzeuge ihn für eine andere Methode, eine andere Adresse oder mit einem fremden Schlüssel. Der PEP lehnt ab. Den Statuscode 401 zeigt der Prüfstand als Lernbeispiel: Die Tabelle nennt 401 für ungültige Authentifizierung, die Zuordnung zum DPoP-Fehler ist eine eigene Einordnung.',
        why: 'Ein normales Token funktioniert wie Bargeld: Wer es hat, kann es ausgeben. DPoP macht daraus eine Karte mit PIN. Das Token ist an den Schlüssel des Clients gebunden, und jeder Nachweis gilt nur für genau eine Anfrage. Wer ein Token mitschneidet, kann damit nichts anfangen, und wer einen Nachweis mitschneidet, kann ihn nicht für eine andere Adresse nutzen.',
        basics: '<p>DPoP heißt Demonstrating Proof of Possession, also „Besitz vorzeigen“. Der Client hat ein Schlüsselpaar. Beim Ausstellen bindet der Autorisierungsserver das Access Token an den öffentlichen Schlüssel. Für jede Anfrage erzeugt der Client einen frischen Nachweis, ein kleines JWT, und signiert ihn mit dem privaten Schlüssel.</p><pre>DPoP-Nachweis (Beispiel, gekürzt)\ntyp: dpop+jwt\nhtm: GET\nhtu: https://vsdm.example/vsdservice\niat: jetzt\njti: einmalige Kennung\nath: Hash des Access Tokens</pre><p>Der PEP prüft: Passt die Signatur zum Schlüssel, an den das Token gebunden ist? Stimmen Methode und Adresse mit der Anfrage überein? Ist der Nachweis frisch und noch nicht benutzt?</p>',
        proof: ['Testfälle nach RFC 9449: fehlender Nachweis, falsche Methode (htm), falsche Adresse (htu), fremder Schlüssel, wiederverwendeter Nachweis (jti)', 'Nachweis, dass der Hash des Access Tokens (ath) und die Bindung an den Schlüssel geprüft werden', 'Eingestelltes Zeitfenster für iat'],
        beleg: 'Titel und Prüfverfahren aus TI.afos. Inhalt aus gemSpec_ZETA V1.3.2, Kapitel 3.3, aus A_25767 und aus RFC 9449.',
        rel: ['A_25767', 'A_25663']
      },
      'A_26477': {
        memo: 'Wo der Endpunkt es verlangt, kommt ohne Nachweis des Patientenkontakts nichts durch.',
        req: 'Der PEP HTTP-Proxy muss je Endpunkt des Resource Servers so einstellbar sein, dass er ein PoPP-Token verlangt. Das Token steht im HTTP-Header PoPP. Fehlt es, lehnt der Proxy mit 400 Bad Request ab. Sonst prüft er die Signatur mit den Schlüsseln des PoPP-Dienstes, vergleicht actorId mit der Kennung der Einrichtung aus dem Access Token und prüft die Gültigkeitsdauer, die je Endpunkt einstellbar ist. Schlägt eine Prüfung fehl, antwortet er mit 403 Forbidden.',
        qsrc: 'Zusammengefasst aus dem Wortlaut in gemSpec_ZETA V1.0.0. Nummer und Titel sind in V1.3.2 gleich.',
        sim: 'Schalte die PoPP-Pflicht für den Endpunkt ein oder aus und verändere das Token. Fehlt der Header, endet die Anfrage mit 400. Ist das Token da, aber ungültig, endet sie mit 403. Ohne PoPP-Pflicht prüft der Proxy kein PoPP-Token.',
        why: 'Das PoPP-Token belegt, dass die versicherte Person mit ihrer Karte in der Einrichtung war. Erst dieser Nachweis erlaubt Zugriffe auf ihre Daten, etwa die Versichertenstammdaten. Wenn der Proxy ihn vor dem Fachdienst prüft, muss nicht jeder Fachdienst die Prüfung selbst bauen.',
        basics: '<p>PoPP heißt Proof of Patient Presence, Nachweis der Anwesenheit. Die Einrichtung liest die elektronische Gesundheitskarte mit einem Kartenterminal. Der PoPP-Dienst prüft die Karte und stellt ein signiertes Token aus. Darin stehen unter anderem die Krankenversichertennummer, die Kennung der Krankenkasse, die Telematik-ID der Einrichtung (actorId) und der Zeitpunkt der Ausstellung.</p><p>Für VSDM 2.0 gilt eine eigene Regel: Der Proxy nimmt nur PoPP-Token an, die im laufenden Quartal ausgestellt wurden, mit 5 Minuten Kulanz beim Quartalswechsel (A_27330).</p>',
        rel: ['A_27329', 'A_27330', 'A_26493-01', 'A_26450', 'A_26452']
      },
      'A_26450': {
        memo: 'Ein PoPP-Token zählt nur, wenn der PoPP-Dienst es unterschrieben hat.',
        sim: 'Verändere das Token nach dem Signieren oder lass es auf einen Schlüssel verweisen, den der PoPP-Dienst nicht veröffentlicht. Der Proxy findet keine gültige Signatur und lehnt mit 403 ab, so wie A_26477 es für ein ungültiges PoPP-Token festlegt.',
        why: 'Ohne Signaturprüfung könnte jedes Primärsystem sich selbst einen Patientenkontakt bescheinigen. Die Signatur macht den PoPP-Dienst zur einzigen Stelle, die solche Nachweise ausstellen kann.',
        basics: '<p>RFC 7515 beschreibt JSON Web Signature, die Signatur von JWTs. Der Kopf eines PoPP-Tokens nennt den Typ <code>vnd.telematik.popp+jwt</code>, das Verfahren <code>ES256</code> und mit <code>kid</code> die Kennung des Schlüssels. Der Prüfer sucht diesen Schlüssel im JWK-Set des PoPP-Dienstes, einer veröffentlichten Liste öffentlicher Schlüssel, und prüft damit die Signatur.</p><p>Auch das JWK-Set selbst ist signiert. Der Prüfer kontrolliert diese Signatur bei jedem Abruf (A_26534).</p>',
        rel: ['A_26534', 'A_26493-01']
      },
      'A_26452': {
        memo: 'Richtig unterschrieben heißt noch nicht passend: Aussteller, Zeit und Einrichtung müssen stimmen.',
        sim: 'Wähle einen fremden Aussteller, ein Token aus dem letzten Quartal oder eines für eine andere Einrichtung. Die Signatur ist in allen drei Fällen in Ordnung, trotzdem lehnt der Proxy ab. Den Code 403 legt A_26477 für ungültige PoPP-Token fest.',
        why: 'Eine gültige Signatur beweist nur, wer das Token ausgestellt hat. Erst die Claims sagen, ob es hierher gehört: Ein altes Token könnte eine längst beendete Behandlung belegen, ein Token einer anderen Praxis gehört nicht zu dieser Anfrage.',
        basics: '<p>Claims sind die Angaben im Inhalt eines JWT. Für die Prüfung zählen hier drei:</p><ul><li><b>iss:</b> der Aussteller, also der PoPP-Dienst</li><li><b>iat:</b> der Zeitpunkt der Ausstellung; wie alt ein Token sein darf, ist je Endpunkt einstellbar</li><li><b>actorId:</b> die Telematik-ID der Einrichtung; sie muss zur Einrichtung im Access Token passen</li></ul><p>Weitere Angaben aus dem Token, etwa die Krankenversichertennummer (patientId), gibt der Proxy dem Fachdienst in eigenen HTTP-Headern mit.</p>',
        rel: ['A_26477', 'A_27330']
      },
      'A_28803': {
        memo: 'Ein Token, das plötzlich aus einem anderen Netz kommt, wird gesperrt.',
        sim: 'Stell die Absenderadresse auf eine neue IP-Adresse der Praxis oder auf einen fremden Rechner. In beiden Fällen weicht die Adresse von der im Token ab. Der Guard sperrt Access Token und Refresh Token und bricht ab. Die AFO nennt keinen Statuscode, 403 ist hier ein Lernbeispiel.',
        why: 'In Stufe 1 schreibt der Guard die IP-Adresse des Clients schon bei der Ausgabe in das Access Token (A_28827). So fällt auf, wenn ein Token an einem anderen Ort auftaucht, zum Beispiel weil es samt Schlüssel kopiert wurde. Der Preis: Auch ein harmloser Wechsel der Adresse, etwa nach einer Zwangstrennung des Internetanschlusses, beendet die Sitzung.',
        basics: '<p>„Impossible Travel“ heißt unmögliche Reise: Wer eben noch in Hamburg angemeldet war, kann nicht eine Minute später aus Lissabon zugreifen. Der Guard vereinfacht das: Er vergleicht nur die Adresse im Token mit der Adresse der Anfrage.</p><p>Damit der Vergleich funktioniert, muss die echte Adresse des Clients beim Guard ankommen. Sitzt ein Load Balancer davor, gibt er sie im Header Forwarded weiter (A_28828). Die Adressen im Prüfstand stammen aus Bereichen, die für Dokumentation reserviert sind.</p>',
        rel: ['A_28827', 'A_28828', 'A_25662']
      },
      'A_26661': {
        memo: 'Jeder Fehler bekommt den Code, den die Tabelle vorsieht, damit der Client richtig reagiert.',
        q: ['„Der ZETA Guard MUSS die HTTP Statuscodes gemäß Tabelle "ZT_HTTP_Statuscodes" unterstützen.“', '„401 Unauthorized: Fehlende oder ungültige Authentifizierung.“', '„403 Forbidden: Zugriff auf die angeforderte Ressource durch den Proxy verweigert.“'],
        qsrc: 'Originalauszüge aus gemSpec_ZETA: der AFO-Text aus V1.0.0 (Nummer und Titel in V1.3.2 gleich), die beiden Tabellenzeilen zum HTTP-Proxy aus der aktuellen Fassung.',
        sim: 'Jeder Lauf endet mit einer Antwort. Erfolg heißt 200 vom Fachdienst. Fehlt die Authentifizierung oder ist sie ungültig, antwortet der Proxy mit 401. Fehlt der Header PoPP, mit 400. Ist das PoPP-Token ungültig, mit 403. Codes mit dem Zeichen Lernbeispiel ordnet der Prüfstand selbst zu.',
        why: 'Statuscodes sind die Sprache zwischen Guard und Client. Nur wenn sie eindeutig sind, weiß der Client, was zu tun ist: bei 401 oder 403 das Token erneuern und sich notfalls neu anmelden, bei 429 die Zeit aus dem Header Retry-After abwarten, bei 400 die Anfrage korrigieren.',
        basics: '<p>Die Tabelle ZT_HTTP_Statuscodes legt je Endpunkt fest, welche Codes vorkommen, also für Anmeldung, Client-Registrierung und HTTP-Proxy. Beim HTTP-Proxy unter anderem:</p><table><thead><tr><th>Code</th><th>Bedeutung</th></tr></thead><tbody><tr><td>200</td><td>Erfolg, Antwort des Fachdienstes</td></tr><tr><td>400</td><td>Anfrage fehlerhaft, etwa ohne Header PoPP (A_26477)</td></tr><tr><td>401</td><td>fehlende oder ungültige Authentifizierung</td></tr><tr><td>403</td><td>Zugriff durch den Proxy verweigert</td></tr></tbody></table><p>Allgemein kann der Guard mit 429 antworten, wenn zu viele Anfragen kommen. Die Wartezeit steht dann im Header Retry-After. Bekommt der Client über den PEP ein 401 oder 403, erneuert er laut gemSpec_ZETA zuerst sein Token und meldet sich danach einmal vollständig neu an. Das Gegenstück auf Seite des Clients ist A_27007.</p>',
        rel: ['A_27007']
      }
    }
  });

  /* ===================== c) ePA: Befugnis aus dem Behandlungskontext ===================== */
  const EDAYS = { praxis: 90, apo: 3 };
  const EART = { praxis: 'Arztpraxis', apo: 'Apotheke' };
  const eMin = s => +s.t;
  const eLate = s => s.trig !== 'vergessen' && eMin(s) > 20;
  const eDrop = m => ({ r: 'drop', m });
  const eOk = m => ({ r: 'ok', m });
  const eProof = s => (s.nw === 'pz' ? 'Prüfziffer' : 'PoPP-Token');
  const eWhen = s => (eMin(s) >= 60 ? `${eMin(s) / 60} Stunden` : eMin(s) === 1 ? '1 Minute' : `${eMin(s)} Minuten`);
  const eB = s => (s.smcb === 'other' ? 'B' : 'A');

  TI.afosim({
    id: 'epa-befugnis',
    title: 'ePA: Befugnis aus dem Behandlungskontext',
    product: 'Primärsystem (ePA)',
    node: 'bef',
    afos: ['A_24391', 'A_27631', 'A_24400', 'A_24528', 'A_24401-01'],
    short: { 'A_24391': '20 Minuten nach VSDM', 'A_27631': '20 Minuten nach PoPP', 'A_24400': 'Signatur mit SMC-B', 'A_24528': 'Ohne Nutzeraktion', 'A_24401-01': 'Eigene SMC-B' },
    lead: 'Eine Patientin kommt in die Praxis, ihre Gesundheitskarte wird eingelesen. Daraus entsteht ein Nachweis des Behandlungskontexts, den das Primärsystem als Befugnis in ihre ePA hochlädt. Du veränderst Nachweis, Signatur, SMC-B, Auslöser und Zeit und siehst, welche AFO des Primärsystems erfüllt ist und ob die Einrichtung die Akte öffnen kann.',
    kurz: '<p>Die elektronische Patientenakte (ePA) liegt in einem Aktensystem. Geprüft wird dort in einer vertrauenswürdigen Ausführungsumgebung, kurz VAU: einem abgeschotteten Bereich, in dem auch der Betreiber nicht auf die Daten im Klartext zugreifen kann. Eine Einrichtung darf eine Akte nur öffnen, wenn sie eine Befugnis hat, also eine befristete Zugriffsberechtigung.</p><p>Die Befugnis entsteht aus einem Nachweis des Behandlungskontexts. Das ist entweder die Prüfziffer aus dem Abgleich der Versichertenstammdaten (VSDM) beim Einlesen der Gesundheitskarte (eGK) oder ein PoPP-Token, ein vom PoPP-Dienst signierter Nachweis des Patientenkontakts. Das Primärsystem, also die Software der Praxis oder Apotheke, lädt den Nachweis hoch. Die Prüfziffer signiert es vorher mit der SMC-B, dem Ausweis der Einrichtung. Das geschieht über den Konnektor, den Zugangspunkt der Einrichtung zur TI.</p>',
    send: 'Ablauf starten',
    labels: { ok: 'Befugnis eingestellt', drop: 'Keine Befugnis', note: 'Befugnis eingestellt, mit Mangel' },
    words: { step: { ok: 'erfüllt', drop: 'verletzt', note: 'Mangel' }, res: { ok: 'Befugnis eingestellt', drop: 'keine Befugnis', note: 'eingestellt, mit Mangel' } },
    note: 'Die Schritte prüfen das Verhalten des Primärsystems. Wie das Aktensystem einen fehlerhaften Nachweis behandelt, regelt A_24573-07, deren Wortlaut hier nicht vorliegt. Solche Folgen sind deshalb als Lernbeispiel gekennzeichnet.',
    foot: 'Die fünf AFOs stammen aus dem Implementierungsleitfaden für Primärsysteme (gemILF_PS_ePA 4.0.0). Dort steht auch die Dauer der Befugnis: standardmäßig 90 Tage, für Apotheken, den öffentlichen Gesundheitsdienst und die Arbeitsmedizin 3 Tage. Einrichtungen, Zeiten und Protokollzeilen sind Beispiele.',
    src: ['eb-ilf-ps-epa-4-0-0', 'eb-spec-aktensystem-epafueralle-2-0-0'],
    actors: {
      egk: { t: 'eGK', s: 'im Kartenterminal', x: -9.4, z: 4.2, k: 'card' },
      ps: { t: 'Primärsystem', s: 'Einrichtung A', x: -6, z: 0, k: 'client', dat: 'im Primärsystem' },
      kon: { t: 'Konnektor', s: 'mit den SMC-B', x: -6, z: -5, k: 'gate', dat: 'am Konnektor' },
      vsdm: { t: 'VSDM-Fachdienst', s: 'Online-Abgleich', x: 1, z: -5, k: 'service' },
      popp: { t: 'PoPP-Dienst', s: 'stellt PoPP-Token aus', x: 1, z: 4.4, k: 'service' },
      aks: { t: 'ePA-Aktensystem', s: 'Befugnisprüfung in der VAU', x: 6.6, z: 0, k: 'core', dat: 'beim Aktensystem' }
    },
    zones: [
      { x: -7.4, z: -0.3, w: 6.6, d: 12.4, t: 'Einrichtung', c: 'ink3' },
      { x: 1, z: -0.3, w: 4.6, d: 12.4, t: 'Dienste der TI', c: 'ink3' },
      { x: 6.6, z: 0, w: 4.8, d: 6.4, t: 'Aktensystem', c: 'accent' }
    ],
    links: [['egk', 'ps'], ['ps', 'kon'], ['kon', 'vsdm'], ['ps', 'popp'], ['ps', 'aks']],
    base: { nw: 'pz', sig: 'ext', smcb: 'own', art: 'praxis', trig: 'auto', t: '1' },
    knobs: [
      { id: 'nw', g: 'Nachweis des Behandlungskontexts', t: 'Nachweis', afo: ['A_24391', 'A_27631'], opts: [['pz', 'Prüfziffer aus dem VSDM-Abgleich'], ['popp', 'PoPP-Token']] },
      { id: 'sig', g: 'Nachweis des Behandlungskontexts', t: 'Signatur der Prüfziffer', afo: ['A_24400'], off: s => s.nw !== 'pz', opts: [['ext', 'SMC-B über ExternalAuthenticate'], ['soft', 'Schlüssel des Primärsystems'], ['none', 'keine Signatur']] },
      { id: 'smcb', g: 'Einrichtung', t: 'SMC-B für Kanal, Anmeldung und Befugnis', afo: ['A_24401-01'], opts: [['own', 'eigene SMC-B von Einrichtung A'], ['other', 'SMC-B von Einrichtung B']] },
      { id: 'art', g: 'Einrichtung', t: 'Art der Einrichtung', opts: [['praxis', 'Arztpraxis'], ['apo', 'Apotheke']] },
      { id: 'trig', g: 'Ablauf im Primärsystem', t: 'Auslöser für das Hochladen', afo: ['A_24528'], opts: [['auto', 'automatisch nach dem Nachweis'], ['klick', 'erst nach einem Klick'], ['vergessen', 'Klick nötig, aber vergessen']] },
      { id: 't', g: 'Ablauf im Primärsystem', t: 'Zeit bis zum Hochladen', afo: ['A_24391', 'A_27631'], off: s => s.trig === 'vergessen', opts: [['1', '1 Minute'], ['15', '15 Minuten'], ['25', '25 Minuten'], ['120', '2 Stunden']] }
    ],
    presets: [
      { afo: 'A_24391', t: 'Prüfziffer direkt nach dem Einlesen hochgeladen', set: {} },
      { afo: 'A_24391', t: 'Prüfziffer nach 15 Minuten', set: { t: '15' } },
      { afo: 'A_24391', t: 'Prüfziffer erst nach 25 Minuten', set: { t: '25' } },
      { afo: 'A_24391', t: 'Gesammelt am Ende der Sprechstunde', set: { t: '120' } },
      { afo: 'A_27631', t: 'PoPP-Token direkt hochgeladen', set: { nw: 'popp' } },
      { afo: 'A_27631', t: 'PoPP-Token nach 15 Minuten', set: { nw: 'popp', t: '15' } },
      { afo: 'A_27631', t: 'PoPP-Token erst nach 25 Minuten', set: { nw: 'popp', t: '25' } },
      { afo: 'A_24400', t: 'Prüfziffer über ExternalAuthenticate signiert', set: {} },
      { afo: 'A_24400', t: 'Prüfziffer ohne Signatur', set: { sig: 'none' } },
      { afo: 'A_24400', t: 'Prüfziffer mit einem Schlüssel des Primärsystems', set: { sig: 'soft' } },
      { afo: 'A_24528', t: 'Befugnis automatisch eingestellt', set: {} },
      { afo: 'A_24528', t: 'Befugnis erst nach einem Klick', set: { trig: 'klick', t: '15' } },
      { afo: 'A_24528', t: 'Klick vergessen', set: { trig: 'vergessen' } },
      { afo: 'A_24401-01', t: 'Einrichtung A nutzt ihre eigene SMC-B', set: {} },
      { afo: 'A_24401-01', t: 'System nimmt die SMC-B von Einrichtung B', set: { smcb: 'other' } },
      { afo: 'A_24401-01', t: 'PoPP-Weg mit der SMC-B von Einrichtung B', set: { nw: 'popp', smcb: 'other' } }
    ],
    rules: [
      { afo: 'A_24400', t: 'Prüfziffer mit der SMC-B signiert', at: 'aks', test: s => (s.nw !== 'pz' ? NA('Ein PoPP-Token trägt schon die Signatur des PoPP-Dienstes.')
        : s.sig === 'ext' ? eOk(`Als JWS signiert, mit der SMC-B von Einrichtung ${eB(s)} über die Konnektor-Operation ExternalAuthenticate.`)
          : s.sig === 'none' ? eDrop('Ohne Signatur: Die Prüfziffer geht hinaus, ohne dass eine Einrichtung für sie einsteht.')
            : eDrop('Falscher Schlüssel: Das Primärsystem signiert mit einem eigenen Schlüssel statt mit der SMC-B.')) },
      { afo: 'A_24401-01', t: 'Eigene SMC-B der Einrichtung', at: 'aks', test: s => (s.smcb === 'other'
        ? eDrop('Fremde SMC-B: Kanal, Anmeldung und Befugnis laufen über die SMC-B von Einrichtung B, obwohl Einrichtung A behandelt.')
        : eOk('Kanal, Anmeldung und Befugnis laufen über die SMC-B von Einrichtung A.')) },
      { afo: 'A_24528', t: 'Ohne Nutzeraktion eingestellt', at: s => (s.trig === 'vergessen' ? 'ps' : 'aks'), test: s => (s.trig === 'auto'
        ? eOk('Das Primärsystem stellt die Befugnis selbst ein, sobald der Nachweis vorliegt.')
        : s.trig === 'klick' ? { r: 'note', m: 'Mangel: Die Befugnis entsteht erst nach einem Klick. Verlangt ist, dass niemand dafür eigens etwas tun muss.' }
          : eDrop('Niemand hat geklickt: Die Befugnis wird nie eingestellt.')) },
      { afo: 'A_24391', t: 'Prüfziffer innerhalb von 20 Minuten hochgeladen', at: 'aks', test: s => (s.nw !== 'pz' ? NA('Kein VSDM-Nachweis in diesem Ablauf.')
        : eLate(s) ? eDrop(`Zu spät: hochgeladen nach ${eWhen(s)}, erlaubt sind höchstens 20 Minuten.`) : eOk(`Hochgeladen nach ${eWhen(s)}, innerhalb von 20 Minuten.`)) },
      { afo: 'A_27631', t: 'PoPP-Token innerhalb von 20 Minuten hochgeladen', at: 'aks', test: s => (s.nw !== 'popp' ? NA('Kein PoPP-Token in diesem Ablauf.')
        : eLate(s) ? eDrop(`Zu spät: hochgeladen nach ${eWhen(s)}, erlaubt sind höchstens 20 Minuten.`) : eOk(`Hochgeladen nach ${eWhen(s)}, innerhalb von 20 Minuten.`)) },
      { afo: 'A_24574', post: true, t: 'Befugnis im Aktensystem', at: 'aks', test: (s, res) => (res.drop ? NA('Keine Befugnis angelegt.')
        : eOk(`Das Befugnisverifikations-Modul prüft den Nachweis abgeschottet, in einem VAU-HSM oder einer eigenen VAU, und legt die Befugnis an. Für eine ${EART[s.art]} gilt sie standardmäßig ${EDAYS[s.art]} Tage.`)) }
    ],
    path: s => (s.nw === 'pz' ? ['ps', 'kon', 'vsdm'] : ['egk', 'ps', 'popp']),
    label: s => (s.nw === 'pz' ? 'VSDM-Abgleich' : 'PoPP-Token holen'),
    flow: (s, res) => {
      const legs = [];
      if (s.nw === 'pz') {
        legs.push({ path: ['egk', 'ps'], kind: 'info', t: 'eGK eingelesen', st: 'gelesen' });
        legs.push({ path: ['ps', 'kon', 'vsdm'], kind: 'info', t: 'VSDM-Abgleich' });
        legs.push({ path: ['vsdm', 'kon', 'ps'], kind: 'info', t: 'Prüfungsnachweis', st: 'Prüfziffer' });
        if (s.sig === 'ext') { legs.push({ path: ['ps', 'kon'], kind: 'info', t: 'ExternalAuthenticate', st: `SMC-B von ${eB(s)}` }); legs.push({ path: ['kon', 'ps'], kind: 'info', t: 'JWS', st: 'signiert' }); }
      } else {
        legs.push({ path: ['egk', 'ps', 'popp'], kind: 'info', t: 'Karte prüfen' });
        legs.push({ path: ['popp', 'ps'], kind: 'info', t: 'PoPP-Token', st: 'PoPP-Token' });
      }
      if (res.drop && res.at === 'ps') { const L = legs[legs.length - 1]; L.kind = 'drop'; L.st = 'nicht hochgeladen'; return legs; }
      legs.push({ path: ['ps', 'aks'], kind: res.r, t: `${eProof(s)} nach ${eWhen(s)}`, st: res.r === 'ok' ? `${EDAYS[s.art]} Tage` : res.r === 'note' ? 'mit Mangel' : 'keine Befugnis' });
      return legs;
    },
    outcome: (s, res) => {
      const days = EDAYS[s.art];
      if (res.r === 'ok') return { t: 'Befugnis für Einrichtung A eingestellt', m: `Das Aktensystem legt eine Befugnis für Einrichtung A an. Für eine ${EART[s.art]} gilt sie standardmäßig ${days} Tage. In dieser Zeit kann das Primärsystem Dokumente der Akte abrufen und neue einstellen.` };
      if (res.r === 'note') return { t: 'Befugnis eingestellt, mit Mangel', m: `Die Befugnis gilt standardmäßig ${days} Tage. Sie ist aber nur da, weil jemand geklickt hat. A_24528 verlangt, dass das Primärsystem sie ohne Nutzeraktion einstellt. Im Gutachten ist das ein Mangel, auch wenn der Ablauf diesmal funktioniert hat.` };
      if (res.at === 'ps') return { t: 'Keine Befugnis', m: 'Niemand hat geklickt, also wurde die Befugnis nie eingestellt. Ohne Befugnis kann Einrichtung A die Akte nicht öffnen.' };
      const other = ARR(res.drop.rule.afo).includes('A_24401-01');
      return {
        t: other ? 'Befugnis bei der falschen Einrichtung' : 'Keine Befugnis für Einrichtung A',
        m: `${res.drop.m} ${other ? 'Die Befugnis entstünde für Einrichtung B, die gar nicht behandelt. Einrichtung A bekäme keinen Zugriff.' : 'Im Prüfstand lehnt das Aktensystem den Nachweis ab.'} Wie das Befugnisverifikations-Modul solche Fälle genau behandelt, regelt A_24573-07. Ihr Wortlaut liegt hier nicht vor.`,
        lb: true
      };
    },
    log: (s, res) => {
      const L = [`Nachweis: ${s.nw === 'pz' ? 'Prüfziffer aus VSDM-Abgleich' : 'PoPP-Token vom PoPP-Dienst'}`];
      if (s.nw === 'pz') L.push(`Signatur: ${s.sig === 'ext' ? `ExternalAuthenticate mit SMC-B ${eB(s)}` : s.sig === 'soft' ? 'Schlüssel des Primärsystems' : 'keine'}`);
      L.push(s.trig === 'vergessen' ? 'Hochladen: ausgeblieben, Klick fehlt' : `Hochladen: nach ${eWhen(s)}, ${s.trig === 'auto' ? 'automatisch' : 'nach Klick'}, Kanal mit SMC-B ${eB(s)}`);
      L.push(`Aktensystem: ${res.r === 'drop' ? (res.at === 'ps' ? 'keine Anfrage' : 'abgelehnt (Lernbeispiel)') : `Befugnis angelegt, ${EDAYS[s.art]} Tage`}`);
      return L;
    },
    previewTitle: 'Nachweis und Hochladen (Beispiel)',
    preview: s => [
      `Nachweis:  ${s.nw === 'pz' ? 'Prüfziffer aus dem VSDM-Abgleich' : 'PoPP-Token, signiert vom PoPP-Dienst'}`,
      s.nw === 'pz' ? `Signatur:  ${s.sig === 'ext' ? `JWS über ExternalAuthenticate, SMC-B von ${eB(s)}` : s.sig === 'soft' ? 'Schlüssel des Primärsystems' : 'keine'}` : 'Signatur:  im Token enthalten',
      `Kanal:     VAU-Kanal, angemeldet mit SMC-B von Einrichtung ${eB(s)}`,
      `Auslöser:  ${s.trig === 'auto' ? 'automatisch' : s.trig === 'klick' ? 'Klick auf „Befugnis einstellen“' : 'Klick nötig, bleibt aus'}`,
      s.trig === 'vergessen' ? 'Hochladen: findet nicht statt' : `Hochladen: ${eWhen(s)} nach dem Nachweis`
    ].join('\n'),
    explain: {
      'A_24391': {
        memo: 'Die Prüfziffer gehört zum Besuch, nicht in einen Stapel für später.',
        sim: 'Stell die Zeit bis zum Hochladen auf 25 Minuten oder auf das Ende der Sprechstunde. Das Primärsystem hält die Frist dann nicht ein. Mit 1 oder 15 Minuten ist die AFO erfüllt. Was das Aktensystem mit einem späten Nachweis macht, zeigt der Prüfstand nur als Lernbeispiel.',
        why: 'Die Befugnis soll aus einem echten Behandlungskontakt entstehen. Wer Nachweise sammelt und später hochlädt, löst sie vom Besuch. Die kurze Frist hält Nachweis und Befugnis zeitlich zusammen.',
        basics: '<p>Beim Einlesen der Gesundheitskarte gleicht der Konnektor die Versichertenstammdaten online ab. Er liefert einen Prüfungsnachweis, und darin steckt die Prüfziffer. Sie ist mit einem geheimen Schlüssel des VSDM gebildet, einem HMAC-Schlüssel. Ein HMAC ist eine Prüfsumme, die nur nachrechnen kann, wer den Schlüssel hat. Der E-Rezept-Fachdienst etwa bekommt solche Schlüssel dafür in seine VAU (A_23492).</p><p>Das Primärsystem signiert die Prüfziffer mit der SMC-B (A_24400) und lädt sie über den verschlüsselten Kanal in die VAU des Aktensystems hoch. Vom Prüfungsnachweis bis zum Hochladen dürfen höchstens 20 Minuten vergehen.</p>',
        proof: ['Ablaufbeschreibung im Primärsystem: Hochladen direkt nach dem VSDM-Abgleich', 'Testprotokoll mit Zeitstempeln von Abgleich und Hochladen', 'Verhalten bei Störungen, etwa wenn das Aktensystem gerade nicht erreichbar ist'],
        rel: ['A_24400', 'A_24528', 'A_27631', 'A_24574', 'A_23492']
      },
      'A_27631': {
        memo: 'Für das PoPP-Token gilt dieselbe Frist wie für die Prüfziffer.',
        sim: 'Wähle als Nachweis das PoPP-Token und verändere die Zeit bis zum Hochladen. Bis 20 Minuten ist die AFO erfüllt, danach nicht. Eine eigene Signatur braucht das Token nicht, es kommt schon signiert vom PoPP-Dienst.',
        why: 'Das PoPP-Token ist der neuere Nachweis des Patientenkontakts. Die Frist von 20 Minuten gilt für beide Nachweise, damit auch hier Nachweis und Befugnis zum selben Besuch gehören.',
        basics: '<p>PoPP steht für Proof of Patient Presence, Nachweis des Patientenkontakts. Der PoPP-Dienst schickt über das Primärsystem Kartenkommandos an die eGK, prüft die Echtheit der Karte und ihr Zertifikat und stellt ein signiertes Token aus. Darin stehen unter anderem die Krankenversichertennummer (KVNR), die Telematik-ID der Einrichtung und der Zeitpunkt der Prüfung.</p><p>Das Token kommt auch an anderen Stellen vor. Bei VSDM 2.0 schickt das Primärsystem es mit jeder Anfrage mit, und Apotheken können damit E-Rezepte abrufen (A_22435-02).</p>',
        proof: ['Ablaufbeschreibung: Hochladen des PoPP-Tokens direkt nach dem Abruf', 'Testprotokoll mit Zeitstempeln von Abruf und Hochladen'],
        rel: ['A_24391', 'A_24528', 'A_26433', 'A_22435-02']
      },
      'A_24400': {
        memo: 'Mit der Signatur steht die Einrichtung für die Prüfziffer ein.',
        sim: 'Stell die Signatur auf „keine“ oder auf einen Schlüssel des Primärsystems. Die AFO verlangt die SMC-B und die Operation ExternalAuthenticate des Konnektors. Bei der richtigen Einstellung siehst du im Ablauf den Weg zum Konnektor und zurück, bevor die Prüfziffer hinausgeht.',
        why: 'Die Prüfziffer allein sagt, dass eine Karte eingelesen wurde, aber nicht, von wem. Erst die Signatur mit der SMC-B bindet sie an die Einrichtung. Ein Schlüssel, der nur im Primärsystem liegt, ist keine Identität in der TI und ließe sich kopieren.',
        basics: '<p>Die SMC-B ist eine Chipkarte, der Ausweis einer Einrichtung in der TI. Ihr privater Schlüssel verlässt die Karte nicht. Das Primärsystem schickt die Daten deshalb an den Konnektor, und der lässt sie mit der Operation ExternalAuthenticate von der SMC-B signieren.</p><p>Heraus kommt ein JWS, eine JSON Web Signature: Daten und Signatur in einem festen Format. Wer das Zertifikat der SMC-B kennt, kann prüfen, dass genau diese Einrichtung signiert hat und dass nichts verändert wurde.</p>',
        proof: ['Code-Ausschnitt oder Ablaufbeschreibung: Aufruf von ExternalAuthenticate für die Prüfziffer', 'Mitschnitt eines signierten Nachweises mit dem Zertifikat der SMC-B', 'Testfall: Ohne gesteckte SMC-B entsteht kein Nachweis'],
        rel: ['A_24391', 'A_24401-01']
      },
      'A_24528': {
        memo: 'Die Befugnis entsteht nebenbei, niemand muss daran denken.',
        sim: 'Stell den Auslöser auf „erst nach Klick“. Die Befugnis entsteht dann zwar, aber die AFO ist verletzt: ein Mangel. Bei „Klick vergessen“ entsteht gar keine Befugnis, und die Einrichtung kann die Akte nicht öffnen.',
        why: 'Im Alltag wird ein zusätzlicher Klick vergessen, besonders wenn viel los ist. Dann fehlt die Befugnis genau dann, wenn jemand in die Akte schauen will. Automatisch heißt verlässlich: Jeder Kontakt mit Nachweis führt zu einer Befugnis.',
        basics: '<p>Bei der ePA für alle legt die Krankenkasse die Akte an, solange die versicherte Person nicht widerspricht. Auch die Befugnis für die behandelnde Einrichtung entsteht ohne eigenes Zutun: aus dem Nachweis des Behandlungskontexts, den das Primärsystem von sich aus hochlädt.</p><p>Daneben können Versicherte in ihrer ePA-App selbst Befugnisse erteilen. Auch diese prüft das Befugnisverifikations-Modul des Aktensystems (A_24691).</p>',
        proof: ['Ablaufbeschreibung: Hochladen ohne Dialog und ohne Bestätigung', 'Testprotokoll: Nach dem Einlesen der Karte entsteht die Befugnis ohne Eingabe'],
        rel: ['A_24391', 'A_27631', 'A_24691']
      },
      'A_24401-01': {
        memo: 'Jede Einrichtung handelt nur mit ihrem eigenen Ausweis.',
        sim: 'Stell die SMC-B auf Einrichtung B. Das kann passieren, wenn mehrere Einrichtungen ein gemeinsames System nutzen. Die AFO ist dann verletzt: Kanal, Anmeldung und Befugnis müssen über die SMC-B derselben Telematik-ID laufen, die gerade behandelt.',
        why: 'Die Befugnis gehört zur Einrichtung, deren SMC-B sie einstellt. Nimmt das System die falsche Karte, bekommt eine Einrichtung Zugriff, die gar nicht behandelt, und die behandelnde steht ohne Befugnis da. Das ist ein Datenschutzproblem und für Versicherte nicht nachvollziehbar.',
        basics: '<p>Die Telematik-ID ist die eindeutige Kennung einer Einrichtung in der TI. Sie steht im Zertifikat der SMC-B. Mandantenfähig heißt ein System, wenn es mehrere Einrichtungen getrennt verwaltet, jede mit eigener Telematik-ID und eigener SMC-B.</p><p>Die AFO nennt drei Stellen, an denen die richtige SMC-B zählt: beim Aufbau des verschlüsselten Kanals in die VAU, beim Einstellen der Befugnis und bei der Anmeldung am Aktensystem.</p>',
        proof: ['Konfiguration der Mandanten mit Zuordnung von Telematik-ID und SMC-B', 'Testprotokoll mit zwei Mandanten: Jede Befugnis trägt die Telematik-ID der behandelnden Einrichtung', 'Code-Review der Auswahl der SMC-B für Kanal, Befugnis und Anmeldung'],
        rel: ['A_24400']
      }
    }
  });

  /* ===================== d) TI-Gateway: Praxis verbindet sich mit ihrer HSK-Instanz ===================== */
  const TIF = {
    soap: { t: 'SOAP-Aufruf', n: 'SOAP' }, ldap: { t: 'LDAP-Anfrage', n: 'LDAP' },
    cetp: { t: 'CETP-Kanal', n: 'CETP' }, sicct: { t: 'SICCT-Kanal', n: 'SICCT' }, fd: { t: 'Anfrage', n: 'offene Fachdienste' }
  };
  const TIP = { pc: '203.0.113.24', dl: '198.51.100.61' };
  const TENC = { aes: 'AES', chacha: 'ChaCha20-Poly1305', null: 'ohne Verschlüsselung', old: 'Verfahren nicht in der Liste' };
  const tSrc = s => (s.von === 'dl' ? 'dl' : 'pc');
  const tWho = s => (s.von === 'dl' ? 'IT-Dienstleister' : 'Praxis A');
  const tHas = (res, afo) => !!(res.drop && ARR(res.drop.rule.afo).includes(afo));
  const tVpnDrop = res => ['A_23375', 'A_23380', 'A_23376'].some(a => tHas(res, a));
  const tStop = m => ({ r: 'drop', m });
  const tOk = m => ({ r: 'ok', m });
  const tNote = m => ({ r: 'note', m });

  TI.afosim({
    id: 'tig-hsk',
    title: 'TI-Gateway: Praxis verbindet sich mit ihrer HSK-Instanz',
    product: 'TI-Gateway und Highspeed-Konnektor',
    node: 'tig',
    afos: ['A_23243', 'A_23353-01', 'A_23375', 'A_23376', 'A_23380', 'A_23392', 'A_23394-02', 'A_22338-01'],
    short: { 'A_23243': 'SMC-B vor offenen Diensten', 'A_23353-01': 'Instanz und VPN-Profil', 'A_23375': 'VPN-Anmeldung', 'A_23376': 'Schutz im Tunnel', 'A_23380': 'Gesperrte Clients', 'A_23392': 'Angriff, Sperre zuletzt', 'A_23394-02': 'Schnittstellen nur fürs Praxisnetz', 'A_22338-01': 'TSL in 24 Stunden' },
    lead: 'Eine Praxis nutzt statt eines eigenen Konnektors das TI-Gateway eines Anbieters. Du stellst ein, wer sich verbindet, wie der VPN-Tunnel aufgebaut ist, ob etwas gesperrt ist und ob gerade ein Angriff läuft. Der Prüfstand zeigt, welche AFO des Zugangsmoduls oder des Highspeed-Konnektors greift und ob die Praxis ihre Instanz oder die offenen Fachdienste erreicht.',
    kurz: '<p>Das TI-Gateway ist ein Zugang zur TI aus dem Rechenzentrum eines Anbieters. Es kann den Konnektor in der Praxis ersetzen. Der Anbieter betreibt dafür ein Zugangsmodul mit Nutzerportal und VPN-Server und einen oder mehrere Highspeed-Konnektoren (HSK). Auf einem HSK bekommt jede Einrichtung eigene virtuelle Konnektoren, die HSK-Instanzen. Sie bieten dieselben Schnittstellen wie ein Konnektor vor Ort.</p><p>Die Praxis verbindet sich über das Internet mit einem VPN, also einem verschlüsselten Tunnel. Ihre Kartenterminals bleiben vor Ort. Das Zugangsmodul prüft, wer sich meldet, und lässt nur Erlaubtes durch. An die TI selbst ist das TI-Gateway über einen sicheren zentralen Zugangspunkt (SZZP) angebunden.</p>',
    send: 'Verbindung aufbauen',
    labels: { ok: 'Verbunden', drop: 'Kein Zugang', note: 'Verbunden, mit Befund' },
    words: { step: { ok: 'bestanden', drop: 'gestoppt', note: 'Befund' }, res: { ok: 'verbunden', drop: 'kein Zugang', note: 'verbunden, mit Befund' } },
    note: 'Ein Schritt mit „gestoppt“ ist meist genau das verlangte Verhalten: Das Zugangsmodul lässt nicht durch, was die AFO verbietet. Wie es eine Ablehnung meldet, steht hier nicht. Ein Befund ist eine Abweichung, die ein Gutachten festhalten würde, oder ein Vorfall im Betrieb.',
    foot: 'Die AFOs stammen aus den Feature-Spezifikationen TI-Gateway (gemF_TI-Gateway 1.8.0) und Highspeed-Konnektor (gemF_Highspeed-Konnektor 1.9.0). Adressen, Zeiten und Protokollzeilen sind Beispiele, die Adressen stammen aus Bereichen, die für Dokumentation reserviert sind.',
    src: ['eb-f-ti-gateway-1-8-0', 'eb-f-highspeed-konnektor-1-9-0'],
    actors: {
      pc: { t: 'Praxisnetz', s: 'Primärsystem, VPN-Client', x: -9, z: -1, k: 'client', dat: 'im Praxisnetz' },
      kt: { t: 'Kartenterminal', s: 'mit SMC-B', x: -9, z: 4.2, k: 'card' },
      dl: { t: 'IT-Dienstleister', s: 'eigenes Netz', x: -4.4, z: 6.2, k: 'device' },
      inet: { t: 'Internet', s: 'offenes Netz', x: -4.4, z: -1, k: 'net' },
      zm: { t: 'Zugangsmodul', s: 'VPN-Server, Nutzerportal', x: 0.4, z: -1, k: 'core', dat: 'am Zugangsmodul' },
      hsk: { t: 'HSK-Instanz', s: 'virtueller Konnektor von A', x: 4.8, z: -1, k: 'gate', dat: 'in der HSK-Instanz' },
      sz: { t: 'SZZP', s: 'Zugangspunkt zur TI', x: 8.4, z: 2.6, k: 'gate' },
      fd: { t: 'Offene Fachdienste', s: 'und WANDA', x: 12, z: -2.4, k: 'service' },
      tsl: { t: 'TSL', s: 'Vertrauensliste der TI', x: 12, z: 4.4, k: 'service' }
    },
    zones: [
      { x: -9, z: 1.5, w: 5, d: 9.6, t: 'Einrichtung', c: 'ink3' },
      { x: -4.4, z: 6.2, w: 3.4, d: 3, t: 'Dienstleister', c: 'ink3' },
      { x: 2.6, z: -1, w: 7.6, d: 5.4, t: 'TI-Gateway', c: 'accent' },
      { x: 10.4, z: 1, w: 6.8, d: 10.4, t: 'TI', c: 'ink3' }
    ],
    links: [['kt', 'pc'], ['pc', 'inet'], ['dl', 'inet'], ['inet', 'zm'], ['zm', 'hsk'], ['zm', 'sz'], ['hsk', 'sz'], ['sz', 'fd'], ['sz', 'tsl']],
    base: { von: 'pc', ziel: 'soap', prof: 'voll', auth: 'key', id: 'ok', enc: 'aes', smcb: 'ok', atk: 'none', tsl: 'ok' },
    knobs: [
      { id: 'von', g: 'Verbindung', t: 'Wer verbindet sich', afo: ['A_23394-02'], opts: [['pc', 'Praxis A aus ihrem Netz'], ['dl', 'IT-Dienstleister aus seinem Netz']] },
      { id: 'ziel', g: 'Verbindung', t: 'Ziel', afo: ['A_23394-02', 'A_23243'], opts: s => [['soap', 'HSK-Instanz: SOAP'], ['ldap', 'HSK-Instanz: LDAP'], ['cetp', 'HSK-Instanz: CETP'], ['sicct', 'HSK-Instanz: SICCT']].concat(s.von === 'dl' ? [] : [['fd', 'Offene Fachdienste oder WANDA']]) },
      { id: 'prof', g: 'VPN-Tunnel', t: 'VPN-Profil aus dem Nutzerportal', afo: ['A_23353-01'], opts: [['voll', 'vollständig'], ['route', 'ohne Routing zur Instanz'], ['pw', 'ohne Administrator-Passwort']] },
      { id: 'auth', g: 'VPN-Tunnel', t: 'Anmeldung am VPN', afo: ['A_23375'], opts: [['key', 'beide Seiten mit Schlüsselpaar'], ['pw', 'Client nur mit Passwort'], ['alg', 'Verfahren nicht in der Liste']] },
      { id: 'id', g: 'VPN-Tunnel', t: 'Identität des VPN-Clients', afo: ['A_23380'], opts: [['ok', 'gültig'], ['rev', 'gesperrt']] },
      { id: 'enc', g: 'VPN-Tunnel', t: 'Schutz im Tunnel', afo: ['A_23376'], opts: [['aes', 'AES'], ['chacha', 'ChaCha20-Poly1305'], ['null', 'ohne Verschlüsselung'], ['old', 'Verfahren nicht in der Liste']] },
      { id: 'smcb', g: 'Einrichtung und Betrieb', t: 'SMC-B der Praxis', afo: ['A_23243'], off: s => s.ziel !== 'fd', opts: [['ok', 'gültig, Besitz nachgewiesen'], ['rev', 'gesperrt'], ['copy', 'nur Zertifikat, ohne Schlüssel']] },
      { id: 'atk', g: 'Einrichtung und Betrieb', t: 'Angriff aus dem Nutzernetz', afo: ['A_23392'], opts: [['none', 'keiner'], ['seen', 'erkannt: Praxis informiert'], ['cont', 'hält an: Zugang gesperrt'], ['now', 'erkannt: sofort gesperrt']] },
      { id: 'tsl', g: 'Einrichtung und Betrieb', t: 'Vertrauensliste in der Instanz', afo: ['A_22338-01'], off: s => s.ziel === 'fd', opts: [['ok', 'aktuell'], ['6', 'neue TSL seit 6 Stunden'], ['30', 'seit 30 Stunden veraltet']] }
    ],
    presets: [
      { afo: 'A_23243', t: 'Praxis erreicht die offenen Fachdienste', set: { ziel: 'fd' } },
      { afo: 'A_23243', t: 'SMC-B gesperrt', set: { ziel: 'fd', smcb: 'rev' } },
      { afo: 'A_23243', t: 'Zertifikat ohne den Schlüssel dazu', set: { ziel: 'fd', smcb: 'copy' } },
      { afo: 'A_23353-01', t: 'Vollständiges VPN-Profil', set: {} },
      { afo: 'A_23353-01', t: 'Profil ohne Routing zur Instanz', set: { prof: 'route' } },
      { afo: 'A_23353-01', t: 'Profil ohne Administrator-Passwort', set: { prof: 'pw' } },
      { afo: 'A_23375', t: 'Beide Seiten mit Schlüsselpaar', set: {} },
      { afo: 'A_23375', t: 'Client meldet sich nur mit Passwort', set: { auth: 'pw' } },
      { afo: 'A_23375', t: 'Schlüsselverfahren nicht in der Liste', set: { auth: 'alg' } },
      { afo: 'A_23376', t: 'Tunnel mit AES', set: {} },
      { afo: 'A_23376', t: 'Tunnel mit ChaCha20-Poly1305', set: { enc: 'chacha' } },
      { afo: 'A_23376', t: 'Tunnel ohne Verschlüsselung', set: { enc: 'null' } },
      { afo: 'A_23376', t: 'Verfahren nicht in der Liste', set: { enc: 'old' } },
      { afo: 'A_23380', t: 'Gültige Client-Identität', set: {} },
      { afo: 'A_23380', t: 'Gesperrte Client-Identität', set: { id: 'rev' } },
      { afo: 'A_23392', t: 'Angriff erkannt, Praxis informiert', set: { atk: 'seen' } },
      { afo: 'A_23392', t: 'Angriff hält an, Zugang gesperrt', set: { atk: 'cont' } },
      { afo: 'A_23392', t: 'Sofort gesperrt, ohne Hinweis', set: { atk: 'now' } },
      { afo: 'A_23394-02', t: 'Praxis ruft SOAP ihrer Instanz auf', set: {} },
      { afo: 'A_23394-02', t: 'Kartenterminal der Praxis über SICCT', set: { ziel: 'sicct' } },
      { afo: 'A_23394-02', t: 'IT-Dienstleister will an SOAP', set: { von: 'dl' } },
      { afo: 'A_23394-02', t: 'IT-Dienstleister will an LDAP', set: { von: 'dl', ziel: 'ldap' } },
      { afo: 'A_22338-01', t: 'TSL aktuell', set: {} },
      { afo: 'A_22338-01', t: 'Neue TSL seit 6 Stunden', set: { tsl: '6' } },
      { afo: 'A_22338-01', t: 'Neue TSL nach 30 Stunden nicht übernommen', set: { tsl: '30' } }
    ],
    rules: [
      { afo: 'A_23375', t: 'Gegenseitige Anmeldung mit Schlüsselpaar', at: 'zm', test: s => (s.auth === 'key'
        ? tOk('Client und Zugangsmodul weisen sich gegenseitig mit ihren Schlüsselpaaren aus.')
        : s.auth === 'pw' ? tStop('Abgewiesen: Ein Passwort allein reicht nicht. Beide Seiten müssen sich mit einem festen Schlüsselpaar ausweisen.')
          : tStop('Abgewiesen: Das Schlüsselpaar des Clients nutzt ein Verfahren, das nicht in der vorgegebenen Liste steht.')) },
      { afo: 'A_23380', t: 'Sperrstatus des Clients geprüft', at: 'zm', test: s => (s.id === 'rev'
        ? tStop('Abgewiesen: Die Identität des Clients ist gesperrt. Das Zugangsmodul prüft das beim Aufbau jeder Verbindung.')
        : tOk('Die Identität des Clients ist nicht gesperrt.')) },
      { afo: 'A_23376', t: 'Tunnel verschlüsselt und gegen Änderung geschützt', at: 'zm', test: s => (s.enc === 'aes' || s.enc === 'chacha'
        ? tOk(`Der Tunnel schützt Vertraulichkeit und Integrität mit ${TENC[s.enc]}.`)
        : s.enc === 'null' ? tStop('Abgewiesen: Ohne Verschlüsselung wäre der Inhalt im Internet lesbar. Verlangt sind Vertraulichkeit und Integrität.')
          : tStop('Abgewiesen: Das angebotene Verfahren steht nicht in der festgelegten Liste.')) },
      { afo: 'A_23353-01', t: 'VPN-Profil mit Routing und Passwort', at: s => (s.prof === 'route' ? 'inet' : 'zm'), test: s => (s.prof === 'voll'
        ? tOk('Das Profil aus dem Nutzerportal enthält die Schlüssel für den Tunnel, das Routing zur HSK-Instanz und das initiale Administrator-Passwort.')
        : s.prof === 'route' ? tStop('Befund: Dem Profil fehlt das Routing. Das Praxisnetz weiß nicht, dass das Ziel hinter dem Tunnel liegt. Die Anfrage geht ungeschützt ins Internet und kommt nie an.')
          : tNote('Befund: Dem Profil fehlt das initiale Administrator-Passwort. So kann die Praxis ihre HSK-Instanz nicht selbst verwalten.')) },
      { afo: 'A_23392', t: 'Angriffe: erst informieren, zuletzt sperren', at: 'zm', test: s => (s.atk === 'none' ? NA('Kein Angriff erkannt.')
        : s.atk === 'seen' ? tNote('Vorfall: Der Anbieter erkennt Angriffsverkehr aus dem Nutzernetz, informiert die Praxis und ergreift Gegenmaßnahmen, im Beispiel ein Filter. Die Verbindung bleibt bestehen.')
          : s.atk === 'cont' ? tStop('Letztes Mittel: Der Angriff hält trotz Hinweis und Gegenmaßnahmen an. Der Anbieter sperrt den VPN-Zugang.')
            : tStop('Befund: Der Anbieter sperrt den VPN-Zugang sofort, ohne die Praxis zu informieren und ohne mildere Gegenmaßnahmen. Die AFO sieht die Sperre nur als letztes Mittel vor.')) },
      { afo: 'A_23394-02', t: 'Fachschnittstellen nur aus dem Praxisnetz', at: 'zm', test: s => (s.ziel === 'fd' ? NA('Kein Zugriff auf eine Schnittstelle der HSK-Instanz.')
        : s.von === 'dl' ? tStop(`Abgewiesen: Die Schnittstelle ${TIF[s.ziel].n} der HSK-Instanz ist nur aus dem Netz der Einrichtung erreichbar, nicht aus dem Netz des IT-Dienstleisters.`)
          : tOk(`Die Verbindung zur Schnittstelle ${TIF[s.ziel].n} kommt aus dem Netz der Einrichtung.`)) },
      { afo: 'A_23243', t: 'SMC-B geprüft vor offenen Fachdiensten', at: 'zm', test: s => (s.ziel !== 'fd' ? NA('Kein Weg zu offenen Fachdiensten oder WANDA in diesem Ablauf.')
        : s.smcb === 'ok' ? tOk('Die SMC-B ist geprüft: Die Praxis hat den Besitz des privaten Schlüssels nachgewiesen, und die Online-Abfrage meldet keine Sperre.')
          : s.smcb === 'rev' ? tStop('Abgewiesen: Die Online-Abfrage des Sperrstatus zeigt, dass die SMC-B gesperrt ist.')
            : tStop('Abgewiesen: Die Praxis legt nur das Zertifikat der SMC-B vor. Den Besitz des privaten Schlüssels kann sie nicht nachweisen.')) },
      { afo: 'A_22338-01', t: 'Neue TSL nach spätestens 24 Stunden aktiv', at: 'hsk', test: s => (s.ziel === 'fd' ? NA('Die HSK-Instanz ist an diesem Weg nicht beteiligt.')
        : s.tsl === 'ok' ? tOk('Die Instanz prüft Zertifikate gegen die aktuelle TSL.')
          : s.tsl === '6' ? tOk('Eine neue TSL ist seit 6 Stunden veröffentlicht. Das ist noch in der Frist: Spätestens nach 24 Stunden muss jede Instanz sie nutzen.')
            : tNote('Befund: Die neue TSL ist seit 30 Stunden veröffentlicht, die Instanz nutzt noch die alte. Erlaubt sind höchstens 24 Stunden.')) },
      { afo: 'A_22041', post: true, t: 'Ankunft in der eigenen Instanz', at: 'hsk', test: (s, res) => (res.drop ? NA('Die Anfrage erreicht keine Instanz.')
        : s.ziel === 'fd' ? NA('Der Weg zu den offenen Fachdiensten führt nicht durch die HSK-Instanz.')
          : tOk('Die Anfrage landet in der Instanz von Praxis A. Der HSK trennt die Instanzen seiner Kunden, keine kann auf eine andere zugreifen.')) }
    ],
    path: s => (s.ziel === 'fd' ? ['pc', 'inet', 'zm', 'sz', 'fd'] : [tSrc(s), 'inet', 'zm', 'hsk']),
    label: s => TIF[s.ziel].t,
    flow: (s, res) => {
      const src = tSrc(s), legs = [];
      const vpnDrop = tVpnDrop(res);
      legs.push({ path: [src, 'inet', 'zm'], kind: vpnDrop ? 'drop' : 'info', t: 'VPN-Aufbau', st: vpnDrop ? 'abgewiesen' : 'Tunnel steht' });
      if (vpnDrop) return legs;
      if (res.drop && res.at === 'inet') { legs.push({ path: [src, 'inet'], kind: 'drop', t: TIF[s.ziel].t, st: 'ohne Tunnel' }); return legs; }
      if (s.atk !== 'none') {
        if (s.atk === 'now') legs.push({ path: [src, 'inet', 'zm'], kind: 'drop', t: 'Angriffsverkehr', st: 'sofort gesperrt' });
        else {
          legs.push({ path: [src, 'inet', 'zm'], kind: 'note', t: 'Angriffsverkehr', st: 'erkannt' });
          legs.push({ path: ['zm', 'inet', src], kind: 'info', t: 'Hinweis an die Praxis', st: 'informiert' });
          if (s.atk === 'cont') legs.push({ path: [src, 'inet', 'zm'], kind: 'drop', t: 'Angriff hält an', st: 'Zugang gesperrt' });
        }
        if (tHas(res, 'A_23392')) return legs;
      }
      if (s.ziel === 'fd') {
        const sm = tHas(res, 'A_23243');
        legs.push({ path: ['kt', 'pc', 'inet', 'zm'], kind: sm ? 'drop' : 'info', t: 'Nachweis SMC-B', st: sm ? (s.smcb === 'rev' ? 'gesperrt' : 'ohne Schlüssel') : 'geprüft' });
        if (sm) return legs;
        legs.push({ path: ['pc', 'inet', 'zm', 'sz', 'fd'], kind: res.r, t: TIF.fd.t, st: res.r === 'note' ? 'mit Befund' : 'angekommen' });
        return legs;
      }
      if (!res.drop && s.tsl !== 'ok') legs.push({ path: ['tsl', 'sz', 'hsk'], kind: s.tsl === '30' ? 'note' : 'info', t: 'neue TSL', st: s.tsl === '30' ? 'nicht übernommen' : 'wird verteilt' });
      const first = s.von !== 'dl' && s.ziel === 'sicct' ? ['kt', 'pc'] : [src];
      legs.push({ path: first.concat(['inet', 'zm', 'hsk']), cut: res.drop ? res.at : null, kind: res.r, t: TIF[s.ziel].t, st: res.drop ? 'abgewiesen' : res.r === 'note' ? 'mit Befund' : 'angekommen' });
      return legs;
    },
    outcome: (s, res) => {
      const where = s.ziel === 'fd' ? 'die offenen Fachdienste' : `die Schnittstelle ${TIF[s.ziel].n} ihrer HSK-Instanz`;
      const notes = res.st.filter(x => x.r === 'note').map(x => x.m).join(' ');
      if (res.r === 'ok') return { t: 'Verbunden', m: s.ziel === 'fd' ? 'Die SMC-B ist geprüft, das Zugangsmodul gibt den Weg frei. Die Anfrage geht über den SZZP zu den offenen Fachdiensten.' : `Die Praxis erreicht ${where}. Der Tunnel ist gegenseitig angemeldet und verschlüsselt, keine Prüfung hat etwas gefunden.` };
      if (res.r === 'note') return { t: 'Verbunden, mit Befund', m: `Die Praxis erreicht ${where}. ${notes}` };
      if (tVpnDrop(res)) return { t: 'Kein Tunnel', m: `${res.drop.m} Ohne Tunnel erreicht ${s.von === 'dl' ? 'der IT-Dienstleister' : 'die Praxis'} weder die HSK-Instanz noch die TI.` };
      if (res.at === 'inet') return { t: 'Kein Zugang: Route fehlt', m: `${res.drop.m} Das ist ein Fehler im Profil, nicht in der Praxis.` };
      if (tHas(res, 'A_23392')) return s.atk === 'cont'
        ? { t: 'VPN-Zugang gesperrt', m: `${res.drop.m} Bis der Anbieter die Sperre wieder aufhebt, fehlen der Praxis alle Funktionen ihrer Instanz. Wie das Aufheben abläuft, regelt diese AFO nicht.` }
        : { t: 'Zu früh gesperrt', m: `${res.drop.m} Die Praxis steht ohne Zugang da und erfährt nicht, warum.` };
      if (tHas(res, 'A_23394-02')) return { t: 'Schnittstelle nicht erreichbar', m: `${res.drop.m} Diese Schnittstellen nutzen Primärsystem und Kartenterminals der Praxis selbst.` };
      return { t: 'Kein Weg zu den offenen Fachdiensten', m: `${res.drop.m} Das Zugangsmodul gibt den Weg zu offenen Fachdiensten und WANDA nicht frei.` };
    },
    log: (s, res) => {
      const src = tSrc(s), L = [];
      const vpn = s.auth === 'pw' ? 'abgelehnt, nur Passwort' : s.auth === 'alg' ? 'abgelehnt, Verfahren nicht zulässig' : s.id === 'rev' ? 'abgelehnt, Identität gesperrt' : (s.enc === 'null' || s.enc === 'old') ? 'abgelehnt, kein zulässiges Verfahren' : `Tunnel steht, ${TENC[s.enc]}`;
      L.push(`VPN ${TIP[src]} (${tWho(s)}) an Zugangsmodul: ${vpn}`);
      if (tVpnDrop(res)) return L;
      if (s.prof !== 'voll') L.push(`Profil: ${s.prof === 'route' ? 'Route zur Instanz fehlt' : 'Administrator-Passwort fehlt'}`);
      if (res.at === 'inet') return L;
      if (s.atk !== 'none') L.push(`Angriff: ${s.atk === 'seen' ? 'erkannt, Praxis informiert, Filter aktiv' : s.atk === 'cont' ? 'hält an, VPN-Zugang gesperrt' : 'erkannt, sofort gesperrt'}`);
      if (tHas(res, 'A_23392')) return L;
      if (s.ziel === 'fd') L.push(`SMC-B: ${s.smcb === 'ok' ? 'Besitz nachgewiesen, nicht gesperrt' : s.smcb === 'rev' ? 'gesperrt' : 'Besitz nicht nachgewiesen'}`);
      else if (s.tsl !== 'ok') L.push(`TSL: ${s.tsl === '6' ? 'neu seit 6 h, Verteilung läuft' : 'neu seit 30 h, Instanz nutzt die alte'}`);
      L.push(`Ziel ${s.ziel === 'fd' ? 'offene Fachdienste über SZZP' : `HSK-Instanz A, ${TIF[s.ziel].n}`}: ${res.drop ? 'abgewiesen' : 'erreicht'}`);
      return L;
    },
    previewTitle: 'VPN-Verbindung (Beispiel)',
    preview: s => [
      `Von:        ${tWho(s)}, ${TIP[tSrc(s)]}`,
      `Profil:     ${s.prof === 'voll' ? 'Schlüssel, Routing, Admin-Passwort' : s.prof === 'route' ? 'Schlüssel, Admin-Passwort, kein Routing' : 'Schlüssel, Routing, kein Admin-Passwort'}`,
      `Anmeldung:  ${s.auth === 'key' ? 'Schlüsselpaar, beidseitig' : s.auth === 'pw' ? 'nur Passwort' : 'Verfahren nicht in der Liste'}`,
      `Identität:  ${s.id === 'rev' ? 'gesperrt' : 'gültig'}`,
      `Tunnel:     ${TENC[s.enc]}`,
      `Ziel:       ${s.ziel === 'fd' ? 'offene Fachdienste über SZZP' : `HSK-Instanz A, ${TIF[s.ziel].n}`}`
    ].join('\n'),
    explain: {
      'A_23243': {
        memo: 'Zu offenen Fachdiensten kommt nur, wer seine SMC-B vorzeigt und beweist, dass sie ihm gehört.',
        sim: 'Wähle als Ziel die offenen Fachdienste. Dann prüft das Zugangsmodul die SMC-B der Praxis. Stell die SMC-B auf „gesperrt“ oder „nur Zertifikat, ohne Schlüssel“: Der Weg bleibt zu. Bei Zielen in der HSK-Instanz greift diese AFO nicht.',
        why: 'Ein VPN-Zugang zeigt nur, dass ein Gerät ein gültiges Profil hat. Die SMC-B weist dagegen nach, dass eine zugelassene Einrichtung dahintersteht. Ein Zertifikat allein reicht nicht, denn Zertifikate sind öffentlich. Erst der Besitz des privaten Schlüssels zeigt, dass die Karte wirklich da ist, und die Online-Abfrage zeigt, dass sie nicht gesperrt wurde.',
        basics: '<p>Die SMC-B ist der Ausweis einer Einrichtung in der TI, eine Chipkarte mit privatem Schlüssel und Zertifikat. Ein Zertifikat kann jeder sehen und kopieren. Den Besitz beweist nur, wer mit dem privaten Schlüssel etwas signieren kann, zum Beispiel eine Zufallszahl, die der Prüfer vorgibt.</p><p>Den Sperrstatus fragt man online ab, in der TI per OCSP, dem Online Certificate Status Protocol. WANDA steht für weitere Anwendungen, die das Netz der TI mitnutzen.</p>',
        proof: ['Ablaufbeschreibung der SMC-B-Prüfung mit Nachweis des privaten Schlüssels', 'Testprotokoll mit gesperrter SMC-B: Der Weg zu offenen Fachdiensten bleibt zu', 'Nachweis der Online-Sperrprüfung, etwa Abfragen im Protokoll'],
        rel: ['A_23351', 'A_23343', 'A_23380']
      },
      'A_23353-01': {
        memo: 'Wer registriert ist, bekommt seine Instanz und ein vollständiges VPN-Profil.',
        sim: 'Stell das VPN-Profil auf „ohne Routing zur Instanz“. Der Tunnel steht zwar, aber die Anfrage geht ungeschützt ins Internet und kommt nie an. Ohne Administrator-Passwort kommt die Anfrage an, doch die Praxis kann ihre Instanz nicht selbst verwalten: ein Befund.',
        why: 'Die Praxis soll ohne eigene Netzwerkarbeit sicher an ihre Instanz kommen. Fehlt dem Profil etwas, muss sie selbst nachbessern oder bleibt ohne Zugang. Das initiale Passwort gehört zur Übergabe: Erst damit übernimmt die Praxis oder ihr IT-Dienstleister die Verwaltung der Instanz.',
        basics: '<p>Die Einrichtung registriert sich im Nutzerportal des Zugangsmoduls und meldet sich dort mit zwei Faktoren an (A_23242). Erst wenn ein Vertrag geschlossen ist und der Vertrieb freigegeben hat, erzeugt das Zugangsmodul die HSK-Instanzen (A_23363-01).</p><p>Das VPN-Profil bündelt, was der VPN-Client braucht: die Schlüssel für den Tunnel und die Routen, also welche Netze durch den Tunnel erreicht werden. Profile und initiale Passwörter dürfen nur der angemeldete Nutzer oder sein IT-Dienstleister sehen (A_23281).</p>',
        proof: ['Testprotokoll: Registrierung, Freigabe, erzeugte Instanz und bereitgestelltes Profil', 'Beispielprofil mit Routing und Hinweis auf das initiale Administrator-Passwort', 'Nachweis, dass ohne Freigabe keine Instanz entsteht'],
        rel: ['A_23363-01', 'A_23281', 'A_23242']
      },
      'A_23375': {
        memo: 'Im Tunnel kennen sich beide Seiten, und zwar per Schlüsselpaar.',
        sim: 'Stell die Anmeldung auf „Client nur mit Passwort“ oder auf ein Verfahren, das nicht in der Liste steht. Das Zugangsmodul baut den Tunnel dann nicht auf.',
        why: 'Ein Passwort lässt sich erraten, mitlesen oder weitergeben. Ein Schlüsselpaar beweist die Identität, ohne das Geheimnis zu übertragen. Weil sich auch der Server ausweisen muss, merkt der Client, wenn ihm ein falsches Zugangsmodul untergeschoben wird.',
        basics: '<p>Ein Schlüsselpaar besteht aus einem privaten und einem öffentlichen Schlüssel. Wer mit dem privaten Schlüssel signiert, beweist seine Identität, prüfen kann jeder mit dem öffentlichen. Gegenseitig heißt: Der Client prüft das Zugangsmodul, und das Zugangsmodul prüft den Client.</p><p>Welche Verfahren erlaubt sind, legt die AFO in einer Liste fest. Was dort nicht steht, wird nicht angenommen.</p>',
        proof: ['Konfiguration des VPN-Servers mit den erlaubten Verfahren', 'Testprotokoll: Anmeldung nur mit Passwort wird abgelehnt', 'Testprotokoll: Client mit nicht erlaubtem Verfahren wird abgelehnt'],
        rel: ['A_23376', 'A_23380', 'A_23351']
      },
      'A_23376': {
        memo: 'Was durch den Tunnel geht, kann unterwegs niemand lesen oder ändern.',
        sim: 'Wähle für den Tunnel AES oder ChaCha20-Poly1305, dann steht er. Ohne Verschlüsselung oder mit einem Verfahren, das nicht in der Liste steht, kommt kein Tunnel zustande.',
        why: 'Der Tunnel läuft über das offene Internet. Ohne Verschlüsselung könnte jeder auf dem Weg mitlesen, was die Praxis an ihre Instanz schickt, etwa Versichertendaten. Der Integritätsschutz sorgt dafür, dass niemand Pakete unbemerkt verändert.',
        basics: '<p>Vertraulichkeit heißt: Nur die Gegenstelle kann den Inhalt lesen. Integrität heißt: Jede Änderung unterwegs fällt auf. AES ist ein weit verbreitetes Verschlüsselungsverfahren. ChaCha20-Poly1305 verbindet Verschlüsselung und Prüfsumme in einem Verfahren und ist auch auf Geräten ohne besondere Hardware schnell.</p><p>Beide Seiten einigen sich beim Aufbau auf ein Verfahren. Ein Server, der die AFO erfüllt, bietet dabei nur Verfahren aus der festgelegten Liste an.</p>',
        proof: ['Konfiguration des VPN-Servers: erlaubte Verfahren für Verschlüsselung und Integrität', 'Mitschnitt eines Verbindungsaufbaus mit dem ausgehandelten Verfahren', 'Testprotokoll: Angebot ohne Verschlüsselung wird abgelehnt'],
        rel: ['A_23375', 'A_23351']
      },
      'A_23380': {
        memo: 'Ein gesperrter Client kommt nicht mehr in den Tunnel.',
        sim: 'Stell die Identität des VPN-Clients auf „gesperrt“. Das Zugangsmodul prüft den Sperrstatus beim Aufbau jeder Verbindung und lehnt ab.',
        why: 'Geht ein Gerät mit VPN-Schlüssel verloren oder wird es übernommen, sperrt man seine Identität. Das nützt nur, wenn die Gegenseite die Sperre auch prüft. Sonst käme ein gestohlenes Gerät weiter bis in die Instanz der Praxis.',
        basics: '<p>Die Identität eines VPN-Clients hängt an seinem Schlüsselpaar (A_23375). Wird ein Gerät gestohlen oder ein Schlüssel bekannt, lässt man diese Identität sperren.</p><p>Wichtig ist der Zeitpunkt: Die Prüfung gehört zum Aufbau jeder Verbindung, nicht nur zur ersten Einrichtung.</p>',
        proof: ['Ablaufbeschreibung der Sperrprüfung beim Verbindungsaufbau', 'Testprotokoll: Verbindung mit gesperrter Identität wird abgelehnt', 'Beschreibung, wie Sperren beauftragt werden und wann sie wirken'],
        rel: ['A_23375', 'A_23243']
      },
      'A_23392': {
        memo: 'Erst informieren und gegensteuern, sperren nur als letztes Mittel.',
        sim: 'Stell einen Angriff aus dem Nutzernetz ein. Bei „Praxis informiert“ bleibt die Verbindung bestehen, der Vorfall wird vermerkt. Hält der Angriff an, sperrt der Anbieter den Zugang. Sperrt er sofort und ohne Hinweis, ist das ein Befund gegen die AFO, auch wenn der Angriff so gestoppt ist.',
        why: 'Hinter einem Angriff aus einem Praxisnetz steckt oft ein befallener Rechner, nicht die Praxis selbst. Eine sofortige Sperre trifft die Versorgung, denn ohne Zugang fehlen der Praxis alle Konnektorfunktionen ihrer Instanz. Deshalb soll der Anbieter zuerst informieren und mildere Mittel nutzen.',
        basics: '<p>Nutzernetze sind die Netze der angeschlossenen Einrichtungen. Der Anbieter achtet auf Verkehr, der von dort kommt. Erkennt er einen Angriff, informiert er die betroffenen Nutzer und ergreift Gegenmaßnahmen.</p><p>Hinweise auf Angriffe gibt er außerdem an ein zentrales Security Monitoring weiter (A_23457). Gegen Überlastangriffe aus dem Internet gibt es eine eigene Anforderung (A_23248).</p>',
        rel: ['A_23457', 'A_23248', 'A_23380']
      },
      'A_23394-02': {
        memo: 'Die Fachschnittstellen der Instanz gehören dem Netz der Einrichtung.',
        sim: 'Wechsle bei „Wer verbindet sich“ zum IT-Dienstleister. Egal welche der vier Schnittstellen er anspricht, das Zugangsmodul lässt ihn nicht durch. Aus dem Praxisnetz sind SOAP, LDAP, CETP und SICCT erreichbar.',
        why: 'Über diese Schnittstellen laufen die eigentlichen Fachanwendungen: Karten lesen, signieren, Ereignisse melden. Wer sie nutzen kann, handelt im Namen der Einrichtung. Der IT-Dienstleister betreut die Technik, soll aber nicht selbst als Praxis auftreten können.',
        basics: '<p>Ein Konnektor hat fachliche Schnittstellen. Über SOAP ruft das Primärsystem Funktionen auf, etwa eine Karte lesen oder signieren. Über LDAP sucht es im Verzeichnisdienst der TI. Über CETP meldet der Konnektor Ereignisse an das Primärsystem, zum Beispiel, dass eine Karte gesteckt wurde. Über SICCT spricht er mit den Kartenterminals.</p><p>Eine HSK-Instanz bietet dieselben Schnittstellen wie ein Konnektor vor Ort. Weil sie im Rechenzentrum steht, muss das Zugangsmodul regeln, aus welchem Netz man sie erreicht.</p>',
        proof: ['Filter- und Routing-Regeln des Zugangsmoduls für Nutzernetz und Dienstleisternetz', 'Testprotokoll: Zugriff aus dem Netz des IT-Dienstleisters auf SOAP, LDAP, CETP und SICCT wird abgewiesen', 'Testprotokoll: Dieselben Schnittstellen sind aus dem Netz der Einrichtung erreichbar'],
        rel: ['A_23281', 'A_22041', 'A_23237']
      },
      'A_22338-01': {
        memo: 'Eine neue Vertrauensliste ist nach spätestens 24 Stunden in jeder Instanz aktiv.',
        sim: 'Stell die Vertrauensliste auf „neue TSL seit 6 Stunden“: Das ist noch in der Frist. Ist die Liste seit 30 Stunden veraltet, nutzt die Instanz die neue Liste noch immer nicht. Das ist ein Befund. Auf dem Weg zu den offenen Fachdiensten ist die Instanz nicht beteiligt, dort greift die AFO nicht.',
        why: 'Mit der TSL entscheidet die Instanz, welchen Zertifizierungsstellen sie traut. Kommt eine Stelle hinzu oder fällt eine weg, muss das schnell überall ankommen. Sonst traut eine Instanz noch einer Stelle, die nicht mehr in der Liste steht, oder lehnt gültige neue Zertifikate ab.',
        basics: '<p>TSL heißt Trust-service Status List. Sie listet die vertrauenswürdigen Zertifizierungsstellen der TI. Bei jeder Zertifikatsprüfung schlägt der Konnektor dort die ausstellende Stelle nach.</p><p>Ein HSK besteht aus einem Basissystem und vielen virtuellen Instanzen. Das Basissystem aktualisiert die TSL regelmäßig für alle Instanzen. Die AFO verlangt, dass eine neue TSL spätestens nach 24 Stunden überall genutzt wird.</p>',
        proof: ['Konfiguration des Aktualisierungsintervalls im Basissystem', 'Testprotokoll: neue TSL bereitgestellt, Zeitpunkt der Nutzung in jeder Instanz', 'Protokoll der TSL-Aktualisierungen über mehrere Tage'],
        rel: ['A_22041']
      }
    }
  });
})();
