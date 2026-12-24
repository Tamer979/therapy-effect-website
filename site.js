// Where all three website forms send their messages. To change it, replace this one link.
const FORM_LINK = 'https://formspree.io/f/xoewponk';

// Mobile menu
document.querySelectorAll('[aria-controls="site-menu"]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', open);
    document.getElementById('site-menu').classList.toggle('hidden', !open);
    btn.querySelector('.sr-only').textContent = open ? 'Close menu' : 'Open menu';
  });
});

const LABELS = { name: 'Name', email: 'email', phone: 'Phone', method: 'Preferred contact', category: 'Inquiry',
  time: 'Preferred time', organization: 'Organization', role: 'Role', interpreter: 'Interpreter requested',
  language: 'Language', dialect: 'Dialect', message: 'Message' };

document.querySelectorAll('main form, #main form').forEach((form) => {
  const button = form.querySelector('[type="submit"]');
  const status = document.createElement('p');
  status.className = 'form-status';
  status.setAttribute('role', 'status');
  button.after(status);
  // Spam trap: people never see it, and Formspree drops messages that fill it in.
  button.insertAdjacentHTML('beforebegin', '<input type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true" style="display:none">');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (button.disabled) return;
    const data = new FormData(form);
    const message = new FormData();
    message.set('_subject', `Website: ${form.querySelector('h2').textContent} (${data.get('category') || 'general'})`);
    message.set('_gotcha', data.get('_gotcha'));
    Object.entries(LABELS).forEach(([k, label]) => {
      const v = String(data.get(k) || '').trim();
      if (v) message.set(label, v);
    });
    button.disabled = true;
    status.textContent = 'Sending…';
    try {
      const res = await fetch(FORM_LINK, { method: 'POST', body: message, headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw new Error(`Formspree ${res.status}`);
      form.reset();
      status.textContent = 'Thank you. Your message was sent.';
    } catch (err) {
      console.error(err);
      status.innerHTML = 'Sorry, we couldn’t confirm your message was sent. Please email <a href="mailto:info@thetherapyeffect.ca">info@thetherapyeffect.ca</a> or call <a href="tel:+14375451397">(437) 545-1397</a>.';
    }
    button.disabled = false;
  });
});

// Phone sticky booking bar: show it only when no other booking button is on screen,
// so the visitor never sees two "Book" buttons at once.
(() => {
  const bar = document.querySelector('.fixed.inset-x-0.bottom-0');
  if (!bar || !('IntersectionObserver' in window)) return;
  const onScreen = new Set();
  const update = () => bar.classList.toggle('cta-away', onScreen.size > 0);
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? onScreen.add(e.target) : onScreen.delete(e.target)));
    update();
  });
  document.querySelectorAll('a.btn[href*="janeapp"]').forEach((b) => { if (!bar.contains(b)) io.observe(b); });
})();
