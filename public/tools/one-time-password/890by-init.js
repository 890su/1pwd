try {
  const theme=localStorage.getItem('890by_theme');
  document.documentElement.classList.toggle('dark',theme==='dark'||(!theme&&matchMedia('(prefers-color-scheme: dark)').matches));
} catch { document.documentElement.classList.toggle('dark',matchMedia('(prefers-color-scheme: dark)').matches); }
