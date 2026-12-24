import { z } from 'zod'

/** Усі розміри в міліметрах, маса в грамах. */
const mm = z.number().positive()

const text = z.strictObject({ uk: z.string().min(1), en: z.string().min(1) })

export const epochs = ['flintlock', 'percussion', 'early-metallic', 'smokeless', 'modern'] as const

/** Поля, які можна позначити як приблизні. */
const approximable = z.enum([
  'year',
  'service',
  'boreDiameter',
  'overallLength',
  'case.profile',
  'case.cap',
  'bullet.diameter',
  'bullet.length',
  'bullet.mass',
  'bullet.nose',
  'bullet.grooves',
  'bullet.boatTail',
])

const source = z.strictObject({
  title: z.string().min(1),
  url: z.url({ protocol: /^https?$/ }),
  /** Що саме взято з цього джерела. */
  note: text.optional(),
})

const bulletBase = {
  diameter: mm,
  mass: z.number().positive(),
  /** `bimetal-jacketed`: сталева оболонка, вкрита томпаком; `copper-alloy`: суцільна, без оболонки. */
  material: z.enum(['lead', 'brass', 'copper-jacketed', 'cupronickel-jacketed', 'bimetal-jacketed', 'copper-alloy']),
}

const roundBall = z.strictObject(bulletBase)

/** Пилкоподібна канавка: найглибша з боку дна, до носа плавно виходить на повний діаметр. */
const groove = z.strictObject({
  /** Відстань від дна кулі. */
  start: z.number().nonnegative(),
  length: mm,
  /** Глибина по радіусу. */
  depth: mm,
})

/** Похибка додавання десяткових дробів, мм. */
const EPSILON = 1e-6

const elongatedBullet = z
  .strictObject({
    ...bulletBase,
    length: mm,
    nose: z.strictObject({
      shape: z.enum(['round', 'ogive', 'cone']),
      length: mm,
      /** Діаметр притуплення на кінчику; 0 означає гострий ніс. */
      tipDiameter: z.number().nonnegative(),
    }),
    /** Звужений хвіст; відсутній у куль із пласким дном. */
    boatTail: z.strictObject({ length: mm, endDiameter: mm }).optional(),
    /** Канавки від дна до носа. */
    grooves: z.array(groove).min(1).optional(),
  })
  .refine(
    (b) => {
      let free = b.boatTail?.length ?? 0
      for (const g of b.grooves ?? []) {
        if (g.start < free - EPSILON) return false
        free = g.start + g.length
      }
      return !b.grooves || free <= b.length - b.nose.length + EPSILON
    },
    { message: 'Канавки мають іти від дна, не перетинатися й лежати на циліндричній частині', path: ['grooves'] },
  )
  .refine((b) => (b.grooves ?? []).every((g) => g.depth < b.diameter / 2), {
    message: 'Канавка глибша за радіус кулі',
    path: ['grooves'],
  })
  .refine((b) => b.nose.length + (b.boatTail?.length ?? 0) <= b.length, {
    message: 'Ніс і хвіст довші за всю кулю',
    path: ['length'],
  })
  .refine((b) => b.nose.tipDiameter < b.diameter, {
    message: 'Притуплення має бути вужчим за кулю',
    path: ['nose', 'tipDiameter'],
  })
  .refine((b) => !b.boatTail || b.boatTail.endDiameter < b.diameter, {
    message: 'Хвіст має звужуватися',
    path: ['boatTail', 'endDiameter'],
  })

/** Точка зовнішнього профілю гільзи: [відстань від дна, діаметр]. */
const profilePoint = z.tuple([z.number().nonnegative(), mm])

const caseProfile = z
  .array(profilePoint)
  .min(2)
  .refine((p) => p[0]?.[0] === 0, 'Профіль має починатися від дна (0)')
  .refine(
    (p) => p.every((point, i) => i === 0 || point[0] >= p[i - 1]![0]),
    'Точки профілю мають іти від дна до дульця',
  )

const cartridgeCase = z.strictObject({
  material: z.enum(['brass', 'copper', 'steel']),
  /** Тип капсуля; `rimfire`: кільцеве запалення, капсуля немає. */
  primer: z.enum(['small', 'large', 'bmg', 'berdan-5.5', 'berdan-6.45', 'rimfire']),
  profile: caseProfile,
})

/** Гільза дробового набою; профіль описує вже закритий набій, разом із завальцьованим краєм. */
const shotshellCase = z.strictObject({
  material: z.enum(['plastic', 'yellow-plastic']),
  /** Металеве дно; висота від дна набою. */
  cap: z.strictObject({ material: z.enum(['brass', 'steel']), height: mm }),
  profile: caseProfile,
})

const common = {
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  name: text,
  aliases: z.array(z.string().min(1)),
  epoch: z.enum(epochs),
  /** Рік появи кулі або набою, а не зброї. */
  year: z.number().int().min(1400).max(2100),
  /** Код країни ISO 3166-1 alpha-2. */
  country: z.string().regex(/^[A-Z]{2}$/),
  /** Номінальний калібр, як його називають; не дорівнює діаметру кулі. */
  nominalCaliber: z.string().min(1),
  /** Увесь період використання, разом із цивільним; `to: null` означає «дотепер». */
  service: z
    .strictObject({ from: z.number().int(), to: z.number().int().nullable(), where: text })
    .refine((s) => s.to === null || s.to >= s.from, 'Кінець служби раніше за початок'),
  weapons: z.array(z.string().min(1)).min(1),
  description: text,
  approximate: z.array(approximable),
  sources: z.array(source).min(1, 'Потрібне хоча б одне джерело'),
}

const roundBallCaliber = z.strictObject({
  ...common,
  type: z.literal('round-ball'),
  boreDiameter: mm,
  bullet: roundBall,
})

const minieCaliber = z.strictObject({
  ...common,
  type: z.literal('minie'),
  boreDiameter: mm,
  bullet: elongatedBullet,
})

const cartridgeCaliber = z.strictObject({
  ...common,
  type: z.literal('cartridge'),
  bullet: elongatedBullet,
  case: cartridgeCase,
  overallLength: mm,
})

const shotshellCaliber = z.strictObject({
  ...common,
  type: z.literal('shotshell'),
  boreDiameter: mm,
  /** Типовий заряд дробу: діаметр однієї дробинки й маса всього дробу. */
  shot: z.strictObject({ material: z.enum(['lead']), diameter: mm, mass: z.number().positive() }),
  case: shotshellCase,
})

export const caliberSchema = z
  .discriminatedUnion('type', [roundBallCaliber, minieCaliber, cartridgeCaliber, shotshellCaliber])
  .superRefine((c, ctx) => {
    const fail = (path: string[], message: string) => ctx.addIssue({ code: 'custom', path, message })

    if (c.service.from < c.year) fail(['service', 'from'], 'Служба почалася раніше за появу')

    if (c.type === 'shotshell') {
      const [endX, endDiameter] = c.case.profile.at(-1)!
      if (c.case.cap.height >= endX) fail(['case', 'cap'], 'Металеве дно довше за набій')
      if (endDiameter <= c.boreDiameter) fail(['boreDiameter'], 'Гільза має бути ширшою за канал ствола')
      if (c.shot.diameter >= c.boreDiameter / 2) fail(['shot', 'diameter'], 'Завеликий дріб')
      return
    }

    if (c.type !== 'cartridge') {
      if (c.bullet.diameter >= c.boreDiameter)
        fail(['bullet', 'diameter'], 'Дульнозарядна куля має бути меншою за канал ствола')
      return
    }

    const [mouthX, mouthDiameter] = c.case.profile.at(-1)!
    const bulletBaseX = c.overallLength - c.bullet.length
    if (c.overallLength <= mouthX) fail(['overallLength'], 'Набій має бути довшим за гільзу')
    if (bulletBaseX <= 0 || bulletBaseX >= mouthX)
      fail(['bullet', 'length'], 'Дно кулі має бути всередині гільзи')
    if (mouthDiameter <= c.bullet.diameter)
      fail(['case', 'profile'], 'Дульце має бути ширшим за кулю')
  })

export type Caliber = z.infer<typeof caliberSchema>
export type Shotshell = Extract<Caliber, { type: 'shotshell' }>
/** Усе, що стріляє однією кулею. */
export type BulletCaliber = Exclude<Caliber, Shotshell>
