// Keep the footer year current without a rebuild.
document.querySelectorAll('[data-year]').forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});

// Theme toggle: a "Light theme" switch. The initial theme is set before first
// paint by the inline script in index.html; this keeps the button in sync and
// remembers the Visitor's choice when storage is available.
document.querySelectorAll('[data-theme-toggle]').forEach((toggle) => {
  const root = document.documentElement;
  const sync = () => toggle.setAttribute('aria-pressed', String(root.dataset.theme === 'light'));

  sync();
  toggle.addEventListener('click', () => {
    const theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = theme;
    sync();
    try {
      localStorage.setItem('theme', theme);
    } catch (e) {
      // Storage unavailable (private mode, blocked): the toggle still works for this visit.
    }
  });
});
