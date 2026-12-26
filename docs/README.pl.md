# 1pwd — jednorazowe przekazywanie sekretów

[English](../README.md) · [Русский](README.ru.md) · [Українська](README.uk.md)

**Hasło dla odbiorcy. W rozmowie — jednorazowy link.**

1pwd to otwarte narzędzie do przekazywania haseł i krótkich poufnych wiadomości. Uruchom własną instancję w Cloudflare lub osadź zaufaną instancję na dowolnej stronie HTTPS za pomocą iframe. Nadawca i odbiorca nie potrzebują konta.

Status: wersja rozwojowa, bez niezależnego audytu bezpieczeństwa. Repozytorium nie zapewnia publicznego serwera.

## Możliwości

- Szyfrowanie AES-256-GCM w przeglądarce z nowym losowym kluczem dla każdej wiadomości.
- Klucz po znaku `#` w linku; API otrzymuje zaszyfrowane dane bez klucza.
- Ważność: 5 minut, 1 godzina lub 24 godziny.
- Odbiór po kliknięciu przycisku; samo otwarcie strony nie zużywa linku.
- Transakcyjny licznik odbiorów i usunięcie rekordu po wyczerpaniu limitu.
- Interfejs po polsku, angielsku, rosyjsku i ukraińsku.
- Kompaktowy widżet bez zewnętrznych skryptów i analityki.

Obsługiwany jest wyłącznie tekst do 8000 bajtów UTF-8. To nie menedżer haseł, przesyłanie plików ani weryfikacja tożsamości odbiorcy.

## Uruchomienie

Wymagania: Node.js 22+ i npm. Serwer korzysta z Cloudflare Workers, Durable Objects z magazynem SQLite oraz ograniczania żądań.

```sh
git clone https://github.com/890su/1pwd.git
cd 1pwd
npm ci
npm run dev
```

Otwórz `http://localhost:8787/tools/one-time-password/?lang=pl`.

Aby wdrożyć we własnym koncie Cloudflare, ustaw unikalną nazwę Worker w `wrangler.jsonc`, sprawdź konfigurację i taryfę, wykonaj `npx wrangler login`, a następnie `npm run deploy`. [Instrukcja wdrożenia](HOSTING.md).

## Osadzanie

W [przykładzie iframe](../README.md#embed-on-any-https-website) zastąp przykładową domenę adresem swojej instancji i ustaw `?lang=pl`. Widżet działa pod `/tools/one-time-password/embed/`.

Strona nadrzędna nie potrzebuje dostępu do API. Gdy iframe ma inny origin, przeglądarka oddziela jego zawartość od strony nadrzędnej. Widżet nie wysyła klucza ani tekstu przez postMessage. Zalecany jest osobny origin dla usługi. Niezaufana strona może zastąpić lub zasłonić iframe — sprawdzaj źródło usługi.

## Ograniczenia

Każdy z pełnym linkiem może odebrać sekret. Sprawdź odbiorcę. Odbiór nie zmienia hasła w systemie docelowym. Przerwane połączenie może nastąpić już po usunięciu rekordu — wtedy potrzebny będzie nowy link.

Usunięcie dotyczy aktywnego magazynu. Kopie zapasowe i mechanizmy odzyskiwania dostawcy mogą zachować zaszyfrowane rekordy. Urządzenie, przeglądarka i kod dostarczany przez operatora muszą być zaufane. Operator kontroluje JavaScript wykonywany w przeglądarce. Nie obiecujemy ochrony przed zainfekowanym urządzeniem ani nieuczciwym operatorem.

[Model bezpieczeństwa](../SECURITY.md) · [Protokół](PROTOCOL.md) · [Osadzanie](EMBEDDING.md)

## Licencja

[MIT](../LICENSE): można samodzielnie hostować, modyfikować, osadzać i wykorzystywać komercyjnie z zachowaniem informacji licencyjnej. Licencja kodu nie daje prawa do cudzej infrastruktury. Dostępna instancja: [890.by](https://890.by/tools/one-time-password/?lang=pl). Adres iframe: `https://890.by/tools/one-time-password/embed/?lang=pl`. Bez wdrożeń na naserwis.pl i itbiz.pl.

Możesz ustawić dodatkowe hasło do otwarcia. Nie trafia do serwera; błędne hasło nie zużywa linku. Przekaż je oddzielnie.

Możesz wybrać 1, 2 lub 3 odbiory; domyślnie jeden. Każde wydanie przez serwer zużywa odbiór, nawet przy utracie połączenia. Rekord jest usuwany po ostatnim odbiorze lub upływie czasu. Po odpowiedzi 429 można ponowić ręcznie bez odświeżania strony.
