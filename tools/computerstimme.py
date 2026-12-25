#!/usr/bin/env python3
"""Erzeugt die Computerstimme für Stücke ohne Sprecheraufnahme: audio/stimme/*.mp3, audio/stimme/texte.json, audio/ersatz.js.

Kostenlos und ohne Internetdienst. Nötig sind: pip install piper-tts, ffmpeg, node und das Stimmmodell
de_DE-thorsten-high.onnx (Thorsten-Voice, Datensatz CC0), etwa aus dem Release „tts-models“ von k2-fsa/sherpa-onnx.

  python3 tools/computerstimme.py <modell.onnx>     erzeugt nur neue und geänderte Texte
"""
import hashlib, json, os, re, subprocess, sys, tempfile, wave

WURZEL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STIMME = os.path.join(WURZEL, 'audio', 'stimme')

# Schreibweisen fürs Vorlesen. Sie gelten nur für die Tonspur, die Texte der Seite bleiben unverändert.
AUSSPRACHE = [
    (r'\bTR-03161\b', 'T R null drei eins sechs eins'), (r'\bKOM-LE\b', 'Komm L E'), (r'\bKIM\b', 'Kimm'), (r'\bePA\b', 'E-Pah'),
    (r'\bTI-M\b', 'T I M'), (r'\bTI\b', 'T I'), (r'Basis-Consumer', 'Basis Konsjuhmer'), (r'Gateway', 'Gehtweh'),
    (r'[Cc]lientmodul(e?)', r'Klaient-Modul\1'), (r'\bClient(s?)\b', r'Klaient\1'), (r'Messenger', 'Messendscher'), (r'\bPoPP\b', 'Popp'),
    (r'\bDiGA\b', 'Dihga'), (r'Roadmap', 'Rohdmäp'), (r'\bOne ?(?=Rohdmäp)', 'Wann '), (r'Zero[- ]Trust', 'Siro Trast'), (r'\bGuard\b', 'Gahrd'),
    (r'\bCloud', 'Klaud'), (r'\bcloud', 'klaud'), (r'Hardware', 'Hardwähr'), (r'Praxissoftware', 'Praxis-Software'),
    (r'Apothekensoftware', 'Apotheken-Software'), (r'Freischaltcode', 'Freischalt-Kohd'), (r'Zugriffscode', 'Zugriffs-Kohd'),
    (r'Anmeldecodes', 'Anmelde-Kohds'), (r'Quellcode', 'Quell-Kohd'), (r'\bPUK\b', 'Puck'), (r'\bPIN\b', 'Pinn'), (r'\bISMS\b', 'I S M S'),
    (r'\bISO\b', 'I S O'), (r'\bIDP\b', 'I D P'), (r'\bIdP\b', 'I D P'), (r'\bIdPs\b', 'I D Pes'), (r'\bMAC\b', 'M A C'), (r'\bOCSP\b', 'O C S P'),
    (r'\bEUDI-Wallet\b', 'E U D I Wollet'), (r'Wallet', 'Wollet'), (r'Smartphone', 'Smartfohn'), (r'\bReleases\b', 'Relihses'),
    (r'\bRelease\b', 'Relihs'), (r'Mailserver', 'Mail-Server'), (r'\bServern\b', 'Sörwern'), (r'Default Deny', 'Difohlt Dinai'), (r'\bTR\b', 'T R'),
    (r'Sicherheitsupdates', 'Sicherheits-Apdehts'), (r'\bUpdates\b', 'Apdehts'), (r'\bOpenID\b', 'Ohpen Ei Di'), (r'\bOAuth\b', 'Oh Oth'),
    (r'\bBackend\b', 'Bäckend'), (r'Backlog', 'Bäcklog'), (r'\bPI\b', 'P I'), (r'\bFHIR\b', 'Feier'), (r'\bProxy\b', 'Proxi'), (r'\bOpen\b', 'Ohpen'),
    (r'CardLink', 'Kahrd-Link'), (r'eHealth', 'I-Hälth'), (r'\bChat\b', 'Tschätt'), (r'Authenticator', 'Authentikehter'), (r'\bAPI\b', 'A P I'),
    (r'\bISiK\b', 'Isik'), (r'autorisierungsserver', 'autorisierungs-Server'), (r'Autorisierungsserver', 'Autorisierungs-Server'),
    (r'Checkliste', 'Tscheckliste'), (r'\bPKI\b', 'P K I'), (r'\bVAU\b', 'V A U'), (r'§§', 'Paragrafen'), (r'§', 'Paragraf'),
]

LISTE = """
import { loadTI } from './tools/load-modules.mjs';
const TI = loadTI('.'), o = {}, A = {};
new Function('window', (await import('node:fs')).readFileSync('audio/manifest.js', 'utf8'))(A);
for (const r of TI.hoer) for (const s of r.gruppen.flatMap(g => g.s)) if (s.x) o[s.id] = s.x;
const eigene = new Set(TI.hoer.flatMap(r => r.gruppen.flatMap(g => g.s)).map(s => s.st));
for (const [k, z] of Object.entries(TI.zusammen)) if (!eigene.has(k)) o['st:' + k] = z.text;
for (const m of TI.ordered()) if (m.narration) o[m.id] = m.narration;
for (const k of Object.keys(A.TIW_AUDIO.files)) delete o[k];
console.log(JSON.stringify(o));
"""


def sprich(stimme, einstellung, text, ziel):
    for muster, ersatz in AUSSPRACHE:
        text = re.sub(muster, ersatz, text)
    with tempfile.TemporaryDirectory() as ordner:
        roh = os.path.join(ordner, 'roh.wav')
        with wave.open(roh, 'wb') as w:
            for n, satz in enumerate(stimme.synthesize(text, einstellung)):
                if n == 0:
                    w.setnchannels(1); w.setsampwidth(2); w.setframerate(satz.sample_rate)
                w.writeframes(satz.audio_int16_bytes + b'\0\0' * int(satz.sample_rate * .28))
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', roh, '-af', 'loudnorm=I=-18:TP=-2',
                        '-ar', '24000', '-ac', '1', '-b:a', '48k', ziel], check=True)


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    from piper import PiperVoice, SynthesisConfig
    texte = json.loads(subprocess.run(['node', '--input-type=module', '-e', LISTE], cwd=WURZEL, check=True, capture_output=True, text=True).stdout)
    os.makedirs(STIMME, exist_ok=True)
    verzeichnis = os.path.join(STIMME, 'texte.json')
    alt = json.load(open(verzeichnis)) if os.path.exists(verzeichnis) else {}
    neu, stimme = {}, None
    for k, text in texte.items():
        ziel = os.path.join(STIMME, k.replace(':', '-') + '.mp3')
        neu[k] = hashlib.sha256(text.encode()).hexdigest()[:12]
        if alt.get(k) == neu[k] and os.path.exists(ziel):
            continue
        stimme = stimme or PiperVoice.load(sys.argv[1])
        sprich(stimme, SynthesisConfig(noise_scale=0.3,noise_w_scale=0.4,length_scale=1.12), text, ziel)
        print(k, flush=True)
    for k in alt.keys() - neu.keys():   # inzwischen aufgenommen oder entfallen
        datei = os.path.join(STIMME, k.replace(':', '-') + '.mp3')
        if os.path.exists(datei):
            os.remove(datei)
    with open(verzeichnis, 'w') as f:
        json.dump(neu, f, indent=1)
    liste = {'voice': 'Thorsten', 'files': {k: 'audio/stimme/' + k.replace(':', '-') + '.mp3' for k in neu}}
    with open(os.path.join(WURZEL, 'audio', 'ersatz.js'), 'w') as f:
        f.write('/* Computerstimme für Stücke ohne Sprecheraufnahme, erzeugt mit tools/computerstimme.py */\n'
                'TIW_AUDIO.ersatz = ' + json.dumps(liste, ensure_ascii=False, indent=1) + ';\n')


if __name__ == '__main__':
    main()
