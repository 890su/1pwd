export const en = {
  lang:'en',locale:'en_GB',title:'Share a password. Once.',
  desc:'Send a secret through a one-time link. Browser encryption, a chosen expiry time and removal from active storage after retrieval.',
  intro:'Give your password to the right person. Choose one retrieval or allow up to three.',
  label:'Password or secret message',ttl:'Link expires after',times:['5 minutes','1 hour','24 hours'],
  create:'Create link',copy:'Copy link',link:'Link for your recipient',expires:'Expires',
  note:'Anyone with the full link can retrieve the secret. Check your recipient and keep the link out of public conversations.',
  receive:'Retrieve secret',receiveTitle:'A secret is waiting for you',receiveIntro:'Retrieve it when you are ready. Each server delivery uses one of the sender’s allowed retrievals.',
  received:'Your secret',copySecret:'Copy secret',clear:'Clear screen',
  how:'Three steps to a one-time handoff',steps:['Enter your secret and choose an expiry time.','Create the link and send it to the intended recipient.','The recipient clicks “Retrieve secret”. The encrypted record is removed from active storage at the selected retrieval limit or expiry.'],
  security:'How your message is protected',securityText:'Your browser encrypts the text with AES-GCM. The key stays after # in the link and is not sent to the service API. The server receives encrypted data. A link preview does not retrieve the secret: retrieval requires a separate request after a button click.',
  limits:'Know the limits',limitsText:'A link does not verify the recipient’s identity. A compromised device, browser extension or modified website code can read your text. If the connection fails during retrieval, the record may already be gone: ask for a new secret. Deletion applies to active storage; the provider may retain copies under its retention policy. This is not a password manager or a replacement for multifactor authentication.',
  privacy:'About your data',privacyText:'The form accepts only your secret and its expiry time. The application does not log the key, plaintext or complete link. No analytics, advertising or third-party scripts run on this page. IP addresses are used for rate limiting; the infrastructure provider may process technical metadata.',
  faq:'Questions before you share',questions:[['Do I need an account?','No. Enter your secret and create a link without registering.'],['When does a link stop working?','After the selected retrieval limit (1–3, default 1) or expiry, whichever comes first.'],['Can I send a file?','This version supports text only, up to 8000 bytes.'],['How should I share a work password?','Use temporary access with the fewest necessary permissions where possible. Revoke access or change the password when the work is finished.']],
  home:'Home',new:'Create your own link',nojs:'Enable JavaScript in a modern browser to encrypt or retrieve a secret.',foot:'One-time secret sharing',size:'Text only, up to 8000 bytes. Avoid unnecessary personal data.'
};
export const uk = {
  lang:'uk',locale:'uk_UA',title:'Передайте пароль. Один раз.',
  desc:'Передайте секрет одноразовим посиланням. Шифрування у браузері, вибраний термін дії та видалення з активного сховища після отримання.',
  intro:'Пароль — одержувачу. Одне отримання за замовчуванням або до трьох на ваш вибір.',
  label:'Пароль або секретне повідомлення',ttl:'Термін дії',times:['5 хвилин','1 година','24 години'],
  create:'Створити посилання',copy:'Скопіювати посилання',link:'Посилання для одержувача',expires:'Діє до',
  note:'Будь-хто з повним посиланням може отримати секрет. Перевірте одержувача й не публікуйте посилання у спільних чатах.',
  receive:'Отримати секрет',receiveTitle:'Для вас залишили секрет',receiveIntro:'Натисніть кнопку, коли будете готові. Кожна видача сервером витрачає одне з отримань, дозволених відправником.',
  received:'Отриманий секрет',copySecret:'Скопіювати секрет',clear:'Очистити екран',
  how:'Як передати пароль посиланням',steps:['Введіть пароль і виберіть термін дії.','Створіть посилання та надішліть його потрібній людині.','Одержувач натискає «Отримати секрет». Запис видаляється з активного сховища після вичерпання вибраного ліміту або терміну.'],
  security:'Як захищається повідомлення',securityText:'Текст шифрується у браузері за допомогою AES-GCM. Ключ розташований після # у посиланні й не надсилається до API сервісу. Сервер отримує зашифровані дані. Попередній перегляд посилання не отримує секрет: для отримання потрібен окремий запит після натискання кнопки.',
  limits:'Що потрібно врахувати',limitsText:'Посилання не підтверджує особу одержувача. Заражений пристрій, розширення браузера чи змінений код сайту можуть прочитати текст. Якщо зв’язок перервався під час отримання, запис міг уже видалитися: попросіть новий секрет. Видалення стосується активного сховища; копії провайдера можуть зберігатися згідно з його політикою. Це не менеджер паролів і не заміна багатофакторної автентифікації.',
  privacy:'Про дані',privacyText:'Форма приймає лише текст секрету та термін дії. Застосунок не записує ключ, відкритий текст чи повне посилання в журнали. Аналітика, реклама й сторонні скрипти на цій сторінці не підключені. IP використовується для обмеження запитів; провайдер інфраструктури може обробляти технічні метадані.',
  faq:'Запитання про одноразові посилання',questions:[['Чи потрібна реєстрація?','Ні. Введіть секрет і створіть посилання без облікового запису.'],['Коли посилання перестає працювати?','Після вичерпання вибраної кількості отримань (1–3, за замовчуванням 1) або терміну — що настане раніше.'],['Чи можна надіслати файл?','Ця версія підтримує лише текст, до 8000 байтів.'],['Як передати робочий пароль?','За можливості використовуйте тимчасовий доступ із мінімальними правами та змініть пароль після завершення роботи.']],
  home:'Головна',new:'Створити власне посилання',nojs:'Увімкніть JavaScript у сучасному браузері для шифрування й отримання секрету.',foot:'Одноразова передача секретів',size:'Лише текст, до 8000 байтів. Не вводьте зайві персональні дані.'
};

export const ru = {
  lang:'ru', locale:'ru_BY', title:'Передать пароль одноразовой ссылкой',
  desc:'Создайте одноразовую ссылку для передачи пароля: шифрование в браузере, срок до 24 часов и удаление из активного хранилища после получения.',
  intro:'Пароль — получателю. Одно получение по умолчанию или до трёх по вашему выбору.',
  label:'Пароль или секретное сообщение', ttl:'Срок действия', times:['5 минут','1 час','24 часа'],
  create:'Создать ссылку', copy:'Скопировать ссылку', link:'Ссылка для получателя', expires:'Действует до',
  note:'Любой обладатель полной ссылки может получить секрет. Проверьте адресата и не публикуйте ссылку в общих чатах.',
  receive:'Получить секрет', receiveTitle:'Вам передали секрет', receiveIntro:'Нажмите кнопку, когда будете готовы. Каждая выдача сервером расходует одно из получений, разрешённых отправителем.',
  received:'Полученный секрет', copySecret:'Скопировать секрет', clear:'Очистить экран',
  how:'Как передать пароль по ссылке', steps:['Введите пароль и выберите срок действия.','Создайте ссылку и передайте её нужному человеку.','Получатель нажимает «Получить секрет». Запись удаляется из активного хранилища после исчерпания выбранного лимита или срока.'],
  security:'Что защищает этот инструмент', securityText:'Текст шифруется в браузере с помощью AES-GCM. Ключ находится после # в ссылке и не отправляется API сервиса. На сервер поступают зашифрованные данные. Предпросмотр ссылки не получает секрет: для получения нужен отдельный запрос после нажатия кнопки.',
  limits:'Что нужно учитывать', limitsText:'Ссылка не подтверждает личность адресата. Заражённое устройство, расширение браузера или изменённый код сайта могут прочитать текст. Если соединение оборвалось во время получения, запись могла уже удалиться: запросите новый секрет. Удаление относится к активному хранилищу; копии провайдера могут сохраняться согласно его политике. Это не менеджер паролей и не замена многофакторной аутентификации.',
  privacy:'О данных', privacyText:'Форма принимает только текст секрета и срок действия. Ключ, открытый текст и полная ссылка не записываются приложением в журналы. Аналитика, реклама и сторонние скрипты на этой странице не подключены. IP используется для ограничения запросов; провайдер инфраструктуры может обрабатывать технические метаданные.',
  faq:'Вопросы о передаче паролей', questions:[['Нужно ли регистрироваться?','Нет. Введите секрет и создайте ссылку без учётной записи.'],['Когда ссылка перестаёт работать?','После исчерпания выбранного числа получений (1–3, по умолчанию 1) или срока — что наступит раньше.'],['Можно ли отправить файл?','В этой версии можно передать только текст, до 8000 байт.'],['Что делать после передачи рабочего пароля?','По возможности используйте временный доступ с минимальными правами и смените пароль после завершения работы.']],
  home:'На сайт', new:'Создать свою ссылку', nojs:'Для шифрования и получения секрета включите JavaScript в современном браузере.', foot:'Одноразовая передача секретов', size:'Только текст, до 8000 байт. Не вводите лишние персональные данные.'
};
export const pl = {
  lang:'pl',locale:'pl_PL',title:'Bezpieczne przesyłanie haseł jednorazowym linkiem',
  desc:'Przekaż hasło jednorazowym linkiem. Szyfrowanie w przeglądarce, ważność do 24 godzin i usunięcie z aktywnego magazynu po odbiorze.',
  intro:'Hasło trafia do odbiorcy. Domyślnie jeden odbiór lub do trzech według Twojego wyboru.',
  label:'Hasło lub poufna wiadomość',ttl:'Ważność linku',times:['5 minut','1 godzina','24 godziny'],
  create:'Utwórz link',copy:'Kopiuj link',link:'Link dla odbiorcy',expires:'Ważny do',
  note:'Każdy, kto ma pełny link, może odebrać sekret. Sprawdź odbiorcę i nie publikuj linku na wspólnych czatach.',
  receive:'Odbierz sekret',receiveTitle:'Czeka na Ciebie sekret',receiveIntro:'Kliknij, gdy będziesz gotowy. Każde wydanie przez serwer zużywa jeden odbiór z limitu nadawcy.',
  received:'Odebrany sekret',copySecret:'Kopiuj sekret',clear:'Wyczyść ekran',
  how:'Jak wysłać hasło jednorazowym linkiem',steps:['Wpisz hasło i wybierz czas ważności.','Utwórz link i przekaż go właściwej osobie.','Odbiorca klika „Odbierz sekret”. Rekord jest usuwany z aktywnego magazynu po wyczerpaniu wybranego limitu lub czasu.'],
  security:'Jak działa ochrona wiadomości',securityText:'Tekst jest szyfrowany w przeglądarce przez AES-GCM. Klucz znajduje się po znaku # w linku i nie trafia do API usługi. Serwer otrzymuje zaszyfrowane dane. Sam podgląd linku nie odbiera sekretu: potrzebne jest osobne żądanie po kliknięciu przycisku.',
  limits:'Ograniczenia',limitsText:'Link nie potwierdza tożsamości odbiorcy. Zainfekowane urządzenie, rozszerzenie przeglądarki lub zmieniony kod strony mogą odczytać tekst. Jeśli połączenie przerwie się podczas odbioru, rekord mógł już zostać usunięty — poproś o nowy sekret. Usunięcie dotyczy aktywnego magazynu; kopie dostawcy mogą być przechowywane zgodnie z jego polityką. Narzędzie nie zastępuje menedżera haseł ani uwierzytelniania wieloskładnikowego.',
  privacy:'Przetwarzanie danych',privacyText:'Formularz przyjmuje wyłącznie tekst sekretu i czas ważności. Aplikacja nie zapisuje klucza, jawnego tekstu ani pełnego linku w logach. Strona nie uruchamia analityki, reklam ani skryptów zewnętrznych. IP służy do ograniczania żądań; dostawca infrastruktury może przetwarzać metadane techniczne.',
  faq:'Pytania o jednorazowe linki',questions:[['Czy muszę zakładać konto?','Nie. Wpisz sekret i utwórz link bez rejestracji.'],['Kiedy link przestaje działać?','Po wyczerpaniu wybranej liczby odbiorów (1–3, domyślnie 1) lub czasu — zależnie od tego, co nastąpi wcześniej.'],['Czy mogę wysłać plik?','Ta wersja obsługuje tylko tekst, do 8000 bajtów.'],['Jak przekazać hasło do routera serwisantowi?','Sprawdź tożsamość serwisanta, przekaż link w uzgodnionym kanale i zmień hasło po zakończeniu prac. Jeśli to możliwe, utwórz dostęp tymczasowy.']],
  home:'Strona główna',new:'Utwórz własny link',nojs:'Włącz JavaScript w aktualnej przeglądarce, aby zaszyfrować lub odebrać sekret.',foot:'Jednorazowe przekazywanie sekretów',size:'Tylko tekst, do 8000 bajtów. Nie wpisuj zbędnych danych osobowych.'
};
