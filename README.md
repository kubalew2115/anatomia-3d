# Anatomia 3D

**Interaktywny atlas anatomii człowieka i platforma edukacyjna.**

![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=flat-square&logo=threedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Blender](https://img.shields.io/badge/Blender-E87D0D?style=flat-square&logo=blender&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-5A0FC8?style=flat-square&logo=pwa&logoColor=white)
![Language](https://img.shields.io/badge/Language-Polski-red?style=flat-square)

---

[![Uruchom aplikację](https://img.shields.io/badge/Uruchom_aplikację-238636?style=for-the-badge)](https://kubalew2115.github.io/anatomia-3d/)

## O projekcie

Anatomia 3D to polskojęzyczna aplikacja edukacyjna umożliwiająca naukę anatomii człowieka za pomocą interaktywnych modeli trójwymiarowych.

Projekt łączy atlas anatomiczny, szczegółowe opisy struktur, interaktywne quizy oraz system monitorowania postępów. Użytkownik może swobodnie eksplorować modele, izolować poszczególne struktury, analizować ich budowę i sprawdzać swoją wiedzę.

Aplikacja została zaprojektowana z myślą o nauce zarówno na komputerze, jak i na urządzeniach mobilnych.

Nie wymaga rejestracji, serwera aplikacyjnego ani korzystania z zewnętrznego API.

## Atlas w liczbach

| Zakres | Liczba |
|---|---:|
| Kości czaszki | 22 |
| Pozycje w atlasie szkieletu | 227 |
| Okolice szkieletu | 22 |
| Opisane struktury mięśniowe ciała | 424 |
| Struktury mięśniowe twarzy | 37 |
| Okolice mięśniowe ciała | 19 |
| Regionalne zestawy połączeń kości | 18 |
| Ruchome przykłady stawów | 6 |

Niektóre struktury są współdzielone pomiędzy modułami.

## Moduły anatomiczne

| Moduł | Zakres |
|---|---|
| Kości czaszki | Interaktywny model 22 kości czaszki z możliwością wyboru pojedynczych struktur |
| Kości kręgosłupa | Kręgi, kość krzyżowa, kość guziczna oraz krążki międzykręgowe |
| Cały szkielet | Kompletny atlas szkieletu podzielony na okolice anatomiczne |
| Połączenia kości | Szwy czaszki, połączenia ścisłe i animowane przykłady stawów |
| Mięśnie szkieletowe | Budowa mięśni, przyczepy, układ włókien i praca antagonistów |
| Mięśnie całego ciała | Warstwy powierzchowne i głębokie mięśni oraz opcjonalny widok szkieletu |
| Mięśnie twarzy | Mięśnie mimiczne i żucia z możliwością wyświetlenia warstwy skóry |

## Funkcjonalności

### Interaktywny atlas 3D

- Swobodne obracanie, przybliżanie i przesuwanie modeli.
- Wybieranie pojedynczych struktur anatomicznych.
- Izolowanie kości i mięśni.
- Przełączanie warstw anatomicznych.
- Regulacja przezroczystości modeli.
- Rozróżnianie lewej i prawej strony ciała.
- Animacje wybranych mechanizmów ruchu.
- Szczegółowe opisy budowy, funkcji, położenia i przyczepów.

### Nauka i quizy

Aplikacja oferuje kilka sposobów sprawdzania wiedzy:

- Rozpoznawanie struktur na modelu 3D.
- Dopasowywanie nazw do struktur anatomicznych.
- Przeciąganie nazw bezpośrednio na model.
- Samodzielne wpisywanie odpowiedzi.
- Pytania jednokrotnego wyboru.
- Pytania teoretyczne.
- Nauka według wybranych okolic anatomicznych.

### Tryb egzaminacyjny

Tryb egzaminacyjny pozwala sprawdzić wiedzę z kilku modułów podczas jednej sesji.

Po zakończeniu egzaminu użytkownik może przeanalizować wynik i ponownie rozwiązać wyłącznie pytania, na które odpowiedział niepoprawnie.

### Statystyki i postępy

- Historia nauki.
- Historia egzaminów.
- Monitorowanie czasu nauki.
- Zapisywanie postępów.
- Analiza wyników.

Wszystkie dane użytkownika są przechowywane lokalnie w przeglądarce.

## Sterowanie modelem

| Akcja | Komputer | Telefon |
|---|---|---|
| Obracanie | Lewy przycisk myszy | Przeciąganie jednym palcem |
| Przybliżanie | Kółko myszy | Gest szczypania |
| Przesuwanie | Prawy przycisk myszy | Przeciąganie dwoma palcami |
| Wybór struktury | Kliknięcie | Dotknięcie |

## PWA i tryb offline

Anatomia 3D jest aplikacją typu Progressive Web App (PWA), dzięki czemu może zostać zainstalowana bezpośrednio na urządzeniu, bez korzystania z App Store lub Google Play.

Po pobraniu wybranych modeli możliwe jest korzystanie z atlasu bez dostępu do internetu.

Pierwsze pobranie każdego modelu wymaga połączenia z siecią.

### iOS

1. Otwórz aplikację w Safari.
2. Wybierz przycisk udostępniania.
3. Wybierz „Dodaj do ekranu początkowego”.

### Android

1. Otwórz aplikację w przeglądarce Chrome.
2. Przejdź do menu przeglądarki.
3. Wybierz opcję instalacji aplikacji.

## Stack technologiczny

| Technologia | Zastosowanie |
|---|---|
| React | Interfejs użytkownika |
| Three.js | Renderowanie grafiki trójwymiarowej |
| React Three Fiber | Integracja scen 3D z React |
| Drei | Komponenty i narzędzia wspomagające obsługę scen 3D |
| Vite | Środowisko deweloperskie i budowanie |
| Blender | Przetwarzanie modeli anatomicznych |
| GLB / glTF | Format modeli trójwymiarowych |
| Meshopt | Optymalizacja geometrii modeli |
| LocalStorage | Lokalny zapis danych użytkownika |
| Service Worker | Obsługa trybu offline |
| GitHub Actions | Automatyzacja wdrażania |
| GitHub Pages | Hosting aplikacji |
| Netlify | Alternatywny hosting aplikacji |

## Uruchomienie lokalne

Wymagany Node.js 22.12 lub nowszy.

### Instalacja zależności

```bash
npm ci
```

### Środowisko deweloperskie

```bash
npm run dev
```

### Build produkcyjny

```bash
npm run build
```

### Podgląd wersji produkcyjnej

```bash
npm run preview
```

## Testowanie

```bash
npm run lint
npm run test:models
```

Projekt zawiera również testy przeglądarkowe, które można uruchomić przy działającym podglądzie wersji produkcyjnej:

```bash
npm run test:browser
```

## Wdrożenie

Aplikacja jest przystosowana do publikacji na statycznym hostingu.

### GitHub Pages

Publikacja odbywa się automatycznie za pomocą GitHub Actions po przesłaniu zmian do gałęzi `main`, po wcześniejszym skonfigurowaniu Pages.

### Netlify

```bash
npm run build -- --mode netlify
```

Katalogiem publikacji jest `dist`. Konfiguracja wdrożenia znajduje się w pliku `netlify.toml`.

## Prywatność

Aplikacja nie wymaga tworzenia konta ani korzystania z zewnętrznego API.

Historia nauki, wyniki egzaminów, ustawienia oraz postępy są przechowywane lokalnie na urządzeniu użytkownika.

Dane nie są synchronizowane pomiędzy urządzeniami.

## Modele anatomiczne i licencje

Modele wykorzystane w projekcie bazują na zasobach:

- Écorché
- BodyParts3D
- Z-Anatomy

Geometria została dostosowana i zoptymalizowana na potrzeby interaktywnego atlasu oraz quizów anatomicznych.

Modele pochodzące z Z-Anatomy i Écorché oraz ich adaptacje zachowują licencję **Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)**.

Szczegółowe informacje dotyczące autorstwa, pochodzenia i przetwarzania modeli znajdują się w dokumentacji:

- [Autorzy i licencje modeli](public/models/ATTRIBUTION.md)
- [Dokumentacja modeli anatomicznych](MODELE.md)

## Rozwój projektu

Sugestie dotyczące nowych funkcjonalności, zgłoszenia błędów oraz propozycje poprawek anatomicznych można przesyłać za pośrednictwem zakładki Issues.

Jeżeli projekt okazał się przydatny, możesz wesprzeć jego rozwój, zostawiając gwiazdkę na GitHubie.

## Informacje

Anatomia 3D jest niezależnym projektem edukacyjnym.

Modele przedstawiają referencyjną anatomię dorosłego człowieka. Niektóre schematy i animacje zostały uproszczone na potrzeby nauki.

Aplikacja nie zastępuje profesjonalnych materiałów medycznych ani konsultacji ze specjalistą.

---

<div align="center">

**Anatomia 3D — Explore. Learn. Understand.**

Developed by [Jakub Lewandowski](https://github.com/kubalew2115)

[![GitHub](https://img.shields.io/badge/GitHub-kubalew2115-181717?style=flat-square&logo=github)](https://github.com/kubalew2115)

</div>
