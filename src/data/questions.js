const single = (module, id, prompt, options, answer, explanation, level = 0) =>
  ({ module, id, prompt, options, answer: [String(answer)], explanation, level, type: 'single' })
const multi = (module, id, prompt, options, answer, explanation, level = 1) =>
  ({ module, id, prompt, options, answer: answer.map(String), explanation, level, type: 'multi' })
const tf = (module, id, prompt, correct, explanation) =>
  single(module, id, prompt, ['Prawda', 'Fałsz'], correct ? 0 : 1, explanation)
const pairs = (module, id, prompt, entries, explanation) =>
  ({ module, id, prompt, pairs: entries, answer: entries.map((_, index) => String(index)), explanation, type: 'pairs', level: 1 })

export const theory = [
  single('szkielet', 'sk-hyoid', 'Która kość nie łączy się stawowo z inną kością?', ['Gnykowa', 'Skokowa', 'Łokciowa', 'Łopatka'], 0, 'Kość gnykową utrzymują mięśnie i więzadła.'),
  single('szkielet', 'sk-ribs', 'Które żebra są wolne?', ['I–VII', 'VIII–X', 'XI–XII', 'III–V'], 2, 'Ich przednie końce nie łączą się z mostkiem.'),
  single('szkielet', 'sk-wrist', 'Ile kości tworzy nadgarstek jednej ręki?', ['5', '7', '8', '14'], 2, 'Dwa szeregi po cztery kości.'),
  single('szkielet', 'sk-tarsus', 'Która kość stępu łączy się z piszczelą?', ['Piętowa', 'Skokowa', 'Łódkowata', 'Sześcienna'], 1, 'Bloczek kości skokowej wchodzi w widełki podudzia.'),
  multi('szkielet', 'sk-pelvis', 'Które kości zrastają się w kość miedniczną?', ['Biodrowa', 'Kulszowa', 'Łonowa', 'Krzyżowa'], [0, 1, 2], 'Trzy części łączą się w okolicy panewki.'),
  tf('szkielet', 'sk-thumb', 'Kciuk i paluch mają po dwa paliczki.', true, 'W obu brak paliczka środkowego.'),
  single('polaczenia', 'jt-suture', 'Który szew łączy kości ciemieniowe?', ['Wieńcowy', 'Strzałkowy', 'Węgłowy', 'Łuskowy'], 1, 'Szew strzałkowy (sutura sagittalis) biegnie między kośćmi ciemieniowymi.'),
  pairs('polaczenia', 'jt-skull', 'Dopasuj szwy czaszki do kości.', [['Wieńcowy (sutura coronalis)', 'Czołowa i ciemieniowe'], ['Węgłowy (sutura lambdoidea)', 'Potyliczna i ciemieniowe'], ['Łuskowy (sutura squamosa)', 'Skroniowa i ciemieniowa']], 'Szwy należą do połączeń włóknistych.'),
  single('cialo', 'body-breath', 'Który mięsień obniża swoje kopuły podczas wdechu?', ['Przepona', 'Zębaty przedni', 'Piersiowy mniejszy', 'Prosty brzucha'], 0, 'Skurcz przepony zwiększa objętość klatki piersiowej.'),
  single('cialo', 'body-thigh', 'Który mięsień należy do tylnej grupy uda?', ['Smukły', 'Półścięgnisty', 'Krawiecki', 'Obszerny boczny'], 1, 'Mięsień półścięgnisty prostuje biodro i zgina kolano.'),
  single('czaszka', 'sk-count', 'Ile kości liczy czaszka osoby dorosłej bez kosteczek słuchowych?', ['14', '20', '22', '28'], 2, 'Mózgoczaszka ma 8 kości, a twarzoczaszka 14.'),
  single('czaszka', 'sk-orbit', 'Która kość jest podstawowym składnikiem górnej ściany oczodołu?', ['Czołowa', 'Potyliczna', 'Nosowa', 'Żuchwa'], 0, 'Część oczodołowa kości czołowej tworzy większość sklepienia oczodołu.'),
  single('czaszka', 'sk-sella', 'W której kości znajduje się siodło tureckie?', ['Sitowej', 'Klinowej', 'Potylicznej', 'Jarzmowej'], 1, 'Siodło tureckie znajduje się na górnej powierzchni trzonu kości klinowej.', 1),
  multi('czaszka', 'sk-par', 'Które z wymienionych kości są parzyste?', ['Ciemieniowa', 'Żuchwa', 'Nosowa', 'Lemiesz'], [0, 2], 'Kości ciemieniowe i nosowe występują po obu stronach.'),
  tf('czaszka', 'sk-eth', 'Nici węchowe przechodzą przez blaszkę sitową.', true, 'Blaszka sitowa zawiera liczne drobne otwory węchowe.'),
  pairs('czaszka', 'sk-pairs', 'Dopasuj kości do ich charakterystycznych elementów.', [['Kość potyliczna', 'Otwór wielki'], ['Kość klinowa', 'Siodło tureckie'], ['Kość skroniowa', 'Wyrostek sutkowaty']], 'Otwór wielki, siodło tureckie i wyrostek sutkowaty należą do różnych kości podstawy czaszki.'),
  single('kregoslup', 'sp-c1', 'Który kręg nie ma typowego trzonu?', ['L1', 'C1', 'C2', 'T1'], 1, 'Kręg szczytowy tworzą łuki przedni i tylny oraz masy boczne.'),
  single('kregoslup', 'sp-c2', 'Na którym kręgu znajduje się ząb stanowiący oś obrotu atlasu?', ['C1', 'C2', 'C7', 'T1'], 1, 'Ząb należy do kręgu obrotowego C2.'),
  single('kregoslup', 'sp-count', 'Ile kręgów zawiera odcinek piersiowy?', ['5', '7', '10', '12'], 3, 'Odcinek piersiowy to dwanaście kręgów T1–T12.'),
  multi('kregoslup', 'sp-disc', 'Co tworzy krążek międzykręgowy?', ['Jądro miażdżyste', 'Łuk kręgu', 'Pierścień włóknisty', 'Wyrostek kolczysty'], [0, 2], 'Pierścień włóknisty otacza jądro miażdżyste.'),
  tf('kregoslup', 'sp-sacrum', 'Kość krzyżowa powstaje ze zrośnięcia pięciu kręgów.', true, 'Pięć kręgów krzyżowych w dorosłym szkielecie tworzy kość krzyżową.'),
  pairs('kregoslup', 'sp-pairs', 'Dopasuj odcinki do liczby kręgów.', [['Szyjny', '7'], ['Piersiowy', '12'], ['Lędźwiowy', '5']], 'Powyżej kości krzyżowej występują zwykle 24 wolne kręgi.'),
  single('polaczenia', 'jt-hinge', 'Jaki ruch jest typowy dla stawu zawiasowego?', ['Obrót wokół długiej osi', 'Zginanie i prostowanie', 'Ślizg w płaszczyźnie', 'Obwodzenie'], 1, 'Staw zawiasowy porusza się głównie wokół jednej osi.'),
  single('polaczenia', 'jt-suture', 'Jaki materiał łączy kości w szwie czaszki?', ['Chrząstka szklista', 'Tkanka włóknista', 'Tkanka kostna', 'Tkanka mięśniowa'], 1, 'Szew jest połączeniem włóknistym.'),
  multi('polaczenia', 'jt-structure', 'Które elementy są charakterystyczne dla stawu maziowego?', ['Torebka stawowa', 'Jama stawowa', 'Szew strzałkowy', 'Chrząstka stawowa'], [0, 1, 3], 'Torebka ogranicza jamę stawową, a chrząstka pokrywa powierzchnie stawowe.'),
  tf('polaczenia', 'jt-bone', 'Dojrzała kość krzyżowa jest przykładem kościozrostu.', true, 'W miejscu dawnych połączeń kręgów występuje ciągła tkanka kostna.'),
  pairs('polaczenia', 'jt-pairs', 'Dopasuj typ stawu do przykładu.', [['Kulisty', 'Ramienny'], ['Obrotowy', 'Promieniowo-łokciowy bliższy'], ['Siodełkowy', 'Nadgarstkowo-śródręczny kciuka']], 'Geometria powierzchni stawowych wyznacza dostępne kierunki ruchu.'),
  single('szkieletowe', 'ms-z', 'Co wyznacza granice sarkomeru?', ['Dwie linie Z', 'Dwie linie M', 'Dwa ścięgna', 'Dwie omięsne'], 0, 'Sarkomer jest odcinkiem miofibryli między dwiema liniami Z.'),
  single('szkieletowe', 'ms-atp', 'Które białko wykorzystuje ATP w cyklu mostków poprzecznych?', ['Kolagen', 'Miozyna', 'Troponina C', 'Elastyna'], 1, 'Główki miozyny mają aktywność ATP-azy.', 1),
  tf('szkieletowe', 'ms-length', 'Filamenty aktynowe skracają się podczas skurczu.', false, 'Filamenty przesuwają się względem siebie i zachowują długość.'),
  multi('szkieletowe', 'ms-elbow', 'Które mięśnie mogą zginać staw łokciowy?', ['Dwugłowy ramienia', 'Trójgłowy ramienia', 'Ramienny', 'Ramienno-promieniowy'], [0, 2, 3], 'Trójgłowy ramienia jest głównym prostownikiem łokcia.'),
  pairs('szkieletowe', 'ms-pairs', 'Dopasuj struktury do ich opisu.', [['Ścięgno', 'Przenosi siłę na przyczep'], ['Pęczek', 'Zawiera włókna mięśniowe'], ['Sarkomer', 'Odcinek między liniami Z']], 'Te struktury pozwalają prześledzić drogę od mikroskopowej jednostki kurczliwej do przyczepu.'),
  single('cialo', 'bd-deltoid', 'Który mięsień okrywa staw ramienny i odpowiada za odwodzenie ramienia?', ['Naramienny', 'Ramienny', 'Płaszczkowaty', 'Podkolanowy'], 0, 'Część barkowa mięśnia naramiennego odwodzi ramię.'),
  single('cialo', 'bd-calf', 'Który mięsień leży głębiej od brzuchatego łydki i działa wraz z nim przez ścięgno piętowe?', ['Piszczelowy przedni', 'Płaszczkowaty', 'Krawiecki', 'Gruszkowaty'], 1, 'Płaszczkowaty leży pod brzuchatym i zgina podeszwowo stopę.'),
  multi('cialo', 'bd-rotator', 'Które mięśnie należą do stożka rotatorów?', ['Nadgrzebieniowy', 'Podłopatkowy', 'Dwugłowy ramienia', 'Naramienny'], [0, 1], 'Stożek tworzą też mięśnie podgrzebieniowy i obły mniejszy.'),
  tf('cialo', 'bd-rectus', 'Mięsień prosty uda działa zarówno na biodro, jak i kolano.', true, 'Przechodzi przez oba stawy, zgina biodro i prostuje kolano.'),
  pairs('cialo', 'bd-pairs', 'Dopasuj mięśnie do ich działania.', [['Trójgłowy ramienia', 'Prostowanie łokcia'], ['Zębaty przedni', 'Wysuwanie łopatki'], ['Piszczelowy przedni', 'Zgięcie grzbietowe stopy']], 'Każdy mięsień ma charakterystyczną linię działania zależną od jego przyczepów.'),
  single('twarz', 'fc-mass', 'Który mięsień unosi żuchwę podczas zaciskania zębów?', ['Okrężny ust', 'Śmiechowy', 'Żwacz', 'Policzkowy'], 2, 'Żwacz biegnie od łuku jarzmowego do bocznej powierzchni żuchwy.'),
  single('twarz', 'fc-zyg', 'Który mięsień unosi i odciąga kąt ust w czasie uśmiechu?', ['Jarzmowy większy', 'Bródkowy', 'Nosowy', 'Marszczący brwi'], 0, 'Mięsień jarzmowy większy dochodzi do kąta ust.'),
  multi('twarz', 'fc-chew', 'Które mięśnie należą do mięśni żucia?', ['Żwacz', 'Skroniowy', 'Okrężny oka', 'Skrzydłowy boczny'], [0, 1, 3], 'Do grupy żucia należy także mięsień skrzydłowy przyśrodkowy.'),
  tf('twarz', 'fc-bucc', 'Mięsień policzkowy pomaga utrzymać pokarm między zębami.', true, 'Dociska policzek do łuków zębowych. Anatomicznie zalicza się go do mięśni mimicznych.'),
  pairs('twarz', 'fc-pairs', 'Dopasuj mięśnie do ruchów.', [['Okrężny oka', 'Zamykanie powiek'], ['Bródkowy', 'Unoszenie dolnej wargi'], ['Śmiechowy', 'Odciąganie kąta ust bocznie']], 'Przyczepy w skórze i sąsiednich mięśniach pozwalają zmieniać wyraz twarzy.'),
]

theory.push({ module: 'polaczenia', id: 'jt-section', type: 'section', target: 'cartilage', prompt: 'Wskaż chrząstkę stawową na przekroju.', explanation: 'Chrząstka stawowa pokrywa powierzchnie nasad zwrócone w stronę jamy stawu.', level: 1 })
