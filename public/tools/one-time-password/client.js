(() => {
  const base = '/tools/one-time-password/';
  const api = `${base}api/secrets`;
  const $ = id => document.getElementById(id);
  const texts = {ru: {
    error:'Не удалось выполнить запрос. Проверьте соединение и попробуйте снова.',
    lost:'Секрет уже получен, срок истёк или ссылка неверна. Запросите новую ссылку у отправителя.',
    decrypt:'Не удалось расшифровать секрет. Ссылка уже использована. Запросите новую.',
    rate:'Слишком много запросов. Подождите минуту.', copied:'Скопировано.', copyFallback:'Выделите текст и скопируйте его вручную.',
    large:'Максимум 8000 байт текста.', ready:'Ссылка готова. Передайте её получателю.',
    received:'Секрет получен и удалён из активного хранилища. Сохраните его до закрытия страницы.',
    unsupported:'Нужен современный браузер и HTTPS.', invalid:'В ссылке отсутствует ключ. Запросите полную ссылку.'
  }, pl: {
    error:'Nie udało się wykonać operacji. Sprawdź połączenie i spróbuj ponownie.',
    lost:'Sekret został odebrany, wygasł lub link jest nieprawidłowy. Poproś nadawcę o nowy link.',
    decrypt:'Nie udało się odszyfrować sekretu. Link został zużyty. Poproś o nowy.',
    rate:'Za dużo żądań. Poczekaj minutę.', copied:'Skopiowano.', copyFallback:'Zaznacz tekst i skopiuj go ręcznie.',
    large:'Maksymalnie 8000 bajtów tekstu.', ready:'Link gotowy. Przekaż go odbiorcy.',
    received:'Sekret odebrany i usunięty z aktywnego magazynu. Zapisz go przed zamknięciem strony.',
    unsupported:'Potrzebna jest aktualna przeglądarka i HTTPS.', invalid:'W linku brakuje klucza. Poproś o pełny link.'
  }, en: {
    error:'Could not complete the request. Check your connection and try again.',
    lost:'The secret was retrieved, has expired or the link is invalid. Ask the sender for a new link.',
    decrypt:'Could not decrypt the secret. The link has been used. Ask for a new one.',
    rate:'Too many requests. Wait a minute.', copied:'Copied.', copyFallback:'Select the text and copy it manually.',
    large:'Enter between 1 and 8000 bytes of text.', ready:'Link ready. Send it to your recipient.',
    received:'Secret retrieved and removed from active storage. Save it before closing this page.',
    unsupported:'Use a modern browser over HTTPS.', invalid:'The key is missing from this link. Ask for the full link.'
  }, uk: {
    error:'Не вдалося виконати запит. Перевірте з’єднання та спробуйте ще раз.',
    lost:'Секрет уже отримано, термін минув або посилання неправильне. Попросіть нове посилання.',
    decrypt:'Не вдалося розшифрувати секрет. Посилання вже використано. Попросіть нове.',
    rate:'Забагато запитів. Зачекайте хвилину.', copied:'Скопійовано.', copyFallback:'Виділіть текст і скопіюйте його вручну.',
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
    if (!r.ok) {const err = new Error(r.status === 429 ? t.rate : r.status === 404 ? t.lost : t.error); throw err;}
    return r.json();
  }
  if (!crypto.subtle || !window.isSecureContext) {status(t.unsupported); document.querySelectorAll('button').forEach(b=>b.disabled=true); return;}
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
      const record = await post(api,{version:1,ttl:Number($('ttl').value),iv:encode(iv),ciphertext:encode(new Uint8Array(ciphertext))});
      $('link').value = `${location.origin}${base}open/${record.id}?lang=${document.documentElement.lang}#${encode(new Uint8Array(raw))}`;
      $('expires').textContent = new Date(record.expiresAt).toLocaleString(document.documentElement.lang);
      $('secret').value = ''; $('result').hidden = false; status(t.ready); $('link').focus();
    } catch (e) {status(e.message || t.error);} finally {button.disabled = false;}
  });
  const id = location.pathname.slice(`${base}open/`.length);
  if ($('reveal') && !/^[A-Za-z0-9_-]{43}$/.test(fragment)) {status(t.invalid); $('reveal').disabled = true;}
  $('reveal')?.addEventListener('click',async () => {
    $('reveal').disabled = true; status('');
    let consumed = false;
    try {
      const key = await crypto.subtle.importKey('raw',decode(fragment),{name:'AES-GCM'},false,['decrypt']);
      const record = await post(`${api}/${id}`,{}); consumed = true;
      const clear = await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(record.iv)}, key, decode(record.ciphertext));
      $('received').value = new TextDecoder().decode(clear); fragment = '';
      $('opened').hidden = false; $('received').focus(); status(t.received);
    } catch(e) {status(consumed ? t.decrypt : (e.message || t.error));}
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
    fragment=''; for (const id of ['secret','link','received']) if ($(id)) $(id).value='';
  });
})();
