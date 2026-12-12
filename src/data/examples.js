// Study and quizzes use the same structure IDs as the original diagrams.
export const examples = {
  polaczenia: {
    'Szwy sklepienia czaszki': ['sutures', 'Powierzchnie szwów na obu kościach ciemieniowych'],
    'Więzozrost': ['syndesmosis', 'Błona międzykostna przedramienia'],
    'Chrząstkozrost': ['synchondrosis', 'Pierwsze żebro i rękojeść mostka'],
    'Kościozrost': ['synostosis', 'Zrośnięte kręgi kości krzyżowej'],
    'Szew czaszki': ['suture', 'Brzegi szwu strzałkowego między kośćmi ciemieniowymi'],
    'Zawiasowy': ['hinge', 'Staw międzypaliczkowy bliższy palca wskazującego'],
    'Obrotowy': ['pivot', 'Obrót kości promieniowej względem łokciowej'],
    'Kulisty': ['ball', 'Głowa kości ramiennej i wydrążenie stawowe łopatki'],
    'Siodełkowy': ['saddle', 'Kość czworoboczna większa i I kość śródręcza'],
    'Elipsoidalny': ['ellipsoid', 'Staw promieniowo-nadgarstkowy'],
    'Płaski': ['plane', 'Ślizg między kością główkowatą a haczykowatą'],
  },
  szkieletowe: {
    'Budowa mięśnia': ['biceps', 'Mięsień dwugłowy ramienia i jego przyczepy'],
    'Antagoniści': ['antagonists', 'Mięsień dwugłowy i trójgłowy ramienia'],
  },
}

export const exampleFiles = id => Object.fromEntries(
  Object.entries(examples[id] ?? {}).map(([group, [key]]) => [group, 'models/demo-' + key + '.glb'])
)
