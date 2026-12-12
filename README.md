# Anatomia 3D

Polskojęzyczny atlas do nauki anatomii człowieka. Aplikacja korzysta z React, Vite, Three.js, React Three Fiber, Drei i LocalStorage. Modele są przechowywane w projekcie. Aplikacja działa bez konta, serwera aplikacyjnego i zewnętrznego API.

## Uruchomienie

Użyj Node.js 22.12 lub nowszego. Konfiguracja Netlify wybiera wersję 22.16.

```sh
npm ci
npm run dev
```

Vite wypisze adres z podścieżką `/anatomia-3d/`, taką samą jak na GitHub Pages. Aby uruchomić wersję z service workerem:

```sh
npm run build
npm run preview
```

Kontrola składni i geometrii:

```sh
npm run lint
npm run test:models
```

Test przeglądarkowy uruchom poleceniem `npm run test:browser` przy włączonym `npm run preview`. Domyślnie używa zainstalowanej przeglądarki Edge i adresu `http://127.0.0.1:4173/anatomia-3d/`. Zmienne `BROWSER_PATH` i `ATLAS_URL` pozwalają wskazać inną przeglądarkę Chromium i adres podglądu.

## Atlas

| Moduł | Zakres |
| --- | --- |
| Kości czaszki | 22 kości. Strony lewe i prawe można wybierać osobno. Zęby stanowią kontekst. |
| Kości kręgosłupa | 24 kręgi, kości krzyżowa i guziczna oraz 23 krążki. Wybór całego odcinka i izolowanie pojedynczych struktur. |
| Cały szkielet | 227 pozycji w 22 okolicach, w tym 156 nowych. Wspólne identyfikatory czaszki i kręgosłupa. |
| Połączenia kości | 18 zestawów regionalnych, powierzchnie szwów czaszki, połączenia ścisłe i sześć ruchomych przykładów stawów na modelach anatomicznych. Przekrój stawu pozostaje schematem. |
| Mięśnie szkieletowe | Mięśnie lewego ramienia, przyczepy mięśnia dwugłowego i animacja pracy antagonistów. Schematy układu włókien, budowy wewnętrznej i sarkomeru. |
| Mięśnie całego ciała | 424 opisane struktury w 19 okolicach, w tym 37 współdzielonych z atlasem twarzy. Warstwy powierzchowne, głębokie i opcjonalny szkielet. Model zawiera też siatki kontekstowe otaczających mięśni i kości. |
| Mięśnie twarzy | 37 opisanych struktur, w tym mięśnie mimiczne i żucia, oraz przełączalna warstwa skóry. |

W modułach całego szkieletu, mięśni ciała i połączeń kości wybór okolicy w nauce przechodzi do quizów z modelem. Poziom łatwy akceptuje obie strony. Oznaczenia L i P odnoszą się do lewej i prawej strony osoby na modelu. Po łacinie odpowiadają im skróty sin. i dex. Spis uzupełnień i ograniczeń zawiera [raport dotyczący modeli](MODELE.md).

Przeciągnięcie jednym palcem lub lewym przyciskiem myszy obraca model. Kółko lub gest szczypania zmienia przybliżenie. Przeciągnięcie dwoma palcami lub prawym przyciskiem myszy przesuwa kamerę. W panelu struktury znajdują się informacje o położeniu, budowie, funkcji i przyczepach. W ustawieniach modelu można zmieniać warstwy i przezroczystość.

W quizie przyporządkowywania wybierz nazwę i wskaż strukturę albo przeciągnij nazwę na model. Pozostałe tryby umożliwiają wpisywanie i wybieranie nazw, wskazywanie struktur oraz odpowiadanie na pytania teoretyczne. Egzamin obsługuje pytania z kilku modułów i ponowną próbę tylko dla błędnych pytań. Historia, czas nauki i postępy zapisują się w przeglądarce.

## PWA i tryb offline

W wersji produkcyjnej, po pierwszym uruchomieniu, service worker zapisuje interfejs i kod przeglądarki 3D. Po wejściu do atlasu model jest zapisywany przy wczytaniu. Przycisk **Zapisz offline** potwierdza dostępność modelu w pamięci podręcznej. Pierwsze pobranie danego modelu wymaga połączenia.

Na iPhonie otwórz wersję HTTPS w Safari i w menu udostępniania wybierz dodanie do ekranu początkowego. Na Androidzie użyj opcji instalacji lub dodania do ekranu głównego w menu przeglądarki. Dane są przypisane do danej przeglądarki, urządzenia i adresu aplikacji.

## Wdrożenie na GitHub Pages

1. Umieść zawartość tego katalogu w repozytorium GitHub o nazwie `anatomia-3d`.
2. W ustawieniach repozytorium wejdź w **Settings → Pages → Build and deployment** i wybierz **GitHub Actions** jako źródło publikacji. To jednorazowe ustawienie.
3. Wypchnij zmiany na `main`. Workflow w `.github/workflows/deploy.yml` uruchamia test modeli i build, po czym publikuje `dist` pod adresem `https://<konto>.github.io/anatomia-3d/`. Kolejne pushe do `main` uruchamiają ten sam proces automatycznie.

Adresy modułów z hashem, na przykład `/anatomia-3d/#czaszka`, działają również po odświeżeniu. Manifest PWA, service worker i pamięć podręczna są ograniczone do katalogu aplikacji. [Instrukcja GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## Wdrożenie na Netlify

1. Zaimportuj repozytorium w Netlify i wybierz katalog `anatomia-3d`, jeżeli projekt jest częścią większego repozytorium.
2. Użyj polecenia `npm run build -- --mode netlify` i katalogu publikacji `dist`. Te wartości oraz wersja Node są zapisane w `netlify.toml`.
3. Po wdrożeniu otwórz adres HTTPS i sprawdź wczytywanie modułu oraz odświeżenie tego modułu w trybie offline.

Do ręcznego wdrożenia na Netlify możesz użyć katalogu `dist` wygenerowanego przez `npm run build -- --mode netlify`. Nawigacja używa adresów z hashem i działa na statycznym hostingu. [Vite on Netlify](https://docs.netlify.com/build/frameworks/framework-setup-guides/vite/)

## Modele i licencje

Podstawowe modele pochodzą z Écorché, które wykorzystuje BodyParts3D i Z-Anatomy. Brakujące siatki i model kolana uzupełniono z oficjalnego pliku `Startup.blend` Z-Anatomy. Siatka skóry pochodzi z BodyParts3D. Modele z Z-Anatomy i Écorché oraz ich adaptacje zachowują licencję CC BY-SA 4.0. Pełne uznanie autorstwa i opis przetwarzania znajdują się w [public/models/ATTRIBUTION.md](public/models/ATTRIBUTION.md).

Geometria przedstawia jeden referencyjny model dorosłego człowieka. Schematy mają uproszczone proporcje i amplitudy ruchów. Geometria twarzy jest statyczna. Opisy przypisano strukturom edukacyjnym. Siatki kontekstowe służą do orientacji w modelu.

Do odtworzenia bazowych GLB użyj `scripts/prepare-models.mjs` z wejściowym `ecorche.meshopt.glb`, następnie `scripts/export-z-anatomy.py` z plikiem `Startup.blend` i opcjonalnym OBJ skóry FJ2810. Skrypty uruchamia się z katalogu projektu. `scripts/extend-models.mjs` integruje wyeksportowaną geometrię z modelami bazowymi. Gotowe pliki GLB w projekcie wystarczają do uruchomienia i wdrożenia aplikacji. Po ponownym eksporcie można wygenerować zoptymalizowane pliki poleceniem `node scripts/optimize-models.mjs public/models optimized-models`. Skrypt kompresuje siatki przez Meshopt i upraszcza duże siatki kontekstowe w modelu całego ciała. Zachowuje liczbę trójkątów struktur używanych w atlasie i quizach.

Przed generowaniem rozszerzenia zachowaj bazowy manifest po `extend-models.mjs` i bazowe, zoptymalizowane pliki ciała, kolana i twarzy poza katalogiem publicznym. Użyj tego samego wydania Startup.blend. Poniższe polecenia zapisują finalne GLB i manifest. Skrypt wymaga bazowych danych sprzed rozszerzenia.

```sh
blender -b --factory-startup --disable-autoexec scripts/Startup.blend -P scripts/export-z-anatomy.py -- --atlas scripts/z-geometry.json
node scripts/build-atlas.mjs base/models.generated.json base/cialo.glb scripts/z-geometry.json base/kolano.glb base/twarz.glb
node scripts/build-examples.mjs
blender -b --factory-startup --disable-autoexec scripts/Startup.blend -P scripts/export-z-anatomy.py -- --examples scripts/example-keys.json scripts/z-geometry.json
node scripts/build-examples.mjs scripts/z-geometry.json
npm run test:models
```

Przed podmianą plików porównaj geometrię i identyfikatory poleceniem `npm run test:models -- optimized-models public/models`.