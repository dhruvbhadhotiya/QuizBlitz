(function () {
  try {
    var stored = localStorage.getItem('qb-theme');
    var theme =
      stored === 'dark' || stored === 'light'
        ? stored
        : window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light';
    document.documentElement.classList.toggle('dark', theme === 'dark');
  } catch (error) {
    // Keep the light theme when storage or matchMedia is unavailable.
  }
})();
