const INTRO_KEY = 'wunian-intro-seen';

function introSeen() {
  try { return localStorage.getItem(INTRO_KEY) === '1'; } catch { return false; }
}

function markIntroSeen() {
  try { localStorage.setItem(INTRO_KEY, '1'); } catch {}
}

// Homepage covers: still until hovered, then a fast preview GIF fades in over it.
function hoverMotion(img) {
  const link = img.closest('a');
  const motion = document.createElement('img');
  motion.className = 'motion';
  motion.alt = '';
  motion.setAttribute('aria-hidden', 'true');
  motion.src = img.dataset.motion;
  link.appendChild(motion);
  let n = 0;
  link.addEventListener('mouseenter', () => {
    motion.src = img.dataset.motion + '#' + (n++);
    link.classList.add('playing');
  });
  link.addEventListener('mouseleave', () => link.classList.remove('playing'));
}

document.addEventListener('DOMContentLoaded', () => {
  if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
    document.querySelectorAll('img[data-motion]').forEach(hoverMotion);
  }


  const unian = document.querySelector('.unian');
  if (unian) {
    const intro = document.querySelector('.intro');
    const nav   = intro.querySelector('nav');
    const newest = intro.querySelector('.newest');

    if (introSeen()) {
      intro.classList.add('skip');
      unian.classList.add('visible');
      nav.classList.add('visible');
      if (newest) newest.classList.add('visible');
    } else {
      setTimeout(() => {
        unian.classList.add('visible');
        markIntroSeen();
        setTimeout(() => {
          nav.classList.add('visible');
          if (newest) newest.classList.add('visible');
        }, 1800);
      }, 1200);
    }
  }

  const wNav = document.getElementById('wNav');
  if (wNav) {
    const btn = wNav.querySelector('.w-btn');
    const setOpen = open => {
      wNav.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open);
    };

    let closeTimer;
    let pointerType = '';

    const cancelClose = () => clearTimeout(closeTimer);
    const closeSoon = () => {
      cancelClose();
      closeTimer = setTimeout(() => setOpen(false), 80);
    };

    // the mask and strip are pseudo-elements, so hovering them targets wNav itself
    wNav.addEventListener('pointerover', e => {
      if (e.pointerType !== 'mouse') return;
      if (e.target === wNav) return closeSoon();
      cancelClose();
      if (e.target === btn) setOpen(true);
    });
    wNav.addEventListener('pointerleave', e => {
      if (e.pointerType === 'mouse') closeSoon();
    });

    btn.addEventListener('pointerdown', e => { pointerType = e.pointerType; });
    btn.addEventListener('click', e => {
      const touched = pointerType === 'touch' || pointerType === 'pen';
      pointerType = '';
      if (touched && !wNav.classList.contains('open')) {
        e.preventDefault();
        setOpen(true);
      }
    });

    wNav.addEventListener('focusin', e => {
      if (e.target.matches(':focus-visible')) setOpen(true);
    });
    wNav.addEventListener('focusout', e => {
      if (e.relatedTarget && !wNav.contains(e.relatedTarget)) setOpen(false);
    });
    document.addEventListener('click', e => {
      if (e.target === wNav || !wNav.contains(e.target)) setOpen(false);
    });
    window.addEventListener('pageshow', e => { if (e.persisted) setOpen(false); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && wNav.classList.contains('open')) {
        btn.focus();
        setOpen(false);
      }
    });
  }
});

// ── Click tracking (GoatCounter events, no cookies) ──
// Each click is counted as an event named after where it happened and where it goes.
function trackEvent(name) {
  if (window.goatcounter && window.goatcounter.count) {
    window.goatcounter.count({ path: name, title: name, event: true });
  }
}

function pagePath(url) {
  return url.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '') || '/';
}

document.addEventListener('click', e => {
  const play = e.target.closest('#playBtn');
  if (play) {
    if (play.textContent.trim() === 'Play') {
      const track = document.querySelector('.track-item.active');
      trackEvent('audio: ' + (track ? track.dataset.src.split('/').pop() : 'play'));
    }
    return;
  }

  const a = e.target.closest('a[href]');
  if (!a) return;
  const url = new URL(a.href, location.href);
  const to = url.host === location.host ? pagePath(url) : url.host + url.pathname;
  let where = 'link';
  if (a.closest('.newest')) where = 'home cover';
  else if (a.closest('.intro nav')) where = 'home nav';
  else if (a.closest('.w-nav')) where = 'w menu';
  else if (url.host !== location.host) where = 'outbound';
  else if (a.closest('.article-list')) where = 'list';
  else if (a.closest('.reading-nav')) where = 'next/prev';
  trackEvent(where + ': ' + pagePath(location) + ' → ' + to);
}, true);
