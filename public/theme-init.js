(function () {
  try {
    if (window.localStorage.getItem('clubfolio-theme') === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch {
    // Ignore storage access errors
  }
})();
