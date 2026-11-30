export const kneeGroup = 'Staw kolanowy · model anatomiczny'

const anatomy = [
  ['femur', 'Femur.l', 'Kość udowa', 'Femur', 'Powyżej szpary stawu kolanowego.', 'Końcowa część jest zakończona kłykciami. Z przodu łączy się z rzepką.', 'Przenosi obciążenia między biodrem a kolanem.', '#d9cbb3'],
  ['tibia', 'Tibia.l', 'Kość piszczelowa', 'Tibia', 'Poniżej szpary stawu kolanowego, przyśrodkowo względem strzałki.', 'Górny koniec zawiera kłykcie i wyniosłość międzykłykciową.', 'Przenosi ciężar ciała z uda na stopę.', '#d9cbb3'],
  ['fibula', 'Fibula.l', 'Kość strzałkowa', 'Fibula', 'Bocznie od kości piszczelowej.', 'Jej głowa styka się z piszczelą w stawie piszczelowo-strzałkowym bliższym.', 'Stanowi miejsce przyczepu mięśni i więzadeł.', '#d9cbb3'],
  ['patella', 'Patella.l', 'Rzepka', 'Patella', 'Przed dolnym końcem kości udowej.', 'Trzeszczka połączona ze ścięgnem mięśnia czworogłowego i więzadłem rzepki.', 'Zwiększa ramię dźwigni mechanizmu prostowania kolana.', '#d9cbb3'],
  ['acl', 'Anterior cruciate ligament.l', 'Więzadło krzyżowe przednie', 'Ligamentum cruciatum anterius', 'Wewnątrz torebki, poza jamą maziową.', 'Biegnie od przedniego pola międzykłykciowego piszczeli ku kłykciowi bocznemu kości udowej.', 'Hamuje przesuwanie piszczeli ku przodowi względem kości udowej.', '#d9a062', 2],
  ['pcl', 'Posterior cruciate ligament.l', 'Więzadło krzyżowe tylne', 'Ligamentum cruciatum posterius', 'Wewnątrz torebki, za więzadłem krzyżowym przednim.', 'Biegnie od tylnego pola międzykłykciowego piszczeli do kłykcia przyśrodkowego kości udowej.', 'Hamuje przesuwanie piszczeli ku tyłowi względem kości udowej.', '#e3bd79', 2],
  ['knee-capsule', 'Articular capsule of knee joint.l', 'Torebka stawu kolanowego', 'Capsula articularis genus', 'Otacza staw kolanowy.', 'Błona włóknista jest wzmocniona przez otaczające struktury. Od środka wyściela ją błona maziowa.', 'Ogranicza przestrzeń stawu i wspiera jego stabilność.', '#bca2de', 1, 0.28],
]

export const knee = anatomy.map(([id, source, name, latin, location, anatomy, functionText, color, level = 0, alpha]) => ({
  id, source, name, latin, location, anatomy, functionText, color, level, alpha, group: kneeGroup,
}))
