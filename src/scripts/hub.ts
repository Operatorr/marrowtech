/* ============================================================
   marrowtech — hub page behaviors (vanilla port).
   Ported from design_system/ui_kits/hub/{index.html,Nav.jsx,
   Hero.jsx}: nav blur-on-scroll, the streaming hero headline,
   and view-gated entrance reveals. Respects reduced motion.
   ============================================================ */

const reduce = () =>
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- Nav: toggle .is-scrolled past 24px ---- */
function initNav() {
  const nav = document.querySelector<HTMLElement>('.hub-nav');
  if (!nav) return;
  const on = () => nav.classList.toggle('is-scrolled', window.scrollY > 24);
  on();
  window.addEventListener('scroll', on, { passive: true });
}

/* ---- Hero: stream the display headline char-by-char ---- */
function initHero() {
  const host = document.querySelector<HTMLElement>('[data-hero-title]');
  if (!host || reduce()) return;

  const lines = Array.from(host.querySelectorAll<HTMLElement>('.ln'));
  host.setAttribute('aria-label', lines.map((line) => line.textContent?.trim()).join(' '));
  const caret = document.createElement('i');
  caret.className = 'cr';

  // Keep the remaining text in the layout so wrapped lines don't move the buttons.
  lines.forEach((line, index) => {
    const text = line.textContent ?? '';
    const visible = document.createTextNode('');
    const pending = document.createElement('span');
    pending.className = 'pending';
    pending.textContent = text;
    line.replaceChildren(visible, pending);
    if (index === 0) pending.before(caret);

    let length = 0;
    const tick = () => {
      length++;
      visible.data = text.slice(0, length);
      pending.textContent = text.slice(length);
      if (length < text.length) {
        window.setTimeout(tick, Number(line.dataset.speed ?? 46));
      } else {
        pending.remove();
        const next = lines[index + 1];
        if (next) next.prepend(caret);
        else caret.remove();
      }
    };
    window.setTimeout(tick, Number(line.dataset.delay ?? 0));
  });
}

/* ---- Entrance reveals, gated on view ---- */
function initReveals() {
  if (reduce()) return;
  const selectors = [
    '.hub-section-head',
    '.hub-grid > *',
    '.hub-journal-grid > *',
    '.hub-blog-grid > *',
    '.hub-about-grid > *',
    '.hub-contact-inner',
  ];
  const els: HTMLElement[] = [];
  selectors.forEach((s) => document.querySelectorAll<HTMLElement>(s).forEach((el) => els.push(el)));
  if (!els.length) return;

  els.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = Math.min(i, 4) * 60 + 'ms';
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.16 });
  els.forEach((el) => io.observe(el));
}

function init() {
  initNav();
  initHero();
  initReveals();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
