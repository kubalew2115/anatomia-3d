export const modules = [
  { id: 'czaszka', title: 'Kości czaszki', description: 'Poznaj kości mózgoczaszki i twarzoczaszki oraz ich położenie.', color: 'violet', icon: 'skull', category: 'Układ kostny', kind: 'model' },
  { id: 'kregoslup', title: 'Kości kręgosłupa', description: 'Prześledź odcinki kręgosłupa, kręgi i krążki międzykręgowe.', color: 'blue', icon: 'spine', category: 'Układ kostny', kind: 'model' },
  { id: 'szkielet', title: 'Cały szkielet', description: 'Poznaj kości od głowy po stopy i porównaj je w wybranych okolicach ciała.', color: 'blue', icon: 'body', category: 'Układ kostny', kind: 'model' },
  { id: 'polaczenia', title: 'Połączenia kości', description: 'Porównaj połączenia ścisłe, budowę stawów i ich ruchomość.', color: 'teal', icon: 'joint', category: 'Układ kostny', kind: 'diagram' },
  { id: 'szkieletowe', title: 'Mięśnie szkieletowe', description: 'Zobacz budowę mięśnia od brzuśca do sarkomeru i poznaj mechanizm skurczu.', color: 'amber', icon: 'fiber', category: 'Układ mięśniowy', kind: 'diagram' },
  { id: 'cialo', title: 'Mięśnie całego ciała', description: 'Odkryj powierzchowne i głębokie mięśnie całego ciała.', color: 'rose', icon: 'body', category: 'Układ mięśniowy', kind: 'model' },
  { id: 'twarz', title: 'Mięśnie twarzy', description: 'Poznaj mięśnie mimiczne i mięśnie poruszające żuchwą.', color: 'pink', icon: 'face', category: 'Układ mięśniowy', kind: 'model' },
]

export const categories = [...new Set(modules.map(item => item.category))].map(title => ({
  title, items: modules.filter(item => item.category === title),
}))

export const levels = ['Łatwy', 'Średni', 'Trudny']
export const modes = [
  { id: 'learn', title: 'Nauka' },
  { id: 'match', title: 'Przyporządkuj' },
  { id: 'recognize', title: 'Rozpoznaj' },
  { id: 'point', title: 'Wskaż' },
  { id: 'theory', title: 'Teoria' },
]

export const muscleGroups = ['Szyja', 'Klatka piersiowa', 'Brzuch', 'Plecy', 'Obręcz barkowa', 'Ramię', 'Przedramię', 'Dłoń', 'Pośladki', 'Udo', 'Podudzie', 'Stopa']
export const spineGroups = ['Szyjny', 'Piersiowy', 'Lędźwiowy', 'Krzyżowy', 'Guziczny']

export function searchKey(value) {
  return value.toLocaleLowerCase('pl').normalize('NFD').replace(/\p{Diacritic}/gu, '').replaceAll('ł', 'l').replace(/[^a-z0-9]+/g, ' ').trim()
}

export function structureLabel(item, level = 0) {
  return level === 2 ? item.latin : level === 0 ? item.baseName ?? item.name : item.name
}

export function eligibleStructures(items, level) {
  const filtered = items.filter((item) => !item.context && (item.level ?? 0) <= level)
  if (level !== 0) return filtered
  return [...new Map(filtered.map((item) => [item.baseName ?? item.name, item])).values()]
}