/* ============================================================
   FUTURE ME — script.js
   Vanilla JS, no dependencies. State lives in localStorage.
   ============================================================ */

(() => {
  'use strict';

  const STORAGE_KEY = 'future-me:letters:v1';
  const THEME_KEY = 'future-me:theme';

  /* ---------- QUOTES ---------- */
  const QUOTES = [
    { text: "The future depends on what you do today.", who: "Mahatma Gandhi" },
    { text: "We are what we repeatedly do. Excellence, then, is not an act but a habit.", who: "Will Durant" },
    { text: "The best way to predict the future is to invent it.", who: "Alan Kay" },
    { text: "Yesterday I was clever, so I wanted to change the world. Today I am wise, so I am changing myself.", who: "Rumi" },
    { text: "Your time is limited, so don't waste it living someone else's life.", who: "Steve Jobs" },
    { text: "The only person you are destined to become is the person you decide to be.", who: "Ralph Waldo Emerson" },
    { text: "Do not wait to strike till the iron is hot, but make it hot by striking.", who: "William Butler Yeats" },
    { text: "What we plant in the soil of contemplation, we shall reap in the harvest of action.", who: "Meister Eckhart" },
    { text: "Hope is the thing with feathers that perches in the soul.", who: "Emily Dickinson" },
    { text: "I am not what happened to me, I am what I choose to become.", who: "Carl Jung" },
    { text: "Tomorrow belongs to those who can hear it coming.", who: "David Bowie" },
    { text: "The future starts today, not tomorrow.", who: "Pope John Paul II" },
    { text: "We do not remember days, we remember moments.", who: "Cesare Pavese" },
    { text: "What you seek is seeking you.", who: "Rumi" },
    { text: "And now we welcome the new year, full of things that have never been.", who: "Rainer Maria Rilke" },
  ];

  /* ---------- DOM ---------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const els = {
    form: $('#letterForm'),
    name: $('#name'),
    message: $('#message'),
    charCount: $('#charCount'),
    unlockDate: $('#unlockDate'),
    chips: $$('.chip'),
    letters: $('#letters'),
    emptyState: $('#emptyState'),
    archiveCount: $('#archiveCount'),
    filters: $$('.filter'),
    themeToggle: $('#themeToggle'),
    headerDate: $('#headerDate'),
    quote: $('#quote .qtext'),
    quoteAttr: $('#quoteAttr'),
    revealOverlay: $('#revealOverlay'),
    revealFrom: $('#revealFrom'),
    revealDate: $('#revealDate'),
    revealMessage: $('#revealMessage'),
    revealClose: $('#revealClose'),
    toast: $('#toast'),
    starfield: $('#starfield'),
  };

  /* ---------- STATE ---------- */
  let letters = loadLetters();
  let currentFilter = 'all';
  let countdownTimer = null;

  /* ---------- STORAGE ---------- */
  function loadLetters() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.warn('Failed to load letters:', e);
      return [];
    }
  }

  function saveLetters() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(letters));
    } catch (e) {
      showToast('Storage unavailable');
      console.error(e);
    }
  }

  /* ---------- THEME ---------- */
  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    const prefers = window.matchMedia('(prefers-color-scheme: light)').matches;
    const theme = saved || (prefers ? 'light' : 'dark');
    document.documentElement.setAttribute('data-theme', theme);
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(THEME_KEY, next);
  }

  /* ---------- HEADER DATE ---------- */
  function updateHeaderDate() {
    const now = new Date();
    const formatted = now.toLocaleDateString('en-US', {
      month: 'long', day: 'numeric', year: 'numeric'
    });
    els.headerDate.textContent = formatted;
  }

  /* ---------- STARFIELD ---------- */
  function buildStarfield() {
    const count = window.innerWidth < 720 ? 50 : 110;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const star = document.createElement('span');
      const sizeRoll = Math.random();
      if (sizeRoll < 0.65) star.className = 'star tiny';
      else if (sizeRoll < 0.9) star.className = 'star';
      else star.className = 'star large';
      star.style.left = (Math.random() * 100) + '%';
      star.style.top = (Math.random() * 100) + '%';
      star.style.setProperty('--dur', (2 + Math.random() * 5) + 's');
      star.style.setProperty('--delay', (Math.random() * 6) + 's');
      star.style.setProperty('--peak', (0.4 + Math.random() * 0.6).toFixed(2));
      frag.appendChild(star);
    }
    els.starfield.appendChild(frag);
  }

  /* ---------- QUOTES ROTATION ---------- */
  function pickQuote() {
    return QUOTES[Math.floor(Math.random() * QUOTES.length)];
  }

  function showQuote(q) {
    els.quote.style.opacity = '0';
    els.quoteAttr.style.opacity = '0';
    setTimeout(() => {
      els.quote.textContent = q.text;
      els.quoteAttr.textContent = '— ' + q.who;
      els.quote.style.opacity = '1';
      els.quoteAttr.style.opacity = '1';
    }, 400);
  }

  function initQuotes() {
    const first = pickQuote();
    els.quote.textContent = first.text;
    els.quoteAttr.textContent = '— ' + first.who;
    setInterval(() => showQuote(pickQuote()), 9000);
  }

  /* ---------- DATETIME INPUT DEFAULT ---------- */
  function setDefaultDate() {
    const now = new Date();
    now.setDate(now.getDate() + 30);
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    els.unlockDate.value = now.toISOString().slice(0, 16);
    const min = new Date();
    min.setMinutes(min.getMinutes() - min.getTimezoneOffset() + 5);
    els.unlockDate.min = min.toISOString().slice(0, 16);
  }

  /* ---------- QUICK PICKS ---------- */
  function bindChips() {
    els.chips.forEach(chip => {
      chip.addEventListener('click', () => {
        const days = parseInt(chip.dataset.days, 10);
        const date = new Date();
        date.setDate(date.getDate() + days);
        date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
        els.unlockDate.value = date.toISOString().slice(0, 16);
        els.chips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
      });
    });
    els.unlockDate.addEventListener('input', () => {
      els.chips.forEach(c => c.classList.remove('active'));
    });
  }

  /* ---------- CHAR COUNT ---------- */
  function bindCharCount() {
    const update = () => {
      const len = els.message.value.length;
      els.charCount.textContent = `${len} / 2000`;
      els.charCount.style.color = len > 1800 ? 'var(--rose)' : '';
    };
    els.message.addEventListener('input', update);
    update();
  }

  /* ---------- FORM SUBMIT ---------- */
  function bindForm() {
    els.form.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = els.name.value.trim();
      const message = els.message.value.trim();
      const dateStr = els.unlockDate.value;

      if (!name || !message || !dateStr) {
        showToast('All fields are required');
        return;
      }

      const unlockAt = new Date(dateStr).getTime();
      const now = Date.now();

      if (Number.isNaN(unlockAt)) {
        showToast('Invalid date');
        return;
      }

      if (unlockAt <= now) {
        showToast('Choose a moment in the future');
        return;
      }

      const letter = {
        id: 'L-' + now.toString(36) + '-' + Math.random().toString(36).slice(2, 6),
        name,
        message,
        createdAt: now,
        unlockAt,
      };

      letters.unshift(letter);
      saveLetters();
      renderLetters();

      els.form.reset();
      setDefaultDate();
      els.charCount.textContent = '0 / 2000';

      showToast('Letter sealed ✦');

      setTimeout(() => {
        const card = document.querySelector(`[data-id="${letter.id}"]`);
        if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 200);
    });
  }

  /* ---------- TIME FORMATTING ---------- */
  function timeParts(ms) {
    if (ms <= 0) return { d: 0, h: 0, m: 0, s: 0, done: true };
    const totalSec = Math.floor(ms / 1000);
    return {
      d: Math.floor(totalSec / 86400),
      h: Math.floor((totalSec % 86400) / 3600),
      m: Math.floor((totalSec % 3600) / 60),
      s: totalSec % 60,
      done: false,
    };
  }

  function pad(n) { return String(n).padStart(2, '0'); }

  function formatDateLong(ts) {
    return new Date(ts).toLocaleString('en-US', {
      weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
      hour: 'numeric', minute: '2-digit',
    });
  }

  function formatDateShort(ts) {
    return new Date(ts).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    });
  }

  /* ---------- RENDER ---------- */
  function renderLetters() {
    const filtered = letters.filter(l => {
      if (currentFilter === 'sealed') return l.unlockAt > Date.now();
      if (currentFilter === 'opened') return l.unlockAt <= Date.now();
      return true;
    });

    if (letters.length === 0) {
      els.letters.innerHTML = '';
      els.emptyState.classList.remove('hidden');
    } else {
      els.emptyState.classList.add('hidden');
    }

    els.letters.innerHTML = filtered.map((l, i) => cardHTML(l, i)).join('');
    bindCardActions();
    updateCountdowns();

    const total = letters.length;
    const sealed = letters.filter(l => l.unlockAt > Date.now()).length;
    if (total === 0) {
      els.archiveCount.textContent = 'No letters yet';
    } else {
      els.archiveCount.textContent =
        `${total} letter${total === 1 ? '' : 's'} · ${sealed} still sealed`;
    }
  }

  function cardHTML(letter, idx) {
    const now = Date.now();
    const total = letter.unlockAt - letter.createdAt;
    const remaining = letter.unlockAt - now;
    const progress = Math.min(100, Math.max(0, ((total - remaining) / total) * 100));
    const isUnlocked = remaining <= 0;
    const t = timeParts(remaining);

    return `
      <article class="letter-card ${isUnlocked ? 'unlocked' : ''}"
               data-id="${letter.id}"
               data-unlock="${letter.unlockAt}"
               data-created="${letter.createdAt}"
               style="--card-delay: ${idx * 0.06}s">
        <div class="seal-row">
          <div class="wax-seal ${isUnlocked ? 'opened' : ''}"></div>
          <div class="letter-meta">
            <div class="letter-from">${escapeHTML(letter.name)}</div>
            <div class="letter-status ${isUnlocked ? 'unlocked' : ''}">
              ${isUnlocked ? '✦ Ready to open' : 'Sealed'}
            </div>
          </div>
        </div>

        <div class="countdown" aria-hidden="${isUnlocked}">
          <div class="unit"><div class="unit-value" data-u="d">${pad(t.d)}</div><span class="unit-label">Days</span></div>
          <div class="unit"><div class="unit-value" data-u="h">${pad(t.h)}</div><span class="unit-label">Hours</span></div>
          <div class="unit"><div class="unit-value" data-u="m">${pad(t.m)}</div><span class="unit-label">Min</span></div>
          <div class="unit"><div class="unit-value" data-u="s">${pad(t.s)}</div><span class="unit-label">Sec</span></div>
        </div>

        <div class="ready-pulse">A letter awaits you</div>

        <div class="progress-track" aria-hidden="${isUnlocked}">
          <div class="progress-fill" style="width: ${progress.toFixed(2)}%"></div>
        </div>

        <div class="unlock-date">
          <span>Opens</span>
          <span>${formatDateShort(letter.unlockAt)}</span>
        </div>

        <div class="card-actions">
          ${isUnlocked
            ? `<button class="card-btn primary" data-action="open">Open letter</button>`
            : `<button class="card-btn" data-action="preview" disabled style="opacity:.5;cursor:not-allowed">Still sealed</button>`}
          <button class="card-btn danger" data-action="delete">Discard</button>
        </div>
      </article>
    `;
  }

  function escapeHTML(s) {
    const div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  /* ---------- CARD ACTIONS ---------- */
  function bindCardActions() {
    $$('.letter-card').forEach(card => {
      const id = card.dataset.id;
      card.querySelectorAll('[data-action]').forEach(btn => {
        btn.addEventListener('click', () => {
          const action = btn.dataset.action;
          if (action === 'open') openLetter(id);
          else if (action === 'delete') deleteLetter(id);
        });
      });
    });
  }

  function openLetter(id) {
    const letter = letters.find(l => l.id === id);
    if (!letter) return;
    if (letter.unlockAt > Date.now()) {
      showToast('This letter is still sealed');
      return;
    }
    els.revealFrom.textContent = letter.name;
    els.revealDate.textContent = 'Written ' + formatDateShort(letter.createdAt)
      + ' · Opened ' + formatDateShort(Date.now());
    els.revealMessage.textContent = letter.message;
    els.revealOverlay.classList.add('active');
    els.revealOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeReveal() {
    els.revealOverlay.classList.remove('active');
    els.revealOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function deleteLetter(id) {
    const letter = letters.find(l => l.id === id);
    if (!letter) return;
    const confirmed = confirm(`Discard the letter from ${letter.name}? This cannot be undone.`);
    if (!confirmed) return;
    letters = letters.filter(l => l.id !== id);
    saveLetters();
    renderLetters();
    showToast('Letter discarded');
  }

  /* ---------- COUNTDOWN LOOP ---------- */
  function updateCountdowns() {
    const now = Date.now();
    let anyJustUnlocked = false;

    $$('.letter-card').forEach(card => {
      const unlockAt = parseInt(card.dataset.unlock, 10);
      const createdAt = parseInt(card.dataset.created, 10);
      const remaining = unlockAt - now;
      const wasUnlocked = card.classList.contains('unlocked');

      if (remaining <= 0) {
        if (!wasUnlocked) {
          card.classList.add('unlocked');
          card.querySelector('.wax-seal')?.classList.add('opened');
          const statusEl = card.querySelector('.letter-status');
          if (statusEl) {
            statusEl.classList.add('unlocked');
            statusEl.textContent = '✦ Ready to open';
          }
          const actions = card.querySelector('.card-actions');
          if (actions) {
            const id = card.dataset.id;
            const danger = actions.querySelector('.danger');
            actions.innerHTML = `
              <button class="card-btn primary" data-action="open">Open letter</button>
            `;
            actions.appendChild(danger);
            actions.querySelector('[data-action="open"]').addEventListener('click', () => openLetter(id));
          }
          anyJustUnlocked = true;
        }
        return;
      }

      const t = timeParts(remaining);
      const d = card.querySelector('[data-u="d"]');
      const h = card.querySelector('[data-u="h"]');
      const m = card.querySelector('[data-u="m"]');
      const s = card.querySelector('[data-u="s"]');
      if (d) d.textContent = pad(t.d);
      if (h) h.textContent = pad(t.h);
      if (m) m.textContent = pad(t.m);
      if (s) s.textContent = pad(t.s);

      const total = unlockAt - createdAt;
      const progress = Math.min(100, Math.max(0, ((total - remaining) / total) * 100));
      const fill = card.querySelector('.progress-fill');
      if (fill) fill.style.width = progress.toFixed(2) + '%';
    });

    if (anyJustUnlocked) {
      const total = letters.length;
      const sealed = letters.filter(l => l.unlockAt > now).length;
      els.archiveCount.textContent =
        `${total} letter${total === 1 ? '' : 's'} · ${sealed} still sealed`;
      showToast('A letter is ready ✦');
    }
  }

  function startCountdownLoop() {
    if (countdownTimer) clearInterval(countdownTimer);
    countdownTimer = setInterval(updateCountdowns, 1000);
  }

  /* ---------- FILTERS ---------- */
  function bindFilters() {
    els.filters.forEach(btn => {
      btn.addEventListener('click', () => {
        els.filters.forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        currentFilter = btn.dataset.filter;
        renderLetters();
      });
    });
  }

  /* ---------- TOAST ---------- */
  let toastTimer = null;
  function showToast(text) {
    els.toast.textContent = text;
    els.toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.remove('show');
    }, 2600);
  }

  /* ---------- REVEAL OVERLAY ---------- */
  function bindReveal() {
    els.revealClose.addEventListener('click', closeReveal);
    els.revealOverlay.addEventListener('click', (e) => {
      if (e.target === els.revealOverlay) closeReveal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && els.revealOverlay.classList.contains('active')) {
        closeReveal();
      }
    });
  }

  /* ---------- THEME TOGGLE ---------- */
  function bindThemeToggle() {
    els.themeToggle.addEventListener('click', toggleTheme);
  }

  /* ---------- INIT ---------- */
  function init() {
    initTheme();
    updateHeaderDate();
    buildStarfield();
    initQuotes();
    setDefaultDate();
    bindChips();
    bindCharCount();
    bindForm();
    bindFilters();
    bindReveal();
    bindThemeToggle();
    renderLetters();
    startCountdownLoop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
