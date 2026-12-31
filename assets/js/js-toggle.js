// Select elements once
const body = document.body;
const switcher = document.querySelector('.js-toggle');

// ────────────────────────────────────────────────
// 1. Function to apply dark mode (both classes & toggle state)
function setDarkMode(isDark) {
  if (isDark) {
    body.classList.add('dark-mode');
    switcher?.classList.add('js-toggle--checked');
  } else {
    body.classList.remove('dark-mode');
    switcher?.classList.remove('js-toggle--checked');
  }
}

// ────────────────────────────────────────────────
// 2. Handle manual toggle click
switcher?.addEventListener('click', () => {
  const willBeDark = !body.classList.contains('dark-mode');

  setDarkMode(willBeDark);

  // Save / remove preference
  if (willBeDark) {
    localStorage.setItem('darkMode', 'true');
  } else {
    localStorage.setItem('darkMode', 'false');
    // You can also use removeItem() — both work
    // localStorage.removeItem('darkMode');
  }

  // Optional: visual feedback
  switcher.classList.add('js-toggle--focus');
  setTimeout(() => switcher.classList.remove('js-toggle--focus'), 300);
});

// ────────────────────────────────────────────────
// 3. Decide initial state (most important part)
const saved = localStorage.getItem('darkMode');

if (saved !== null) {
  // User has made a choice before → respect it
  setDarkMode(saved === 'true');
} else {
  // First time visitor → follow system preference
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  setDarkMode(prefersDark);
}

// ────────────────────────────────────────────────
// 4. Optional: listen for system dark mode change (nice to have)
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
  // Only react if user has NOT set an explicit preference
  if (localStorage.getItem('darkMode') === null) {
    setDarkMode(e.matches);
  }
});