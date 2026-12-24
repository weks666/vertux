const LEAD_URL = INTAKE_BASE + '/lead';
// ===== LEAD SEND =====
async function sendLead(data) {
  const res = await fetch(LEAD_URL, {
    signal: AbortSignal.timeout?.(18000),
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...data, url: location.href, ts: new Date().toISOString() })
  });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}

const messages = {
  sending: ['Отправляем заявку…', 'Sending…'],
  success: ['Спасибо! Мы свяжемся с вами в течение дня.', 'Thank you! We will get in touch within a day.'],
  error: ['Заявка не отправлена. Попробуйте ещё раз или напишите нам в Telegram.', 'Could not send. Please retry or message us on Telegram.']
};
function formStatus(state) {
  byId('cfResult').dataset.state = state;
  byId('cfResult').textContent = state ? copy(...messages[state]) : '';
}
document.addEventListener('studio-language', () => {
  formStatus(byId('cfResult').dataset.state || '');
});

const menuToggle = byId('menuToggle');
function setMenu(show) {
  menuToggle.setAttribute('aria-expanded', show);
  byId('menu').classList.toggle('open', show);
}
menuToggle.addEventListener('click', () => setMenu(!byId('menu').classList.contains('open')));
document.addEventListener('click', event => {
  if (!menuToggle.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!byId('nav').contains(event.target)) setMenu(false);
});
matchMedia('(max-width: 960px)').addEventListener('change', () => setMenu(false));

// Compare the schematic and the actual site. Native input handles touch and arrow keys.
const compare = byId('compare');
compare.addEventListener('input', () => {
  compare.parentElement.style.setProperty('--split', compare.value + '%');
});

const contact = byId('contactForm');
document.querySelectorAll('[data-service]').forEach(link => {
  link.addEventListener('click', () => { contact.elements.service.value = link.dataset.service; });
});
contact.addEventListener('submit', async event => {
  event.preventDefault();
  const button = contact.querySelector('button[type=submit]');
  if (button.disabled) return;
  const data = Object.fromEntries(new FormData(contact));
  button.disabled = true;
  formStatus('sending');
  try {
    const result = await sendLead({ ...data, source: 'portfolio-form' });
    if (result.ok !== true) throw new Error('Rejected');
    contact.reset();
    formStatus('success');
  } catch {
    formStatus('error');
  } finally {
    button.disabled = false;
  }
});

document.addEventListener('keydown', event => {
  if (event.key==='Escape' && byId('menu').classList.contains('open')) {
    setMenu(false);
    menuToggle.focus();
  }
});

// Concepts — motion adapted from https://21st.dev/@ravikatiyar162/components/hero-3
(function conceptGallery() {
  const row = document.querySelector('.concept-row');
  if (!row || !window.ResizeObserver || !window.IntersectionObserver) return;
  const cards = [...row.children];
  const controls = row.nextElementSibling;
  const play = controls.querySelector('[data-play]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = { pixelsPerSecond: 34, resumeDelay: 1100, brakeMs: 105, accelerateMs: 430 };
  let center = 1, stride, inset, target = null, velocity = 0;
  let visible = false, hovered = false, paused = false, reading = false, keyboard = false;
  let pointer, preventClick = false, frame = 0, last = 0, timer = 0;

  // Each link crosses the seam only when well outside the mask. Keep the position in
  // card units so that the same picture stays in view through a resize or rotation.
  function paint() {
    const n = cards.length;
    center = (center % n + n) % n;
    cards.forEach((card, i) => {
      const offset = i - center - n * Math.round((i - center) / n);
      card.style.transform = 'translate3d(' + (inset + offset * stride) + 'px,0,0)';
    });
  }
  function measure() {
    const width = cards[0].getBoundingClientRect().width;
    stride = width + parseFloat(getComputedStyle(row).columnGap);
    inset = (row.clientWidth - width) / 2;
    paint();
  }
  function tick(now) {
    frame = 0;
    const dt = last ? Math.min(50, now - last) : 16;
    last = now;
    if (target !== null) {
      const delta = target - center - cards.length * Math.round((target - center) / cards.length);
      if (reduce.matches || Math.abs(delta * stride) < 0.4) {
        center = target;
        target = null;
      } else center += delta * (1 - Math.exp(-dt / 105));
    } else {
      const auto = !(hovered || paused || keyboard || reading || timer || reduce.matches);
      const desired = auto ? motion.pixelsPerSecond : 0;
      velocity += (desired - velocity) * (1 - Math.exp(-dt / (auto ? motion.accelerateMs : motion.brakeMs)));
      if (!auto && Math.abs(velocity) < .25) { velocity = 0; last = 0; return; }
      center -= velocity * dt / (1000 * stride);
    }
    paint();
    wake();
  }
  function wake() {
    if (visible && !document.hidden && !pointer && !frame) frame = requestAnimationFrame(tick);
  }
  function stop() {
    cancelAnimationFrame(frame);
    last = frame = velocity = 0;
  }
  function resumeLater() {
    clearTimeout(timer);
    timer = setTimeout(() => { timer = 0; wake(); }, motion.resumeDelay);
  }
  function step(direction) {
    velocity = 0;
    target = Math.round(target ?? center) + direction;
    row.querySelector('details[open]')?.removeAttribute('open');
    resumeLater();
    wake();
  }
  controls.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => step(Number(button.dataset.step)));
  });
  play.addEventListener('click', () => {
    paused = !paused;
    play.setAttribute('aria-pressed', String(paused));
    wake();
  });
  row.addEventListener('focusin', event => {
    if (pointer || !event.target.matches(':focus-visible')) return;
    keyboard = true;
    stop();
    target = null;
    center = cards.indexOf(event.target.closest('.concept-card'));
    paint();
  });
  row.addEventListener('focusout', event => {
    if (!row.contains(event.relatedTarget)) { keyboard = false; wake(); }
  });
  row.addEventListener('toggle', event => {
    if (!event.target.matches('details')) return;
    reading = !!row.querySelector('details[open]');
    if (event.target.open) {
      target = cards.indexOf(event.target.closest('.concept-card'));
      velocity = 0;
    }
    wake();
  }, true);
  // Scrolling the section under a stationary mouse should not stop the gallery.
  row.addEventListener('pointermove', event => {
    if (!hovered && event.pointerType === 'mouse') {
      hovered = true;
      wake();
    }
  });
  row.addEventListener('pointerleave', event => {
    hovered = false;
    if (pointer?.id === event.pointerId && !pointer.drag) end(event);
    wake();
  });
  row.addEventListener('dragstart', event => event.preventDefault());
  row.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    keyboard = preventClick = false;
    stop();
    target = null;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, center, drag: false };
  });
  row.addEventListener('pointermove', event => {
    if (pointer?.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x;
    if (!pointer.drag) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(event.clientY - pointer.y)) return;
      pointer.drag = true;
      row.setPointerCapture(event.pointerId);
      row.classList.add('is-dragging');
      row.querySelector('details[open]')?.removeAttribute('open');
    }
    center = pointer.center - dx / stride;
    paint();
  });
  function end(event) {
    if (pointer?.id !== event.pointerId) return;
    // Touch transfers implicit capture from the link to the row after the drag threshold.
    if (event.type === 'lostpointercapture' && event.target !== row) return;
    preventClick = pointer.drag;
    row.classList.remove('is-dragging');
    pointer = null;
    resumeLater();
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) row.addEventListener(type, end);
  row.addEventListener('click', event => {
    if (preventClick && event.detail) { event.preventDefault(); event.stopPropagation(); }
    preventClick = false;
  }, true);
  row.classList.add('is-ready');
  measure();
  const sizing = new ResizeObserver(measure);
  sizing.observe(row);
  sizing.observe(cards[0]);
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    row.querySelectorAll('img').forEach(img => { img.loading = 'eager'; });
    observer.disconnect();
  }, {rootMargin: '550px'}).observe(row);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake(); else stop();
  }).observe(row);
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : wake());
  reduce.addEventListener('change', () => { stop(); wake(); });
})();
