function concept(id, name, latin, group, location, anatomy, functionText, level = 0) {
  return { id, name, latin, group, location, anatomy, functionText, level }
}

export const joints = [
  concept('capsule', 'Torebka stawowa', 'Capsula articularis', 'Przekrój stawu', 'Otacza końce kości w stawie.', 'Ma zewnętrzną błonę włóknistą i wewnętrzną błonę maziową.', 'Zamyka jamę stawu i wspiera jego stabilność.'),
  concept('cavity', 'Jama stawowa', 'Cavitas articularis', 'Przekrój stawu', 'Przestrzeń między powierzchniami stawowymi wewnątrz torebki.', 'Zawiera niewielką ilość mazi stawowej. Na przekroju szczelinę poszerzono dla czytelności.', 'Umożliwia przesuwanie powierzchni stawowych przy małym tarciu.'),
  concept('cartilage', 'Chrząstka stawowa', 'Cartilago articularis', 'Przekrój stawu', 'Pokrywa powierzchnie stawowe kości.', 'Najczęściej jest to chrząstka szklista, pozbawiona naczyń krwionośnych.', 'Rozkłada nacisk i zmniejsza tarcie.'),
  concept('ligament', 'Więzadło stawowe', 'Ligamentum articulare', 'Przekrój stawu', 'Wokół stawu lub wewnątrz torebki, zależnie od stawu.', 'Pasmo tkanki łącznej zbitej, bogatej w kolagen.', 'Ogranicza nadmierne ruchy i stabilizuje staw.'),
  concept('joint-bone', 'Nasada kości', 'Epiphysis ossis', 'Przekrój stawu', 'Koniec kości długiej w sąsiedztwie stawu.', 'Wewnątrz dominuje istota gąbczasta, otoczona warstwą istoty zbitej.', 'Przenosi obciążenia między członami stawu.'),
  concept('syndesmosis', 'Więzozrost', 'Syndesmosis', 'Więzozrost', 'Np. między kością piszczelową i strzałkową.', 'Kości łączy tkanka włóknista, np. błona lub więzadło.', 'Przenosi siły przy ograniczonej ruchomości.'),
  concept('synchondrosis', 'Chrząstkozrost', 'Synchondrosis', 'Chrząstkozrost', 'Np. w połączeniu pierwszej chrząstki żebrowej z mostkiem.', 'Kości łączy chrząstka szklista. Spojenie z chrząstką włóknistą jest odrębną postacią połączenia chrzęstnego.', 'Łączy elementy szkieletu i może umożliwiać wzrost, np. w chrząstce nasadowej.'),
  concept('synostosis', 'Kościozrost', 'Synostosis', 'Kościozrost', 'Np. połączenie kręgów w dojrzałej kości krzyżowej.', 'Między dawniej rozdzielonymi elementami powstaje ciągła tkanka kostna.', 'Tworzy nieruchome połączenie.'),
  concept('suture', 'Szew czaszki', 'Sutura cranii', 'Szew czaszki', 'Między kośćmi czaszki, np. między kośćmi ciemieniowymi.', 'Wąska warstwa tkanki włóknistej łączy brzegi kości.', 'Umożliwia wzrost czaszki, zachowując stabilność połączenia.'),
  concept('sagittal', 'Szew strzałkowy', 'Sutura sagittalis', 'Szwy sklepienia czaszki', 'Pomiędzy kośćmi ciemieniowymi.', 'Łączy ich przyśrodkowe brzegi wzdłuż sklepienia.', 'Stabilizuje sklepienie czaszki.'),
  concept('coronal', 'Szew wieńcowy', 'Sutura coronalis', 'Szwy sklepienia czaszki', 'Między kością czołową a kośćmi ciemieniowymi.', 'Widoczne są przednie brzegi kości ciemieniowych.', 'Łączy przednią i środkową część sklepienia.'),
  concept('lambdoid', 'Szew węgłowy', 'Sutura lambdoidea', 'Szwy sklepienia czaszki', 'Między kością potyliczną a kośćmi ciemieniowymi.', 'Biegnie wzdłuż tylnych brzegów kości ciemieniowych.', 'Stabilizuje tylną część sklepienia.'),
  concept('squamous', 'Szew łuskowy', 'Sutura squamosa', 'Szwy sklepienia czaszki', 'Na styku kości ciemieniowej i łuski kości skroniowej.', 'Widoczna jest powierzchnia bocznego brzegu kości ciemieniowej.', 'Łączy boczne części ściany czaszki.'),
  concept('hinge', 'Staw zawiasowy', 'Ginglymus', 'Zawiasowy', 'Np. stawy międzypaliczkowe.', 'Powierzchnie prowadzą ruch głównie wokół jednej osi.', 'Zginanie i prostowanie.'),
  concept('pivot', 'Staw obrotowy', 'Articulatio trochoidea', 'Obrotowy', 'Np. bliższy staw promieniowo-łokciowy.', 'Jeden człon obraca się względem pierścienia kostno-więzadłowego.', 'Obrót wokół osi podłużnej.'),
  concept('ball', 'Staw kulisty', 'Articulatio spheroidea', 'Kulisty', 'Np. staw ramienny.', 'Kulista głowa porusza się w panewce.', 'Zginanie, prostowanie, odwodzenie, przywodzenie i rotacja.'),
  concept('saddle', 'Staw siodełkowy', 'Articulatio sellaris', 'Siodełkowy', 'Np. staw nadgarstkowo-śródręczny kciuka.', 'Każda powierzchnia jest wklęsła w jednym kierunku i wypukła w drugim.', 'Ruch w dwóch osiach. Złożony ruch kciuka umożliwia przeciwstawianie.', 1),
  concept('ellipsoid', 'Staw elipsoidalny', 'Articulatio ellipsoidea', 'Elipsoidalny', 'Np. staw promieniowo-nadgarstkowy.', 'Owalna powierzchnia wypukła pasuje do powierzchni wklęsłej.', 'Ruch wokół dwóch osi oraz obwodzenie.', 1),
  concept('plane', 'Staw płaski', 'Articulatio plana', 'Płaski', 'Np. część stawów międzynadgarstkowych.', 'Powierzchnie są prawie płaskie.', 'Umożliwia niewielki ślizg między powierzchniami.', 1),
]

export const fibers = [
  concept('belly', 'Brzusiec mięśnia', 'Venter musculi', 'Budowa mięśnia', 'Pomiędzy obszarami przyczepów.', 'Część kurczliwa złożona z pęczków włókien.', 'Wytwarza siłę i podczas skracania może się pogrubiać.'),
  concept('tendon', 'Ścięgno', 'Tendo', 'Budowa mięśnia', 'Na końcu mięśnia lub w jego obrębie.', 'Uporządkowane pęczki kolagenu.', 'Przenosi siłę mięśnia na struktury przyczepu.'),
  concept('origin', 'Przyczep początkowy', 'Origo musculi', 'Budowa mięśnia', 'Jeden z końców mięśnia, w kończynach zwykle bliższy.', 'Obszar zakotwiczenia włókien lub ścięgna.', 'W typowym opisie ruchu stanowi punkt względnie stabilny.'),
  concept('insertion', 'Przyczep końcowy', 'Insertio musculi', 'Budowa mięśnia', 'Drugi koniec mięśnia, w kończynach zwykle dalszy.', 'Obszar połączenia z kością lub inną strukturą.', 'Przenosi siłę na element, który typowo porusza się podczas skurczu.'),
  concept('fascicle', 'Pęczek włókien', 'Fasciculus muscularis', 'Budowa wewnętrzna', 'Wewnątrz brzuśca mięśnia.', 'Grupa włókien mięśniowych otoczona omięsną.', 'Porządkuje przebieg włókien oraz przenoszenie siły.'),
  concept('fiber', 'Włókno mięśniowe', 'Fibra muscularis', 'Budowa wewnętrzna', 'Wewnątrz pęczka.', 'Wydłużona, wielojądrowa komórka zawierająca miofibryle.', 'Kurczy się po pobudzeniu.'),
  concept('myofibril', 'Miofibryla', 'Myofibrilla', 'Budowa wewnętrzna', 'Wewnątrz włókna mięśniowego.', 'Ciąg kolejnych sarkomerów.', 'Wytwarza siłę w osi włókna.'),
  concept('sarcomere', 'Sarkomer', 'Sarcomerum', 'Sarkomer', 'Odcinek miofibryli między sąsiednimi liniami Z.', 'Filamenty cienkie i grube częściowo zachodzą na siebie.', 'Podczas skracania linie Z zbliżają się do siebie. Długość filamentów się nie zmienia.'),
  concept('actin', 'Filament aktynowy', 'Filamentum actini', 'Sarkomer', 'Filament cienki zakotwiczony przy linii Z.', 'Głównie aktyna, tropomiozyna i kompleks troponiny.', 'Przesuwa się względem filamentów grubych podczas cyklu mostków poprzecznych.', 1),
  concept('myosin', 'Filament miozynowy', 'Filamentum myosini', 'Sarkomer', 'W środkowej części sarkomeru.', 'Zbudowany głównie z miozyny II z ruchomymi główkami.', 'Główki wiążą aktynę i wykorzystują energię ATP do wytwarzania siły.', 1),
  concept('flexor', 'Zginacz łokcia', 'Flexor articulationis cubiti', 'Antagoniści', 'Przednia strona ramienia. Przykładem jest mięsień dwugłowy.', 'Brzusiec i ścięgna przebiegają przed osią łokcia.', 'Zmniejsza kąt między ramieniem a przedramieniem.'),
  concept('extensor', 'Prostownik łokcia', 'Extensor articulationis cubiti', 'Antagoniści', 'Tylna strona ramienia. Przykładem jest mięsień trójgłowy.', 'Ścięgno dochodzi do wyrostka łokciowego za osią łokcia.', 'Zwiększa kąt między ramieniem a przedramieniem.'),
  concept('fusiform', 'Mięsień wrzecionowaty', 'Musculus fusiformis', 'Układ włókien', 'Np. mięsień dwugłowy ramienia.', 'Włókna biegną głównie wzdłuż osi mięśnia, a brzusiec zwęża się ku końcom.', 'Podłużny przebieg pozwala na znaczne skrócenie.'),
  concept('pennate', 'Mięsień pierzasty', 'Musculus pennatus', 'Układ włókien', 'Np. część mięśnia czworogłowego uda.', 'Włókna dochodzą skośnie do ścięgna w układzie przypominającym pióro.', 'Taki układ pozwala zmieścić więcej włókien w danej objętości.', 1),
]

export const diagrams = { polaczenia: joints, szkieletowe: fibers }
