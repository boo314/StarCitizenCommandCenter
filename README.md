# Centrum dowodzenia Star Citizen

Panel w przeglądarce, który czyta dane z gry Star Citizen (Alpha 5.0 lub nowsza) i pomaga w handlu: proponuje trasy, liczy zysk, pilnuje paliwa kwantowego, odlicza lot i załadunek. Tylko czyta dane, niczego w grze nie klika i nie zmienia.

## Uruchomienie

Potrzebujesz Windows 10 lub 11 i [Node.js](https://nodejs.org) 22 lub nowszego. Projekt nie ma innych zależności.

1. Pobierz [najnowszą paczkę ZIP](https://github.com/boo314/StarCitizenCommandCenter/releases/latest/download/Centrum-dowodzenia-Star-Citizen.zip), rozpakuj ją i kliknij dwa razy `centrum-lokalne/Uruchom centrum.cmd` (albo wpisz `node centrum-lokalne/serwer.mjs`).
2. Panel działa pod adresem http://127.0.0.1:8787.
3. W grze otwórz Options → Comms, FOIP, VR & Head Tracking i ustaw Game Telemetry na Yes. Local Services Access zostaw na Local Only.
4. Skopiuj hasło przyciskiem Game Telemetry Passphrase i wklej je w panelu.

Pełna instrukcja dla gracza: [INSTRUKCJA.txt](INSTRUKCJA.txt).

## Pliki

| Plik | Do czego służy |
|---|---|
| `centrum-dowodzenia.html` | główna strona panelu |
| `panel-narzedzi.html` | lista narzędzi społeczności, z której korzysta zakładka „Narzędzia” |
| `centrum-lokalne/serwer.mjs` | lokalny serwer; czyta telemetrię gry z `127.0.0.1:2942` |
| `centrum-lokalne/dziennik-gry.mjs` | czyta `Game.log` i jego kopie |
| `centrum-lokalne/automat.mjs` | zamienia zmiany salda i wpisy z logu na zakupy, sprzedaże i zlecenia |
| `centrum-lokalne/trasy.mjs` | liczy trasy z cen UEX |
| `centrum-lokalne/sctt.mjs` | ceny i zapasy z SC Trade Tools |
| `centrum-lokalne/paliwo.mjs` | paliwo kwantowe |
| `centrum-lokalne/statki.mjs` | katalog i szczegóły statków |
| `centrum-lokalne/lokalne.js` | dokłada do strony dane na żywo |
| `centrum-lokalne/handel.js` | zakładka „Handel”: obecna trasa, potencjalne trasy, statystyki |
| `centrum-lokalne/zakladki.js` | zakładki „Postać” i „Hangar” |
| `centrum-lokalne/narzedzia.js` | zakładka „Narzędzia” |

## Prywatność

Saldo, dziennik i hasło telemetrii zapisują się tylko w folderze `centrum-lokalne/dane/`. Powstaje on przy pierwszym uruchomieniu i jest wykluczony z repozytorium przez `.gitignore`. Nie dodawaj go ręcznie i nikomu nie wysyłaj.

## Źródła danych

Ceny i zapasy pochodzą od graczy ([UEX](https://uexcorp.space), [SC Trade Tools](https://sc-trade.tools)), a nazwy towarów z [Star Citizen Wiki](https://api.star-citizen.wiki). Mogą być nieaktualne. Czas załadunku i zysk na godzinę to szacunki.

To nieoficjalny projekt fanowski, niezwiązany z Cloud Imperium Games.

## Nowe wydanie

Wypchnięcie znacznika `v*` (np. `v2026.12.23`) uruchamia `.github/workflows/release.yml`, które buduje ZIP i publikuje go w Releases.
