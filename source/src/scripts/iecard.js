// Irish score cards: a 1080x1350 image for sharing a result, drawn on a canvas in the
// SportingBrain Ireland look (green, gold, cream, uncial lettering, Celtic rope band).
const G1 = '#0b3d2a', G2 = '#0f5a3b', GOLD = '#e8b931', CREAM = '#fbf3dc', OK = '#3fae50', NO = '#c8412f';
const FONT = "'Uncial Antiqua'";

async function fonts() {
  try { await Promise.all([document.fonts.load(`80px ${FONT}`), document.fonts.load(`80px ${FONT}`, 'ÁÉÍÓÚáéíóú')]); } catch (_) {}
}
function rope(x, y, w, c) {
  c.save(); c.lineWidth = 5; c.strokeStyle = GOLD;
  for (const ph of [0, Math.PI]) { c.beginPath(); for (let i = 0; i <= w; i += 4) { const yy = y + Math.sin(i / 18 + ph) * 9; i ? c.lineTo(x + i, yy) : c.moveTo(x + i, yy); } c.stroke(); }
  c.restore();
}
function fit(c, t, size, max) { c.font = `${size}px ${FONT}`; while (c.measureText(t).width > max && size > 20) { size -= 2; c.font = `${size}px ${FONT}`; } return size; }
function txt(c, t, x, y, size, col, max = 960, shadow = true) {
  fit(c, t, size, max); c.textAlign = 'center'; c.textBaseline = 'middle';
  if (shadow) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillText(t, x + 3, y + 4); }
  c.fillStyle = col; c.fillText(t, x, y);
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

// o: {kicker, title, sub, score, out, marks:[bool], labels:[str], gaLine, enLine, extra, county:{n,cols}, url}
export async function drawCard(o) {
  await fonts();
  const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, G2); g.addColorStop(1, G1); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.globalAlpha = .07; c.fillStyle = CREAM; for (let i = -H; i < W; i += 70) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 30, 0); c.lineTo(i + 30 + H, H); c.lineTo(i + H, H); c.fill(); } c.globalAlpha = 1;
  rope(40, 56, W - 80, c); rope(40, H - 56, W - 80, c);
  txt(c, o.kicker, W / 2, 132, 38, GOLD);
  txt(c, o.title, W / 2, 222, 96, CREAM);
  txt(c, o.sub, W / 2, 308, 40, GOLD);
  // score medallion
  const cx = W / 2, cy = 560, R = 190;
  c.beginPath(); c.arc(cx, cy, R + 14, 0, 7); c.fillStyle = GOLD; c.fill();
  c.beginPath(); c.arc(cx, cy, R, 0, 7); const rg = c.createRadialGradient(cx, cy - 60, 20, cx, cy, R); rg.addColorStop(0, '#13704a'); rg.addColorStop(1, G1); c.fillStyle = rg; c.fill();
  txt(c, `${o.score}/${o.out}`, cx, cy + 6, 170, CREAM, 330);
  // answer tiles
  const n = o.marks.length, tw = 132, gap = 26, x0 = cx - (n * tw + (n - 1) * gap) / 2, ty = 810;
  o.marks.forEach((m, i) => { const x = x0 + i * (tw + gap); rr(c, x, ty, tw, tw, 22); c.fillStyle = m ? OK : NO; c.fill(); c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.25)'; c.stroke();
    c.save(); c.strokeStyle = '#fff'; c.lineWidth = 14; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
    if (m) { c.moveTo(x + 34, ty + 70); c.lineTo(x + 58, ty + 94); c.lineTo(x + 100, ty + 42); } else { c.moveTo(x + 42, ty + 42); c.lineTo(x + 90, ty + 90); c.moveTo(x + 90, ty + 42); c.lineTo(x + 42, ty + 90); }
    c.stroke(); c.restore();
    if (o.labels) { c.font = `26px ${FONT}`; c.textAlign = 'center'; c.fillStyle = 'rgba(251,243,220,.75)'; c.fillText(o.labels[i], x + tw / 2, ty + tw + 30); } });
  txt(c, o.gaLine, W / 2, 1036, 52, GOLD);
  txt(c, o.enLine, W / 2, 1100, 44, CREAM);
  let y = 1166;
  if (o.extra) { txt(c, o.extra, W / 2, y, 34, 'rgba(251,243,220,.85)', 960, false); y += 56; }
  if (o.county && o.county.n) {
    const cols = (o.county.cols && o.county.cols.length ? o.county.cols : [GOLD]).slice(0, 3), label = 'Playing for ' + o.county.n;
    c.font = `34px ${FONT}`; const tw2 = c.measureText(label).width, bw = 30 * cols.length, x = W / 2 - (tw2 + bw + 18) / 2;
    cols.forEach((h, i) => { c.fillStyle = h; c.fillRect(x + i * 30, y - 18, 30, 36); }); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; c.strokeRect(x, y - 18, bw, 36);
    c.textAlign = 'left'; c.fillStyle = CREAM; c.textBaseline = 'middle'; c.fillText(label, x + bw + 18, y + 2); y += 56;
  }
  txt(c, o.url || 'sportingbrain.com/ireland', W / 2, H - 112, 36, GOLD, 960, false);
  return cv;
}

export const cardBlob = cv => new Promise(r => cv.toBlob(r, 'image/png'));

// Share the image with the text where the phone supports it; otherwise copy the text and save the picture.
export async function shareCard(cv, name, text, url) {
  const full = url ? text + '\n' + url : text;
  let file = null; try { const b64 = cv.toDataURL('image/png').split(',')[1], bin = atob(b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); file = new File([u8], name, { type: 'image/png' }); } catch (_) {}
  const blob = file;
  if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], text: full, title: 'SportingBrain Ireland' }); return 'shared'; } catch (e) { if (e && e.name === 'AbortError') return 'cancel'; }
  }
  if (navigator.share) { try { await navigator.share({ text: full }); } catch (_) {} } else { try { await navigator.clipboard.writeText(full); } catch (_) {} }
  if (blob) saveCard(blob, name);
  return 'saved';
}
export function saveCard(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
