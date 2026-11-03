// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „avatar" — sprechender Avatar auf Canvas.
//
// Port von easyhypo/components/BibiAvatar.jsx. Die Bildverarbeitung (Freistellen,
// Ebenen, Renderschleife) ist 1:1 übernommen — die Schwellenwerte sind exakt auf
// public/biber-maskottchen.png getunt und dürfen nicht „aufgeräumt" werden.
//
// Ablauf: Bild laden → Studiohintergrund per Flood-Fill entfernen → in Ebenen
// zerlegen (Körper, Kopf, Unterkiefer) → in requestAnimationFrame animieren.
// Der Kiefer folgt der Viseme-Spur aus /api/bibi/speak, der Rest lebt über
// Atmen, Blinzeln und Kopfwippen — dadurch wirkt Bibi auch beim Zuhören nicht
// wie ein Foto.
//
// Unterschied zum Original: KEIN localStorage. Die Kalibrierung wird vom
// Elternbereich gehalten (React-State) und ist damit sitzungslokal.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useRef } from 'react';

import useBiberName from '@/moduleNativ/bibi/biberName/useBiberName';

import KalibrierPanel from './KalibrierPanel';
import { baueLabels, FEHLER, MASKOTTCHEN_SRC, MOUTH } from './konstanten';

/**
 * Hintergrund wegschneiden: Flood-Fill von den Rändern.
 *
 * Nicht über den Farbabstand zur Eckfarbe — der Studiohintergrund ist ein
 * Verlauf (oben ~126, unten ~154 Grau), und helle Fell-Highlights liegen im
 * gleichen Helligkeitsbereich; mit Abstandstoleranz frisst der Fill Löcher in
 * den Kopf. Stattdessen über den Farbstich: der Hintergrund ist durchweg
 * neutral (b-r ≈ 8), das Fell klar blau (b-r ≈ 70-105), die Schnauze warm
 * (b-r ≈ -10). Der helle Bauch ist zwar auch neutral, aber deutlich heller
 * als der Hintergrund — daher zusätzlich eine Helligkeitsgrenze.
 */
function freistellen(img) {
  const w = img.width;
  const h = img.height;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);

  const data = ctx.getImageData(0, 0, w, h);
  const px = data.data;

  const passt = (i) => {
    const r = px[i];
    const g = px[i + 1];
    const b = px[i + 2];
    const neutral = Math.abs(r - g) < 14 && Math.abs(b - r) < 24 && Math.abs(b - g) < 24;
    const helligkeit = (r + g + b) / 3;

    return neutral && helligkeit <= 190;
  };

  const queue = new Int32Array(w * h);
  const seen = new Uint8Array(w * h);
  let tail = 0;

  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const p = y * w + x;
    if (seen[p]) return;
    if (!passt(p * 4)) return;
    seen[p] = 1;
    queue[tail++] = p;
  };

  for (let x = 0; x < w; x++) {
    push(x, 0);
    push(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    push(0, y);
    push(w - 1, y);
  }

  for (let kopf = 0; kopf < tail; kopf++) {
    const p = queue[kopf];
    px[p * 4 + 3] = 0;
    const x = p % w;
    const y = (p / w) | 0;
    push(x + 1, y);
    push(x - 1, y);
    push(x, y + 1);
    push(x, y - 1);
  }

  ctx.putImageData(data, 0, 0);

  return cv;
}

/** Fellfarbe an einer Stelle abgreifen — damit passen die Lider ohne Hardcoding. */
function farbeAn(canvas, x, y) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const d = ctx.getImageData(Math.round(x), Math.round(y), 1, 1).data;

  return `rgb(${d[0]}, ${d[1]}, ${d[2]})`;
}

/** Kopf als eigene Ebene ausschneiden (elliptische Maske). */
function kopfEbene(quelle, head) {
  const cv = document.createElement('canvas');
  cv.width = quelle.width;
  cv.height = quelle.height;
  const ctx = cv.getContext('2d');
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(head.cx, head.cy, head.rx, head.ry, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(quelle, 0, 0);
  ctx.restore();

  return cv;
}

/**
 * Unterkiefer als eigene, weich auslaufende Ebene.
 *
 * Ein hart geschnittenes Rechteck zieht beim Bewegen eine sichtbare Kante quer
 * durch die Schnauze. Deshalb läuft die Ebene oben über ~55 px und an beiden
 * Seiten in der Alpha aus — der bewegte Kiefer verschmilzt dadurch mit dem
 * ruhenden Gesicht darunter.
 */
function kieferEbene(kopf, cal) {
  const halb = cal.mundBreite;
  const x0 = cal.head.cx - halb;
  const y0 = cal.jawY - 55;
  const w = halb * 2;
  const h = cal.head.cy + cal.head.ry + 60 - y0;

  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  ctx.drawImage(kopf, x0, y0, w, h, 0, 0, w, h);

  ctx.globalCompositeOperation = 'destination-in';
  const oben = ctx.createLinearGradient(0, 0, 0, h);
  oben.addColorStop(0, 'rgba(0,0,0,0)');
  oben.addColorStop(Math.min(0.95, 55 / h), 'rgba(0,0,0,1)');
  oben.addColorStop(1, 'rgba(0,0,0,1)');
  ctx.fillStyle = oben;
  ctx.fillRect(0, 0, w, h);

  const seiten = ctx.createLinearGradient(0, 0, w, 0);
  seiten.addColorStop(0, 'rgba(0,0,0,0)');
  seiten.addColorStop(0.16, 'rgba(0,0,0,1)');
  seiten.addColorStop(0.84, 'rgba(0,0,0,1)');
  seiten.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = seiten;
  ctx.fillRect(0, 0, w, h);

  return { cv, x0, y0 };
}

/**
 * @param {object} p
 * @param {{current: HTMLAudioElement|null}} p.audioRef  Audio-Element der Sprachausgabe
 * @param {Array<{t:number,end:number,v:string}>} [p.visemes]
 * @param {boolean} [p.speaking]
 * @param {boolean} [p.showCalibration]
 * @param {object} p.cal        Kalibrierung (vom Bereich gehalten, kein localStorage)
 * @param {(cal:object)=>void} p.onCal
 * @param {()=>void} p.onCalReset
 */
export default function BibiAvatar({
  audioRef,
  visemes = [],
  speaking = false,
  showCalibration = false,
  cal,
  onCal,
  onCalReset
}) {
  // Wunschname des Vermittlers (Standard 'Bibi') — nur für die Bildbeschriftung
  // der Leinwand; useBiberName ist ein geteiltes Singleton, kein zweiter Fetch.
  const { name: biberName } = useBiberName();

  const canvasRef = useRef(null);
  const stateRef = useRef({ visemes, speaking, audioRef });
  const ebenenRef = useRef(null);
  const [bereit, setBereit] = React.useState(false);
  const [fehler, setFehler] = React.useState('');

  // Aktuelle Props ohne Neustart der Animationsschleife verfügbar halten.
  useEffect(() => {
    stateRef.current = { visemes, speaking, audioRef };
  }, [visemes, speaking, audioRef]);

  // Bild laden und freistellen (einmalig).
  useEffect(() => {
    let abgebrochen = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (abgebrochen) return;
      try {
        const cutout = freistellen(img);
        ebenenRef.current = { cutout, w: img.width, h: img.height, kopf: null, calKey: '' };
        setBereit(true);
      } catch (err) {
        console.error('[bibi/avatar] Freistellen fehlgeschlagen', err);
        setFehler(FEHLER.bildAufbereitung);
      }
    };
    img.onerror = () => !abgebrochen && setFehler(FEHLER.bildFehlt);
    img.src = MASKOTTCHEN_SRC;

    return () => {
      abgebrochen = true;
    };
  }, []);

  // Renderschleife.
  useEffect(() => {
    if (!bereit) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let raf = 0;
    let blinzelnBis = 0;
    let naechstesBlinzeln = performance.now() + 1500;

    const zeichne = (now) => {
      const L = ebenenRef.current;
      const { visemes: vis, speaking: spricht, audioRef: audioBox } = stateRef.current;
      const audio = audioBox?.current;

      // Kopfebene bei geänderter Kalibrierung neu schneiden.
      const key = JSON.stringify([cal.head, cal.jawY, cal.mundBreite]);
      if (L.calKey !== key) {
        L.kopf = kopfEbene(L.cutout, cal.head);
        L.kiefer = kieferEbene(L.kopf, cal);
        L.fell = farbeAn(L.cutout, cal.eyes[0].x, Math.max(0, cal.eyes[0].y - cal.eyes[0].ry - 10));
        L.calKey = key;
      }

      const t = now / 1000;
      const dpr = window.devicePixelRatio || 1;
      const cssW = canvas.clientWidth;
      const cssH = canvas.clientHeight;
      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      // Bild einpassen (contain) und alles in Quellbild-Koordinaten zeichnen.
      const scale = Math.min(cssW / L.w, cssH / L.h);
      const offX = (cssW - L.w * scale) / 2;
      const offY = (cssH - L.h * scale) / 2;
      ctx.save();
      ctx.translate(offX, offY);
      ctx.scale(scale, scale);

      // Atmen: leichtes Heben/Senken um den Bodenpunkt.
      const atem = 1 + Math.sin(t * 1.15) * (spricht ? 0.005 : 0.0035);
      ctx.translate(L.w / 2, L.h);
      ctx.scale(1, atem);
      ctx.translate(-L.w / 2, -L.h);

      // Körper (ganzes Bild; der Kopf wird gleich passgenau überdeckt).
      ctx.drawImage(L.cutout, 0, 0);

      // Kopfbewegung: Wippen + leichte Neigung, beim Sprechen etwas lebhafter.
      const amp = spricht ? 1 : 0.55;
      const bobY = Math.sin(t * 1.7) * 3.2 * amp;
      const tilt = Math.sin(t * 0.9) * 0.014 * amp;
      const pivotX = cal.head.cx;
      const pivotY = cal.head.cy + cal.head.ry;

      ctx.save();
      ctx.translate(pivotX, pivotY + bobY);
      ctx.rotate(tilt);
      ctx.translate(-pivotX, -pivotY);
      ctx.drawImage(L.kopf, 0, 0);

      // Mundform aus der Viseme-Spur zur aktuellen Audioposition.
      let form = MOUTH.X;
      if (spricht && audio && vis.length) {
        const ct = audio.currentTime;
        const treffer = vis.find((v) => ct >= v.t && ct < v.end);
        if (treffer) form = MOUTH[treffer.v] || MOUTH.C;
      }
      // Weich nachziehen, sonst zuckt der Kiefer bei kurzen Lauten.
      L.open = (L.open ?? 0) + (form.open - (L.open ?? 0)) * 0.45;
      L.sx = (L.sx ?? 1) + (form.sx - (L.sx ?? 1)) * 0.45;

      // Weich auslaufenden Unterkiefer darüberlegen.
      ctx.save();
      ctx.translate(cal.head.cx, cal.jawY + L.open);
      ctx.scale(L.sx, 1);
      ctx.translate(-cal.head.cx, -cal.jawY);
      ctx.drawImage(L.kiefer.cv, L.kiefer.x0, L.kiefer.y0);
      ctx.restore();

      // Blinzeln: Lid in Fellfarbe über die Augen fahren lassen.
      if (now > naechstesBlinzeln) {
        blinzelnBis = now + 130;
        naechstesBlinzeln = now + 2500 + Math.random() * 3500;
      }
      if (now < blinzelnBis) {
        const p = 1 - Math.abs((blinzelnBis - now) / 65 - 1); // 0 -> 1 -> 0
        ctx.fillStyle = L.fell;
        cal.eyes.forEach((e) => {
          ctx.beginPath();
          ctx.ellipse(e.x, e.y, e.rx * 1.15, e.ry * 1.2 * p, 0, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      ctx.restore(); // Kopf
      ctx.restore(); // Bild
      raf = window.requestAnimationFrame(zeichne);
    };

    raf = window.requestAnimationFrame(zeichne);

    return () => window.cancelAnimationFrame(raf);
  }, [bereit, cal]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* Die Leinwand hatte bisher keinen zugänglichen Namen — LABELS.seitenTitel
          war dadurch unbenutzt. Er trägt jetzt den Wunschnamen des Vermittlers. */}
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={baueLabels(biberName).seitenTitel}
        style={{ width: '100%', height: '100%', display: 'block' }}
      />
      {fehler ? (
        <p
          style={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            textAlign: 'center',
            padding: 16,
            color: '#ffb4a8'
          }}
        >
          {fehler}
        </p>
      ) : null}
      {showCalibration && bereit ? (
        <KalibrierPanel cal={cal} onChange={onCal} onReset={onCalReset} />
      ) : null}
    </div>
  );
}
