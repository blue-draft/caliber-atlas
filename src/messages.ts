import type { BulletCaliber, Caliber } from './data/schema'
import type { UkraineStatus } from './data/ukraine'
import type { StatKey, StopId } from './intro'

export const langs = ['uk', 'en'] as const
export type Lang = (typeof langs)[number]

export type FactKey =
  | 'type'
  | 'year'
  | 'service'
  | 'bore'
  | 'bulletDiameter'
  | 'bulletLength'
  | 'bulletMass'
  | 'pelletDiameter'
  | 'shotMass'
  | 'caseLength'
  | 'overallLength'
  | 'bulletMaterial'
  | 'shotMaterial'
  | 'caseMaterial'
  | 'weapons'
  | 'aliases'

type CaseMaterial = Extract<Caliber, { type: 'cartridge' | 'shotshell' }>['case']['material']

/** Усі тексти інтерфейсу однією мовою; тип не дає забути переклад. */
export interface Messages {
  intro: {
    label: string
    lead: string
    hint: string
    skip: string
    /** Що змінилося на кожній зупинці. */
    stops: Record<StopId, string>
    final: (total: number) => string
    centimetres: (n: number) => string
    traced: string
    stats: Record<StatKey, string>
    /** Масштаб сітки на тлі. */
    grid: string
  }
  search: string
  searchPlaceholder: string
  shown: (n: number, total: number) => string
  scale: string
  ukraineNow: string
  ukraineNowTitle: string
  inchToMm: string
  nothingFound: string
  showAll: string
  close: string
  language: string
  view: string
  drawing: string
  model: string
  loading: string
  modelHint: string
  noWebgl: string
  drawingOf: (name: string) => string
  modelOf: (name: string) => string
  primer: string
  hiddenCartridge: string
  rimfire: string
  hiddenShot: string
  hiddenNote: string
  inUkraine: string
  otherWeapons: string
  approximateData: string
  sources: string
  ukraineSources: string
  photos: string
  addToCompare: string
  removeFromCompare: string
  compareFull: (max: number) => string
  comparison: string
  compareTitle: string
  addOneMore: string
  clear: string
  compare: (n: number) => string
  remove: (name: string) => string
  compareHint: string
  equivalentsTitle: string
  equivalentsIntro: string
  equivalentsColumns: [string, string, string, string]
  equivalentsHint: string
  present: string
  mm: string
  grams: string
  grains: (n: number) => string
  pellets: (n: number) => string
  facts: Record<FactKey, string>
  epochs: Record<Caliber['epoch'], { name: string; years: string }>
  types: Record<Caliber['type'], string>
  bulletMaterials: Record<BulletCaliber['bullet']['material'], string>
  caseMaterials: Record<CaseMaterial, string>
  approximate: Record<Caliber['approximate'][number], string>
  ukraineStatus: Record<UkraineStatus, string>
}

const ukPlural = new Intl.PluralRules('uk')

const uk: Messages = {
  intro: {
    label: 'Вступ',
    lead: 'Від мушкетної кулі до сучасного набою',
    hint: 'Гортайте вниз',
    skip: 'До атласу',
    stops: {
      'brown-bess':
        'Кругла свинцева куля для гладкого ствола. Вона менша за канал: заряджати швидко, а влучати важко.',
      'springfield-1861':
        'Куля стала видовженою. Її порожнисте дно розширюється й входить у нарізи, тож вона летить далі й точніше.',
      '45-colt': 'Капсуль, порох і куля тепер разом, в одній металевій гільзі.',
      '30-06-springfield':
        'Бездимний порох: куля стала тоншою, гострою і в мідній оболонці, а гільза довшою.',
      '5-56x45-nato':
        'Менший і легший набій, спільний для армій НАТО. Тризуб показує, що ним користується й українська армія.',
    },
    centimetres: (n) => `${n} см`,
    traced: 'Макет за фото',
    stats: { diameter: 'Діаметр кулі, мм', mass: 'Маса кулі, г', length: 'Довжина, мм' },
    grid: 'Клітинка: 1 см',
    final: (total) => `Це лише п'ять зупинок. В атласі ${total} калібр${ukPlural.select(total) === 'one' ? '' : ukPlural.select(total) === 'few' ? 'и' : 'ів'}.`,
  },
  search: 'Пошук',
  searchPlaceholder: 'Калібр, зброя, армія або рік',
  shown: (n, total) => `Показано ${n} з ${total}`,
  scale: '10 мм, масштаб однаковий',
  ukraineNow: 'Зараз в Україні',
  ukraineNowTitle: 'Тризуб на гільзі: набій зараз використовує українська армія',
  inchToMm: 'Дюйми ↔ мм',
  nothingFound: 'Нічого не знайдено.',
  showAll: 'Показати всі',
  close: 'Закрити',
  language: 'Мова',
  view: 'Вигляд',
  drawing: 'Креслення',
  model: '3D',
  loading: 'Завантаження…',
  modelHint:
    'Обертайте мишкою або пальцем, коліщатко або два пальці змінюють відстань. Розмір підігнано під вікно, це не спільний масштаб.',
  noWebgl: 'Браузер не підтримує 3D (WebGL).',
  drawingOf: (name) => `Креслення: ${name}`,
  modelOf: (name) => `3D-модель: ${name}`,
  primer: '1 – капсуль, ',
  hiddenCartridge: '2 – порох, 3 – куля в гільзі.',
  rimfire: 'Окремого капсуля немає: запальна суміш у фланці гільзи.',
  hiddenShot: '1 – капсуль, 2 – порох, 3 – пиж, 4 – дріб.',
  hiddenNote: 'Штрихова лінія показує сховане в гільзі, схематично.',
  inUkraine: 'В Україні',
  otherWeapons: 'Інша зброя',
  approximateData: 'Приблизні дані',
  sources: 'Джерела',
  ukraineSources: 'Зброя в Україні, Wikipedia',
  photos: 'Фото зброї, Wikimedia Commons',
  addToCompare: 'Додати до порівняння',
  removeFromCompare: 'Прибрати з порівняння',
  compareFull: (max) => `Уже обрано ${max} калібри`,
  comparison: 'Порівняння',
  compareTitle: 'Порівняння калібрів',
  addOneMore: 'Додайте ще один калібр',
  clear: 'Очистити',
  compare: (n) => `Порівняти (${n})`,
  remove: (name) => `Прибрати ${name}`,
  compareHint: 'Масштаб однаковий для всіх. Розміри на кресленнях у міліметрах.',
  equivalentsTitle: 'Калібри: дюйми й міліметри',
  equivalentsIntro:
    'Імперський калібр записано в частках дюйма: .357 – це 0,357 дюйма. Один дюйм дорівнює 25,4 мм.',
  equivalentsColumns: ['Дюйми', 'Точно, мм', 'Метричний аналог', 'В атласі (діаметр кулі, мм)'],
  equivalentsHint:
    'Калібр у назві умовний, тому справжній діаметр кулі трохи інший. Близькі калібри не означають, що набої взаємозамінні.',
  present: 'дотепер',
  mm: 'мм',
  grams: 'г',
  grains: (n) =>
    `${n} ${{ one: 'гран', few: 'грани' }[ukPlural.select(n) as string] ?? 'гранів'}`,
  pellets: (n) => `≈ ${n} дробинок`,
  facts: {
    type: 'Тип',
    year: 'Рік появи',
    service: 'Використання',
    bore: 'Калібр ствола',
    bulletDiameter: 'Діаметр кулі',
    bulletLength: 'Довжина кулі',
    bulletMass: 'Маса кулі',
    pelletDiameter: 'Діаметр дробинки',
    shotMass: 'Маса дробу',
    caseLength: 'Довжина гільзи',
    overallLength: 'Довжина набою',
    bulletMaterial: 'Матеріал кулі',
    shotMaterial: 'Матеріал дробу',
    caseMaterial: 'Матеріал гільзи',
    weapons: 'Зброя',
    aliases: 'Інші назви',
  },
  epochs: {
    flintlock: { name: 'Кремнієва зброя', years: 'XVII – поч. XIX ст.' },
    percussion: { name: 'Капсульна зброя', years: '1840–1860-ті' },
    'early-metallic': { name: 'Перші гільзи', years: '1850–1880-ті' },
    smokeless: { name: 'Бездимний порох', years: '1886–1930-ті' },
    modern: { name: 'Сучасні', years: 'від 1940-х' },
  },
  types: {
    'round-ball': 'кругла куля',
    minie: 'куля типу Міньє',
    cartridge: 'унітарний набій',
    shotshell: 'дробовий набій',
  },
  bulletMaterials: {
    lead: 'свинець',
    brass: 'латунь',
    'copper-jacketed': 'оболонка з мідного сплаву',
    'cupronickel-jacketed': 'мельхіорова оболонка',
    'bimetal-jacketed': 'сталева оболонка, вкрита томпаком',
    'copper-alloy': 'суцільний мідний сплав',
  },
  caseMaterials: { brass: 'латунь', copper: 'мідь', steel: 'сталь', plastic: 'пластик', 'yellow-plastic': 'жовтий пластик' },
  approximate: {
    year: 'рік появи',
    service: 'роки використання',
    boreDiameter: 'калібр ствола',
    overallLength: 'довжина набою',
    'case.profile': 'розміри гільзи',
    'case.cap': 'висота металевого дна',
    'bullet.diameter': 'діаметр кулі',
    'bullet.length': 'довжина кулі',
    'bullet.mass': 'маса кулі',
    'bullet.nose': 'форма носа кулі',
    'bullet.grooves': 'канавки кулі',
    'bullet.boatTail': 'звужений хвіст кулі',
  },
  ukraineStatus: {
    made: 'зроблено в Україні',
    used: 'іноземна, є в українських військових',
  },
}

const en: Messages = {
  intro: {
    label: 'Introduction',
    lead: 'From the musket ball to the modern cartridge',
    hint: 'Scroll down',
    skip: 'To the atlas',
    stops: {
      'brown-bess':
        'A round lead ball for a smooth barrel. It is smaller than the bore: quick to load, hard to aim.',
      'springfield-1861':
        'The bullet became elongated. Its hollow base expands into the rifling, so it flies farther and straighter.',
      '45-colt': 'Primer, powder and bullet are now together in one metal case.',
      '30-06-springfield':
        'Smokeless powder: the bullet became thinner, pointed and copper-jacketed, and the case longer.',
      '5-56x45-nato':
        'A smaller, lighter cartridge shared by NATO armies. The trident shows that the Ukrainian army uses it too.',
    },
    centimetres: (n) => `${n} cm`,
    traced: 'Model based on a photo',
    stats: { diameter: 'Bullet diameter, mm', mass: 'Bullet weight, g', length: 'Length, mm' },
    grid: 'Grid square: 1 cm',
    final: (total) => `These are only five stops. The atlas has ${total} calibers.`,
  },
  search: 'Search',
  searchPlaceholder: 'Caliber, weapon, army or year',
  shown: (n, total) => `Showing ${n} of ${total}`,
  scale: '10 mm, same scale for all',
  ukraineNow: 'In use in Ukraine',
  ukraineNowTitle: 'Trident on the case: the Ukrainian army uses this cartridge now',
  inchToMm: 'Inches ↔ mm',
  nothingFound: 'Nothing found.',
  showAll: 'Show all',
  close: 'Close',
  language: 'Language',
  view: 'View',
  drawing: 'Drawing',
  model: '3D',
  loading: 'Loading…',
  modelHint:
    'Drag with the mouse or a finger to rotate, scroll or pinch to zoom. The size is fitted to the window, not to the common scale.',
  noWebgl: 'This browser does not support 3D (WebGL).',
  drawingOf: (name) => `Drawing: ${name}`,
  modelOf: (name) => `3D model: ${name}`,
  primer: '1 – primer, ',
  hiddenCartridge: '2 – powder, 3 – bullet inside the case.',
  rimfire: 'There is no separate primer: the priming compound is in the case rim.',
  hiddenShot: '1 – primer, 2 – powder, 3 – wad, 4 – shot.',
  hiddenNote: 'Dashed lines show what is hidden in the case, schematically.',
  inUkraine: 'In Ukraine',
  otherWeapons: 'Other weapons',
  approximateData: 'Approximate data',
  sources: 'Sources',
  ukraineSources: 'Weapons in Ukraine, Wikipedia',
  photos: 'Weapon photos, Wikimedia Commons',
  addToCompare: 'Add to comparison',
  removeFromCompare: 'Remove from comparison',
  compareFull: (max) => `${max} calibers already selected`,
  comparison: 'Comparison',
  compareTitle: 'Caliber comparison',
  addOneMore: 'Add one more caliber',
  clear: 'Clear',
  compare: (n) => `Compare (${n})`,
  remove: (name) => `Remove ${name}`,
  compareHint: 'The scale is the same for all. Dimensions on the drawings are in millimetres.',
  equivalentsTitle: 'Calibers: inches and millimetres',
  equivalentsIntro:
    'An imperial caliber is a fraction of an inch: .357 means 0.357 inch. One inch is 25.4 mm.',
  equivalentsColumns: ['Inches', 'Exact, mm', 'Metric name', 'In the atlas (bullet diameter, mm)'],
  equivalentsHint:
    'The caliber in a name is nominal, so the real bullet diameter differs slightly. Similar calibers do not mean the cartridges are interchangeable.',
  present: 'present',
  mm: 'mm',
  grams: 'g',
  grains: (n) => `${n} ${n === 1 ? 'grain' : 'grains'}`,
  pellets: (n) => `≈ ${n} pellets`,
  facts: {
    type: 'Type',
    year: 'Introduced',
    service: 'Use',
    bore: 'Bore diameter',
    bulletDiameter: 'Bullet diameter',
    bulletLength: 'Bullet length',
    bulletMass: 'Bullet weight',
    pelletDiameter: 'Pellet diameter',
    shotMass: 'Shot weight',
    caseLength: 'Case length',
    overallLength: 'Overall length',
    bulletMaterial: 'Bullet material',
    shotMaterial: 'Shot material',
    caseMaterial: 'Case material',
    weapons: 'Weapons',
    aliases: 'Other names',
  },
  epochs: {
    flintlock: { name: 'Flintlock', years: '17th – early 19th century' },
    percussion: { name: 'Percussion', years: '1840s–1860s' },
    'early-metallic': { name: 'Early metallic cartridges', years: '1850s–1880s' },
    smokeless: { name: 'Smokeless powder', years: '1886–1930s' },
    modern: { name: 'Modern', years: 'from the 1940s' },
  },
  types: {
    'round-ball': 'round ball',
    minie: 'Minié-type bullet',
    cartridge: 'cartridge',
    shotshell: 'shotshell',
  },
  bulletMaterials: {
    lead: 'lead',
    brass: 'brass',
    'copper-jacketed': 'copper-alloy jacket',
    'cupronickel-jacketed': 'cupronickel jacket',
    'bimetal-jacketed': 'steel jacket clad with gilding metal',
    'copper-alloy': 'solid copper alloy',
  },
  caseMaterials: { brass: 'brass', copper: 'copper', steel: 'steel', plastic: 'plastic', 'yellow-plastic': 'yellow plastic' },
  approximate: {
    year: 'year of introduction',
    service: 'years of use',
    boreDiameter: 'bore diameter',
    overallLength: 'overall length',
    'case.profile': 'case dimensions',
    'case.cap': 'height of the metal cap',
    'bullet.diameter': 'bullet diameter',
    'bullet.length': 'bullet length',
    'bullet.mass': 'bullet weight',
    'bullet.nose': 'bullet nose shape',
    'bullet.grooves': 'bullet grooves',
    'bullet.boatTail': 'bullet boat tail',
  },
  ukraineStatus: {
    made: 'made in Ukraine',
    used: 'foreign, used by the Ukrainian military',
  },
}

export const messages: Record<Lang, Messages> = { uk, en }
