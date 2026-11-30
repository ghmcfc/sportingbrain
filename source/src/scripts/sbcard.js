// Score cards for every share button on the site: the share text becomes a 1080x1350 picture
// in the SportingBrain look (navy and gold; green and gold on Irish pages; purple on Kids Zone).
// Drawn synchronously so the phone's share sheet can open straight from the tap.
const THEMES = {
  sb: { bg: ['#0f1a33', '#10303f', '#0e4a45'], acc: '#f5b400', ink: '#ffffff', soft: 'rgba(255,255,255,.82)', title: "900 {s}px 'Big Shoulders Display', 'Arial Narrow', sans-serif", up: true, brand: 'SportingBrain', url: 'sportingbrain.com' },
  ie: { bg: ['#0f5a3b', '#0d4a31', '#0b3d2a'], acc: '#e8b931', ink: '#fbf3dc', soft: 'rgba(251,243,220,.85)', title: "{s}px 'Uncial Antiqua', Georgia, serif", up: false, brand: 'SportingBrain Éire', url: 'sportingbrain.com/ireland' },
  kids: { bg: ['#4b1fc4', '#7a2fd6', '#ff5c8a'], acc: '#ffd23f', ink: '#ffffff', soft: 'rgba(255,255,255,.88)', title: "900 {s}px 'Big Shoulders Display', 'Arial Narrow', sans-serif", up: true, brand: 'SportingBrain Kids Zone', url: 'sportingbrain.com/kids' },
};
const EMO = "'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif";
const URLRX = /(https?:\/\/\S+|sportingbrain\.com\S*)/gi;

try { if (/\/ireland(\/|\.html|$)/.test(location.pathname)) document.fonts.load("40px 'Uncial Antiqua'"); } catch (_) {}
function themeFor() { const p = location.pathname; return /\/ireland(\/|\.html|$)/.test(p) ? 'ie' : /\/kids(\/|\.html|$)/.test(p) ? 'kids' : 'sb'; }
function fitFont(c, tpl, t, size, max, min = 26) { c.font = tpl.replace('{s}', size); while (c.measureText(t).width > max && size > min) { size -= 2; c.font = tpl.replace('{s}', size); } return size; }
function line(c, t, x, y, tpl, size, col, max = 940, shadow = true) {
  fitFont(c, tpl, t, size, max); c.textAlign = 'center'; c.textBaseline = 'middle';
  if (shadow) { c.fillStyle = 'rgba(0,0,0,.3)'; c.fillText(t, x + 3, y + 4); }
  c.fillStyle = col; c.fillText(t, x, y);
}
function wrap(c, t, max) { const w = t.split(/\s+/), out = []; let cur = ''; for (const x of w) { const n = cur ? cur + ' ' + x : x; if (c.measureText(n).width > max && cur) { out.push(cur); cur = x; } else cur = n; } if (cur) out.push(cur); return out; }
const isGrid = s => { const t = s.replace(/\s/g, ''); return t.length > 0 && /^(\p{Extended_Pictographic}|️|‍|[🟩🟥🟨🟦🟪⬛⬜🟧🟫])+/u.test(t) && t.replace(/[\p{Extended_Pictographic}️‍🟩🟥🟨🟦🟪⬛⬜🟧🟫]/gu, '').length <= t.length * .6; };

export function drawScoreCard(text, opts = {}) {
  const T = THEMES[opts.theme || themeFor()], W = 1080, H = 1350;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const g = c.createLinearGradient(0, 0, W, H); T.bg.forEach((h, i) => g.addColorStop(i / (T.bg.length - 1), h)); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.globalAlpha = .05; c.fillStyle = '#fff'; for (let i = -H; i < W; i += 74) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 30, 0); c.lineTo(i + 30 + H, H); c.lineTo(i + H, H); c.fill(); } c.globalAlpha = 1;
  c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 3; c.strokeRect(40, 40, W - 80, H - 80);

  // parse the share text
  let rows = text.replace(URLRX, '').split('\n').map(s => s.trim()).filter(Boolean);
  let head = rows.shift() || 'SportingBrain';
  let kicker = T.brand;
  if (rows[0] && /^SportingBrain Éire/.test(rows[0])) kicker = rows.shift().replace(/^SportingBrain Éire\s*·\s*/, '');
  let title = head.replace(/^(🏟️\s*)?SportingBrain( Ireland)?\s*[·:]?\s*/, '').replace(/\s*·\s*Playing for .*$/, '') || head;
  const playing = (text.match(/Playing for ([^\n·.]+)/) || [])[1];
  const GR = /^((?:[\p{Extended_Pictographic}🟩🟥🟨🟦🟪⬛⬜🟧🟫]️?‍?\s?){2,})/u;
  const grids = [], rest = [];
  for (let r of rows) { r = r.replace(/\s*·\s*Playing for [^\n]*$/, '').trim(); const m = r.match(GR); if (m) { grids.push(m[1].trim()); r = r.slice(m[1].length).trim(); } r = r.replace(/^[·\-–]\s*/, ''); if (r && !/^(Can you beat|An féidir leat)/.test(r)) rest.push(r[0].toUpperCase() + r.slice(1)); }
  if (/^#\d/.test(title)) title = document.title.split(/[|:]/)[0].trim() + ' ' + title.replace(/\p{Extended_Pictographic}\uFE0F?/gu, '').replace(/\s+/g, ' ').trim();
  if (title.length > 40) { rest.unshift(title.replace(/^[^:]*:\s*/, '')); title = (title.split(':')[0] || document.title.split(/[|:]/)[0]).trim(); }
  const body = rest.join(' ');
  const sm = body.match(/(\d+)\s*\/\s*(\d+)/) || title.match(/\b(\d+)\s*\/\s*(\d+)/);
  let big = sm ? `${sm[1]}/${sm[2]}` : null, cap = '';
  if (!big) { const n = body.match(/(\d+)\s+(in a row|right|grounds?|points?|runs?|wickets?|goals?)/i) || body.match(/(?:in|Got it in)\s+(\d+)/i);
    if (n) { big = n[1]; cap = n[2] && isNaN(n[2]) ? n[2] : /in\s+\d/.test(n[0]) ? 'guesses' : ''; } }
  let restTxt = rest.map(r => (sm ? r.replace(/^\s*\d+\s*\/\s*\d+\s*/, '') : r).replace(/^[·\-–]\s*/, '')).filter(Boolean).map(r => r[0].toUpperCase() + r.slice(1));
  if (big && cap) restTxt = restTxt.map(r => r.replace(new RegExp('^\\s*' + big + '\\s+' + cap + '\\.?\\s*', 'i'), '').replace(/^(Got it )?in \d+\.?\s*/i, '')).filter(Boolean);

  // header
  c.font = "900 44px 'Big Shoulders Display', 'Arial Narrow', sans-serif";
  const bw = 78, bx = W / 2 - (bw + 16 + c.measureText(T.brand).width) / 2;
  c.fillStyle = T.acc; c.beginPath(); c.roundRect ? c.roundRect(bx, 92, bw, 60, 10) : c.rect(bx, 92, bw, 60); c.fill();
  c.fillStyle = T.bg[0]; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SB', bx + bw / 2, 124);
  c.fillStyle = T.ink; c.textAlign = 'left'; c.fillText(T.brand, bx + bw + 16, 124);
  let y = 205;
  if (kicker !== T.brand) { line(c, kicker, W / 2, y, T.title, 40, T.acc, 940, false); y += 70; }
  const tt = T.up ? title.toUpperCase() : title, tSize = fitFont(c, T.title, tt, 112, 960, 56);
  line(c, tt, W / 2, y + tSize * .45, T.title, tSize, T.ink); y += tSize + 40;

  // middle: measure, then centre between the title and the footer
  const blocks = [];
  if (big) blocks.push({ h: 360 + (cap ? 50 : 0), f: yy => { const cy = yy + 175, R = 165;
    c.beginPath(); c.arc(W / 2, cy, R + 12, 0, 7); c.fillStyle = T.acc; c.fill(); c.beginPath(); c.arc(W / 2, cy, R, 0, 7); c.fillStyle = T.bg[0]; c.fill();
    line(c, big, W / 2, cy + 6, "900 {s}px 'Big Shoulders Display', 'Arial Narrow', sans-serif", big.length > 4 ? 130 : 160, T.ink, 290);
    if (cap) line(c, cap.toUpperCase(), W / 2, cy + R + 48, "900 {s}px 'Big Shoulders Display', 'Arial Narrow', sans-serif", 44, T.acc, 600, false); } });
  grids.slice(0, 2).forEach(gr => blocks.push({ h: 130, f: yy => { fitFont(c, `{s}px ${EMO}`, gr, 100, 940, 36); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(gr, W / 2, yy + 60); } }));
  c.font = "500 42px 'Source Serif 4 Variable', Georgia, serif";
  const lines = restTxt.slice(0, 3).flatMap(r => wrap(c, r, 900).slice(0, 2)).slice(0, 4);
  if (lines.length) blocks.push({ txt: 1, h: lines.length * 58 + 20, f: yy => { c.font = "500 42px 'Source Serif 4 Variable', Georgia, serif"; c.fillStyle = T.soft; c.textAlign = 'center'; c.textBaseline = 'middle'; lines.forEach((l, i) => c.fillText(l, W / 2, yy + 30 + i * 58)); } });
  if (playing) blocks.push({ h: 70, f: yy => line(c, 'Playing for ' + playing.trim(), W / 2, yy + 35, "800 {s}px 'Big Shoulders Display', 'Arial Narrow', sans-serif", 46, T.acc, 900, false) });
  const avail = H - 280 - y; let total = blocks.reduce((a, b) => a + b.h + 24, -24);
  if (total > avail) { const i = blocks.findIndex(b => b.txt); if (i >= 0) { total -= blocks[i].h + 24; blocks.splice(i, 1); } }
  const top = y + Math.max(0, (avail - total) / 2);
  let yy = top; for (const b of blocks) { b.f(yy); yy += b.h + 24; }

  // footer
  line(c, opts.cta || (themeFor() === 'ie' ? 'An féidir leat é a shárú? Can you beat it?' : 'Can you beat it?'), W / 2, H - 190, T.title, 50, T.ink, 940);
  c.fillStyle = T.acc; const fw = 520; c.beginPath(); c.roundRect ? c.roundRect(W / 2 - fw / 2, H - 140, fw, 74, 14) : c.rect(W / 2 - fw / 2, H - 140, fw, 74); c.fill();
  line(c, T.url, W / 2, H - 101, "900 {s}px 'Big Shoulders Display', 'Arial Narrow', sans-serif", 44, T.bg[0], fw - 40, false);
  return cv;
}

// Canvas to a File without waiting, so navigator.share still counts as part of the tap.
export function canvasFile(cv, name = 'sportingbrain-score.png') {
  const b64 = cv.toDataURL('image/png').split(',')[1], bin = atob(b64), u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  return new File([u8], name, { type: 'image/png' });
}

// Try to share the picture with the text. Returns 'shared', 'cancel' or 'no' (caller falls back to text).
export async function shareWithCard(text, full, title, opts) {
  if (!navigator.share || !navigator.canShare) return 'no';
  let file; try { file = canvasFile(drawScoreCard(text, opts)); } catch (_) { return 'no'; }
  if (!navigator.canShare({ files: [file] })) return 'no';
  try { await navigator.share({ files: [file], text: full, title }); return 'shared'; }
  catch (e) { return e && e.name === 'AbortError' ? 'cancel' : 'no'; }
}
