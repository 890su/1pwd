(() => {
  const $=id=>document.getElementById(id);
  function menu(open){
    $('sidebar')?.classList.toggle('translate-x-full',!open);
    $('nav-overlay')?.classList.toggle('hidden',!open);
    $('menu-open-icon')?.classList.toggle('hidden',open);
    $('menu-close-icon')?.classList.toggle('hidden',!open);
    $('menu-toggle')?.setAttribute('aria-expanded',String(open));
    if(!open)$('menu-toggle')?.focus();
  }
  $('menu-toggle')?.addEventListener('click',()=>menu($('menu-toggle').getAttribute('aria-expanded')!=='true'));
  $('nav-overlay')?.addEventListener('click',()=>menu(false));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('menu-toggle')?.getAttribute('aria-expanded')==='true')menu(false);});
  function theme(){
    const dark=document.documentElement.classList.contains('dark');
    $('theme-sun')?.classList.toggle('hidden',!dark);$('theme-moon')?.classList.toggle('hidden',dark);
    if($('theme-label'))$('theme-label').textContent=dark?'Светлая тема':'Тёмная тема';
  }
  theme();$('theme-toggle')?.addEventListener('click',()=>{document.documentElement.classList.toggle('dark');try{localStorage.setItem('890by_theme',document.documentElement.classList.contains('dark')?'dark':'light');}catch{}theme();});
  const agent=navigator.userAgent;const download=$('anydesk-download');
  if(download){const platform=/Android/.test(agent)?'android':/iPad|iPhone|iPod/.test(agent)?'ios':/Mac/.test(agent)?'macos':'windows';download.href=download.dataset[platform+'Url'];const label={android:'Android',ios:'iPhone и iPad',macos:'macOS',windows:'Windows'}[platform];download.setAttribute('aria-label','Скачать AnyDesk для '+label);if($('anydesk-platform'))$('anydesk-platform').textContent='Для '+label;}
})();
