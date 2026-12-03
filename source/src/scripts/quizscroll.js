// Keeps every quiz in view without manual scrolling.
// 1) After you answer, if a "Next" button (or score button) appears below the screen, it glides into view.
// 2) After you press Next, the new question is brought back to the top of the screen if it is out of view.
// Works on every game page without per-page code: it watches for Next-style controls appearing after a tap.
const NEXT_TEXT = /^(next\b|see (how you did|my score|your score|my result|results?)|next question|next round|next clue|next player|next case|next ground)/i;
const NEXT_SEL = '#nx,[data-hn],.next3,.hook-next,.cii-next,.res-next';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const behavior = reduce ? 'auto' : 'smooth';

function headerH() {
  const h = document.querySelector('header.top');
  return h && getComputedStyle(h).position === 'sticky' ? h.getBoundingClientRect().height : 0;
}
function setPad() { document.documentElement.style.scrollPaddingTop = (headerH() + 12) + 'px'; }
setPad();
addEventListener('resize', setPad);

const visible = el => !!el && el.isConnected && !el.hidden && el.offsetParent !== null && el.getClientRects().length > 0;
const isNext = el => el.matches(NEXT_SEL) || (el.tagName === 'BUTTON' && NEXT_TEXT.test((el.textContent || '').trim()));
const nextControls = root => [...root.querySelectorAll('button,' + NEXT_SEL)].filter(el => visible(el) && isNext(el));

let snapshot = null;

// Capture phase: record what was on screen before the page's own click handler runs.
document.addEventListener('click', e => {
  const b = e.target.closest('button,[role=button],.opt');
  const main = document.getElementById('main') || document.querySelector('main');
  if (!b || !main || !main.contains(b)) { snapshot = null; return; }
  const ancestors = [];
  for (let n = b.parentElement; n && n !== main && n !== document.body; n = n.parentElement) ancestors.push(n);
  snapshot = { btn: b, wasNext: isNext(b), before: new Set(nextControls(main)), ancestors, main, y: scrollY };
}, true);

document.addEventListener('click', () => {
  const s = snapshot; snapshot = null;
  if (!s) return;
  let done = false;
  const check = (last) => {
    if (done) return;
    const top = headerH();
    if (s.wasNext) {
      // New question rendered: find the nearest container that survived the re-render.
      const box = s.ancestors.find(a => a.isConnected && a.getBoundingClientRect().height > 80) || s.main;
      const r = box.getBoundingClientRect();
      if (r.top < top || r.top > innerHeight * 0.55) { box.scrollIntoView({ block: 'start', behavior }); done = true; }
      return;
    }
    // Answer given: a Next/score control that has just appeared and sits below the screen.
    const fresh = nextControls(s.main).filter(el => !s.before.has(el) && el !== s.btn);
    if (!fresh.length) {
      // List-style quizzes (all questions on one page): glide to the next unanswered question.
      if (!last || !s.btn.disabled) return;
      const item = s.ancestors.find(a => a.isConnected && a.nextElementSibling && a.nextElementSibling.tagName === a.tagName && a.className && a.nextElementSibling.className.split(' ')[0] === a.className.split(' ')[0]);
      if (!item) return;
      let nx = item.nextElementSibling;
      while (nx && !nx.querySelector('button:not([disabled])')) nx = nx.nextElementSibling;
      if (!nx) { done = true; return; }
      const r = nx.getBoundingClientRect();
      if (r.top > innerHeight - 140 || r.top < top) nx.scrollIntoView({ block: 'start', behavior });
      done = true;
      return;
    }
    const el = fresh[0];
    const r = el.getBoundingClientRect();
    if (r.top < top) el.scrollIntoView({ block: 'center', behavior });
    else if (r.bottom > innerHeight - 8) window.scrollBy({ top: r.bottom - innerHeight + 24, behavior });
    done = true;
  };
  // Pages reveal feedback at different speeds (instantly, or after a short animation).
  [60, 350, 950].forEach(t => setTimeout(() => check(false), t));
  setTimeout(() => check(true), 1300);
});
