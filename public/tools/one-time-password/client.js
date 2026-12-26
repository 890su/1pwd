(() => {
  const base = '/tools/one-time-password/';
  const api = `${base}api/secrets`;
  const $ = id => document.getElementById(id);
  const texts = {ru: {
    error:'Не удалось выполнить запрос. Проверьте соединение и попробуйте снова.',
    lost:'Лимит получений исчерпан, срок истёк или ссылка неверна. Запросите новую ссылку у отправителя.',
    decrypt:'Не удалось расшифровать секрет. Ссылка уже использована. Запросите новую.',
    rate:'Слишком много запросов. Подождите и нажмите кнопку ещё раз, не обновляя страницу.', copied:'Скопировано.', copyFallback:'Выделите текст и скопируйте его вручную.',
    large:'Максимум 8000 байт текста.', ready:'Ссылка готова. Передайте её получателю.',
    received:'Секрет получен и удалён из активного хранилища. Сохраните его до закрытия страницы.',
    unsupported:'Нужен современный браузер и HTTPS.', invalid:'В ссылке отсутствует ключ. Запросите полную ссылку.'
  }, pl: {
    error:'Nie udało się wykonać operacji. Sprawdź połączenie i spróbuj ponownie.',
    lost:'Limit odbiorów został wyczerpany, sekret wygasł lub link jest nieprawidłowy. Poproś nadawcę o nowy link.',
    decrypt:'Nie udało się odszyfrować sekretu. Link został zużyty. Poproś o nowy.',
    rate:'Za dużo żądań. Poczekaj i kliknij ponownie bez odświeżania strony.', copied:'Skopiowano.', copyFallback:'Zaznacz tekst i skopiuj go ręcznie.',
    large:'Maksymalnie 8000 bajtów tekstu.', ready:'Link gotowy. Przekaż go odbiorcy.',
    received:'Sekret odebrany i usunięty z aktywnego magazynu. Zapisz go przed zamknięciem strony.',
    unsupported:'Potrzebna jest aktualna przeglądarka i HTTPS.', invalid:'W linku brakuje klucza. Poproś o pełny link.'
  }, en: {
    error:'Could not complete the request. Check your connection and try again.',
    lost:'The retrieval limit was reached, the secret has expired or the link is invalid. Ask the sender for a new link.',
    decrypt:'Could not decrypt the secret. The link has been used. Ask for a new one.',
    rate:'Too many requests. Wait, then click again without reloading the page.', copied:'Copied.', copyFallback:'Select the text and copy it manually.',
    large:'Enter between 1 and 8000 bytes of text.', ready:'Link ready. Send it to your recipient.',
    received:'Secret retrieved and removed from active storage. Save it before closing this page.',
    unsupported:'Use a modern browser over HTTPS.', invalid:'The key is missing from this link. Ask for the full link.'
  }, uk: {
    error:'Не вдалося виконати запит. Перевірте з’єднання та спробуйте ще раз.',
    lost:'Ліміт отримань вичерпано, термін минув або посилання неправильне. Попросіть нове посилання.',
    decrypt:'Не вдалося розшифрувати секрет. Посилання вже використано. Попросіть нове.',
    rate:'Забагато запитів. Зачекайте та натисніть знову без оновлення сторінки.', copied:'Скопійовано.', copyFallback:'Виділіть текст і скопіюйте його вручну.',
    large:'Введіть від 1 до 8000 байтів тексту.', ready:'Посилання готове. Надішліть його одержувачу.',
    received:'Секрет отримано й видалено з активного сховища. Збережіть його перед закриттям сторінки.',
    unsupported:'Потрібні сучасний браузер і HTTPS.', invalid:'У посиланні немає ключа. Попросіть повне посилання.'
  }};
  const t = texts[document.documentElement.lang] || texts.en;
  const status = message => { $('status').textContent = message; };
  const encode = bytes => btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
  const decode = str => Uint8Array.from(atob(str.replaceAll('-','+').replaceAll('_','/')), c => c.charCodeAt(0));
  async function post(url, body) {
    const r = await fetch(url, {method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify(body), cache:'no-store', credentials:'omit', referrerPolicy:'no-referrer'});
    if (!r.ok) {const err = new Error(r.status === 429 ? t.rate : r.status === 404 ? t.lost : t.error);
      err.status=r.status;err.retryAfter=Math.min(60,Math.max(1,Number(r.headers.get('Retry-After'))||60));throw err;}
    return r.json();
  }
  if (!crypto.subtle || !window.isSecureContext) {status(t.unsupported); document.querySelectorAll('button').forEach(b=>b.disabled=true); return;}
  const passwordError=({en:'Incorrect or missing opening password. The link has not been consumed.',ru:'Неверный пароль для открытия. Ссылка не использована.',pl:'Nieprawidłowe hasło do otwarcia. Link nie został zużyty.',uk:'Неправильний пароль для відкриття. Посилання не використано.'})[document.documentElement.lang] || 'Incorrect opening password.';
  async function passwordKey(password,salt) {
    const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  }
  let fragment = location.hash.slice(1);
  // Keep the key only in this page's memory; reloading cannot reopen a consumed secret.
  if (fragment) history.replaceState(null, '', location.pathname + location.search);
  $('create')?.addEventListener('submit', async e => {
    e.preventDefault();
    const button = $('submit'); button.disabled = true;
    $('result').hidden = true; $('link').value = ''; status('');
    try {
      const plaintext = new TextEncoder().encode($('secret').value);
      if (!plaintext.length || plaintext.length > 8000) throw new Error(t.large);
      const key = await crypto.subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt','decrypt']);
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const ciphertext = await crypto.subtle.encrypt({name:'AES-GCM',iv}, key, plaintext);
      const raw = await crypto.subtle.exportKey('raw',key);
      let linkKey=encode(new Uint8Array(raw));
      const password=$('opening-password').value;
      if(password){
        const salt=crypto.getRandomValues(new Uint8Array(16));const wrapIv=crypto.getRandomValues(new Uint8Array(12));
        const wrappingKey=await passwordKey(password,salt);
        const wrapped=await crypto.subtle.encrypt({name:'AES-GCM',iv:wrapIv},wrappingKey,raw);
        linkKey=`p1.${encode(salt)}.${encode(wrapIv)}.${encode(new Uint8Array(wrapped))}`;
      }
      const record = await post(api,{version:1,ttl:Number($('ttl').value),maxViews:Number($('max-views').value),iv:encode(iv),ciphertext:encode(new Uint8Array(ciphertext))});
      $('link').value = `${location.origin}${base}open/${record.id}?lang=${document.documentElement.lang}#${linkKey}`;
      $('result-views').textContent=String(record.maxViews);
      $('expires').textContent = new Date(record.expiresAt).toLocaleString(document.documentElement.lang);
      $('secret').value = ''; $('opening-password').value=''; $('result').hidden = false; status(t.ready); $('link').focus();
    } catch (e) {status(e.message || t.error);} finally {button.disabled = false;}
  });
  const id = location.pathname.slice(`${base}open/`.length);
  const protectedLink=/^p1\.[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{16}\.[A-Za-z0-9_-]{64}$/.test(fragment);
  if(protectedLink && $('password-prompt'))$('password-prompt').hidden=false;
  if ($('reveal') && !protectedLink && !/^[A-Za-z0-9_-]{43}$/.test(fragment)) {status(t.invalid); $('reveal').disabled = true;}
  $('reveal')?.addEventListener('click',async () => {
    $('reveal').disabled = true; status('');
    let consumed = false;
    try {
      let rawKey;
      if(protectedLink){
        try {
          const [,salt,wrapIv,wrapped]=fragment.split('.');
          const wrappingKey=await passwordKey($('open-password').value,decode(salt));
          rawKey=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(wrapIv)},wrappingKey,decode(wrapped));
        }catch {status(passwordError);$('reveal').disabled=false;return;}
      } else rawKey=decode(fragment);
      const key = await crypto.subtle.importKey('raw',rawKey,{name:'AES-GCM'},false,['decrypt']);
      const record = await post(`${api}/${id}`,{}); consumed = true;
      const clear = await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(record.iv)}, key, decode(record.ciphertext));
      $('received').value = new TextDecoder().decode(clear); fragment = ''; if($('open-password'))$('open-password').value=''; if($('password-prompt'))$('password-prompt').hidden=true;
      $('opened').hidden = false; $('received').focus(); status(record.remainingViews>0 ? ({en:`Secret retrieved. Remaining retrievals: ${record.remainingViews}.`,ru:`Секрет получен. Осталось получений: ${record.remainingViews}.`,pl:`Sekret odebrany. Pozostałe odbiory: ${record.remainingViews}.`,uk:`Секрет отримано. Залишилося отримань: ${record.remainingViews}.`})[document.documentElement.lang] : t.received);
    } catch(e) {status(consumed ? t.decrypt : (e.message || t.error));
      if(!consumed && e.status===429)setTimeout(()=>{$('reveal').disabled=false;},e.retryAfter*1000);
    }
    // A failed network response may follow a committed deletion; never retry automatically.
  });
  for (const [button,field] of [['copy-link','link'],['copy-secret','received']]) {
    $(button)?.addEventListener('click',async()=>{
      try {await navigator.clipboard.writeText($(field).value);status(t.copied);}
      catch {$(field).focus();$(field).select();status(t.copyFallback);}
    });
  }
  $('clear')?.addEventListener('click',()=>{$('received').value='';$('opened').hidden=true;status('');});
  window.addEventListener('pagehide',()=>{
    fragment=''; for (const id of ['secret','link','received','opening-password','open-password']) if ($(id)) $(id).value='';
  });
})();
