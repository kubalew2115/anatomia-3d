const skullRows = [
  ['frontal bone', 'Kość czołowa', 'Os frontale', 'Mózgoczaszka', 'Czoło i górna ściana oczodołów.', 'Łuska, części oczodołowe i część nosowa.', 'Osłania płaty czołowe i współtworzy oczodoły.'],
  ['parietal bone', 'Kość ciemieniowa', 'Os parietale', 'Mózgoczaszka', 'Sklepienie i boczna ściana czaszki.', 'Kość płaska połączona m.in. szwem strzałkowym z kością strony przeciwnej.', 'Chroni górno-boczną część mózgowia.', 0, 'a'],
  ['temporal bone', 'Kość skroniowa', 'Os temporale', 'Mózgoczaszka', 'Bok i podstawa czaszki, wokół ucha.', 'Części łuskowa, skalista i bębenkowa oraz wyrostki sutkowaty i rylcowaty.', 'Zawiera struktury słuchu i równowagi oraz tworzy panewkę stawu skroniowo-żuchwowego.', 0, 'a'],
  ['occipital bone', 'Kość potyliczna', 'Os occipitale', 'Mózgoczaszka', 'Tył i dolna część czaszki.', 'Otwór wielki, łuska i kłykcie potyliczne.', 'Osłania mózgowie i łączy czaszkę z kręgiem szczytowym.'],
  ['sphenoid bone', 'Kość klinowa', 'Os sphenoidale', 'Mózgoczaszka', 'Środkowa część podstawy czaszki.', 'Trzon z siodłem tureckim, skrzydła większe i mniejsze oraz wyrostki skrzydłowate.', 'Współtworzy podstawę czaszki i oczodoły. Dół przysadki mieści przysadkę.'],
  ['ethmoid bone', 'Kość sitowa', 'Os ethmoidale', 'Mózgoczaszka', 'Między oczodołami u góry jamy nosowej.', 'Blaszka sitowa i pionowa oraz dwa błędniki sitowe.', 'Współtworzy oczodół i przegrodę nosa. Przez blaszkę sitową przechodzą nici węchowe.', 2],
  ['nasal bone', 'Kość nosowa', 'Os nasale', 'Twarzoczaszka', 'Nasada i górna część grzbietu nosa.', 'Mała, parzysta blaszka kostna.', 'Buduje kostne podparcie grzbietu nosa.', 1, 'a'],
  ['zygomatic bone', 'Kość jarzmowa', 'Os zygomaticum', 'Twarzoczaszka', 'Boczna część twarzy pod oczodołem.', 'Kość z wyrostkami czołowym i skroniowym.', 'Kształtuje policzek, oczodół i łuk jarzmowy.', 0, 'a'],
  ['lacrimal bone', 'Kość łzowa', 'Os lacrimale', 'Twarzoczaszka', 'Przednia część przyśrodkowej ściany oczodołu.', 'Cienka blaszka z bruzdą łzową.', 'Współtworzy dół woreczka łzowego.', 2, 'a'],
  ['palatine bone', 'Kość podniebienna', 'Os palatinum', 'Twarzoczaszka', 'Tylna część jamy nosowej i podniebienia twardego.', 'Blaszka pozioma i prostopadła.', 'Oddziela jamę ustną od nosowej i współtworzy ściany nosa.', 2, 'a'],
  ['maxilla', 'Szczęka', 'Maxilla', 'Twarzoczaszka', 'Środkowe piętro twarzy, poniżej oczodołu.', 'Trzon z zatoką szczękową i cztery wyrostki, w tym zębodołowy.', 'Utrzymuje górne zęby i współtworzy oczodół i podniebienie.', 0, 'a'],
  ['mandible', 'Żuchwa', 'Mandibula', 'Twarzoczaszka', 'Dolne piętro twarzy.', 'Trzon oraz dwie gałęzie z wyrostkami kłykciowym i dziobiastym.', 'Porusza dolnym łukiem zębowym podczas żucia i mowy.'],
  ['vomer', 'Lemiesz', 'Vomer', 'Twarzoczaszka', 'Tylno-dolna część przegrody nosa.', 'Pojedyncza cienka blaszka kostna.', 'Oddziela prawą i lewą jamę nosową.', 2],
  ['inferior nasal concha', 'Małżowina nosowa dolna', 'Concha nasalis inferior', 'Twarzoczaszka', 'Boczna ściana jamy nosowej.', 'Samodzielna, parzysta, zakrzywiona blaszka kostna.', 'Zwiększa powierzchnię błony śluzowej i wpływa na przepływ powietrza.', 2, 'a'],
]

export const skull = skullRows.flatMap(([source, name, latin, group, location, anatomy, functionText, level = 0, pair]) => {
  const info = { group, location, anatomy, functionText, level }
  if (!pair) return [{ ...info, source, name, latin }]
  const gender = latin === 'Maxilla' || latin.startsWith('Concha') ? ['sinistra', 'dextra'] : ['sinistrum', 'dextrum']
  return ['left', 'right'].map((side, index) => ({
    ...info, source: side + ' ' + source, side, baseName: name, baseLatin: latin,
    name: name + (index === 0 ? ' lewa' : ' prawa'), latin: latin + ' ' + gender[index],
  }))
})

const ordinals = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth']
const vertebrae = [
  ['cervical', 'C', 'Szyjny', 7, 'cervicalis'],
  ['thoracic', 'T', 'Piersiowy', 12, 'thoracica'],
  ['lumbar', 'L', 'Lędźwiowy', 5, 'lumbalis'],
].flatMap(([region, code, group, length, term]) => Array.from({ length }, (_, index) => {
  const symbol = code + (index + 1)
  const atlas = symbol === 'C1'
  const axis = symbol === 'C2'
  return {
    source: ordinals[index] + ' ' + region + ' vertebra',
    aliases: atlas ? ['atlas'] : axis ? ['axis'] : [],
    name: atlas ? 'Kręg szczytowy C1' : axis ? 'Kręg obrotowy C2' : 'Kręg ' + symbol,
    latin: atlas ? 'Atlas' : axis ? 'Axis' : 'Vertebra ' + term + ' ' + (index + 1),
    group, level: atlas || axis || ['T1', 'L1'].includes(symbol) ? 0 : 1,
    location: 'Odcinek ' + group.toLowerCase() + ' kręgosłupa. Poziom ' + symbol + '.',
    anatomy: atlas ? 'Łuk przedni i tylny oraz dwie masy boczne. Nie ma typowego trzonu.' : axis ? 'Charakterystyczny ząb wystaje ku górze i stanowi oś obrotu kręgu C1.' : code === 'T' ? 'Trzon, łuk, wyrostki oraz powierzchnie połączeń żebrowych.' : code === 'L' ? 'Masywny trzon, łuk i wyrostki. Typowy wyrostek kolczysty jest szeroki i krótki.' : 'Trzon, łuk, wyrostki i otwory w wyrostkach poprzecznych.',
    functionText: atlas ? 'Podtrzymuje czaszkę i uczestniczy w ruchach potakiwania.' : axis ? 'Umożliwia obrót głowy w stawach szczytowo-obrotowych.' : code === 'T' ? 'Współtworzy szkielet klatki piersiowej i chroni rdzeń kręgowy.' : 'Przenosi obciążenia i współtworzy kanał kręgowy.',
  }
}))

export const spine = [
  ...vertebrae,
  { source: 'sacrum', name: 'Kość krzyżowa', latin: 'Os sacrum', group: 'Krzyżowy', location: 'Między kośćmi biodrowymi, poniżej L5.', anatomy: 'Powstaje ze zrośnięcia pięciu kręgów krzyżowych.', functionText: 'Przenosi ciężar tułowia na obręcz miedniczną.' },
  { source: 'coccyx', name: 'Kość guziczna', latin: 'Os coccygis', group: 'Guziczny', location: 'Dolny koniec kręgosłupa.', anatomy: 'Zwykle trzy do pięciu szczątkowych kręgów guzicznych.', functionText: 'Jest miejscem przyczepu struktur dna miednicy.' },
]

export function disc(source, levelPair, group) {
  return {
    source, name: 'Krążek ' + levelPair, latin: 'Discus intervertebralis ' + levelPair,
    group, level: 2, location: 'Między trzonami kręgów na poziomie ' + levelPair + '.',
    anatomy: 'Obwodowy pierścień włóknisty otacza jądro miażdżyste.',
    functionText: 'Rozkłada obciążenia i pozwala na niewielki ruch między sąsiednimi trzonami.',
  }
}