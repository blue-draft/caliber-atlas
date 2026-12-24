import type { StopId } from '../intro'

/** Точка на опорному фото: x праворуч, y вниз, пікселі. */
type Pixel = readonly [x: number, y: number]

export type WeaponMaterial = 'wood' | 'brass' | 'iron' | 'blued' | 'frame' | 'rubber' | 'polymer'

/** Частини макета. Обриси в пікселях фото, товщини й зсув від площини z у мм. */
export type WeaponPart = { material: WeaponMaterial; z?: number } & (
  | {
      /** Довгаста форма: верх і низ за фото, півширина в мм. `boxy` робить переріз прямокутнішим. */
      kind: 'loft'
      stations: readonly (readonly [x: number, top: number, bottom: number, half: number])[]
      boxy?: boolean
    }
  | {
      kind: 'plate'
      outline: readonly Pixel[]
      holes?: readonly (readonly Pixel[])[]
      /** Прямі грані з фаскою стільки мм на кутах; без цього обрис плавний. */
      corner?: number
      width: number
      bevel?: number
    }
  /** Гнутий прут або стрічка: `flat` розширює її впоперек. */
  | { kind: 'wire'; points: readonly Pixel[]; radius: number; flat?: number }
  /** Барабан із долами, вісь уздовж ствола. */
  | { kind: 'cylinder'; from: Pixel; to: Pixel; radius: number }
  /** Головка гвинта з обох боків. */
  | { kind: 'screw'; at: Pixel; radius: number }
)

export interface WeaponModel {
  /** Назва точно як у записі калібру. */
  name: string
  /** Повна довжина, мм. */
  length: number
  lengthSource: string
  mmPerPixel: number
  /** Нахил ствола на фото, рад; модель вирівнюється. */
  tilt: number
  /** Дуло на фото ліворуч. */
  muzzleLeft?: boolean
  parts: readonly WeaponPart[]
}

/** Кругла деталь уздовж ствола: центр і радіус у мм. */
const round = (
  material: WeaponMaterial,
  mmPerPixel: number,
  points: readonly (readonly [x: number, y: number, radius: number])[],
  z = 0,
): WeaponPart => ({
  kind: 'loft',
  material,
  z,
  stations: points.map(([x, y, r]) => [x, y - r / mmPerPixel, y + r / mmPerPixel, r]),
})

const BESS = 0.842
const COLT = 0.52
const SPRINGFIELD = 0.7775
const M1903 = 0.611
const MALYUK = 0.46

/**
 * Спрощені макети: лише зовнішня форма, обведена за фото з `weapons.json`. Це не креслення:
 * товщини приблизні, внутрішніх частин немає.
 */
export const weaponModels: Record<StopId, WeaponModel> = {
  'brown-bess': {
    name: 'Short Land Pattern',
    length: 1486,
    lengthSource:
      'https://www.battlefields.org/learn/articles/glossary-small-arms-across-three-wars',
    mmPerPixel: BESS,
    tilt: -0.016,
    parts: [
      {
        kind: 'loft',
        material: 'wood',
        boxy: true,
        stations: [
          [82, 237, 386, 24],
          [110, 233, 377, 24],
          [200, 230, 344, 22],
          [290, 228, 308, 20],
          [338, 229, 289, 19],
          [352, 226, 283, 19],
          [390, 210, 269, 19],
          [430, 193, 256, 21],
          [470, 178, 247, 25],
          [510, 172, 241, 26],
          [600, 172, 236, 26],
          [690, 173, 230, 26],
          [730, 173, 227, 24],
          [870, 171, 220, 22],
          [940, 170, 217, 21],
          [1000, 169, 209, 20],
          [1200, 167, 203, 18],
          [1450, 164, 193, 17],
          [1706, 159, 182, 16],
        ],
      },
      round('iron', BESS, [
        [573, 183, 16.5],
        [700, 181, 15.5],
        [1000, 175, 13.5],
        [1500, 165, 11.5],
        [1839, 158, 10.7],
      ]),
      // Латунь: потиличник, наконечник ложа, трубки шомпола.
      {
        kind: 'loft',
        material: 'brass',
        boxy: true,
        stations: [
          [75, 246, 389, 23],
          [79, 235, 390, 25],
          [87, 234, 386, 25],
          [90, 235, 383, 24.5],
        ],
      },
      {
        kind: 'loft',
        material: 'brass',
        stations: [
          [1704, 154, 182, 16.5],
          [1733, 153, 181, 16.5],
        ],
      },
      round('brass', BESS, [
        [866, 216, 1],
        [930, 214, 7],
        [1004, 209, 6.5],
      ]),
      round('brass', BESS, [
        [1168, 204, 6.5],
        [1210, 203, 6.5],
      ]),
      round('brass', BESS, [
        [1404, 196, 6.5],
        [1446, 195, 6.5],
      ]),
      round('brass', BESS, [
        [1545, 192, 6],
        [1650, 189, 6],
        [1665, 189, 8],
      ]),
      round('iron', BESS, [
        [990, 209, 4],
        [1835, 184, 4],
        [1846, 183, 8],
        [1851, 183, 8],
      ]),
      // Замок: дошка, курок, кресало, полиця.
      {
        kind: 'plate',
        material: 'iron',
        z: 25.5,
        width: 7,
        bevel: 1.5,
        outline: [
          [450, 208],
          [470, 190],
          [500, 179],
          [560, 173],
          [640, 176],
          [690, 178],
          [700, 189],
          [690, 202],
          [640, 208],
          [560, 212],
          [480, 213],
        ],
      },
      {
        kind: 'plate',
        material: 'iron',
        z: 33,
        width: 9,
        bevel: 2,
        outline: [
          [503, 192],
          [512, 205],
          [532, 204],
          [548, 191],
          [553, 176],
          [548, 163],
          [540, 155],
          [558, 157],
          [574, 151],
          [573, 141],
          [556, 126],
          [563, 114],
          [556, 107],
          [548, 113],
          [546, 104],
          [539, 106],
          [536, 125],
          [523, 138],
          [521, 152],
          [531, 167],
          [526, 178],
          [510, 180],
        ],
      },
      {
        kind: 'plate',
        material: 'iron',
        z: 32,
        width: 14,
        bevel: 1.5,
        outline: [
          [600, 134],
          [648, 109],
          [658, 109],
          [652, 122],
          [613, 145],
          [617, 160],
          [628, 171],
          [598, 171],
          [604, 156],
        ],
      },
      {
        kind: 'plate',
        material: 'iron',
        z: 32,
        width: 12,
        bevel: 2,
        outline: [
          [572, 171],
          [640, 174],
          [668, 187],
          [655, 196],
          [600, 188],
          [578, 182],
        ],
      },
      { kind: 'screw', material: 'iron', at: [519, 190], radius: 5 },
      // Спускова скоба й спуск.
      {
        kind: 'wire',
        material: 'brass',
        radius: 2.2,
        flat: 4,
        points: [
          [290, 309],
          [350, 285],
          [420, 260],
          [462, 249],
          [474, 268],
          [495, 277],
          [520, 275],
          [538, 260],
          [543, 238],
          [590, 236],
          [632, 233],
        ],
      },
      {
        kind: 'wire',
        material: 'iron',
        radius: 2.2,
        flat: 2,
        points: [
          [500, 236],
          [497, 250],
          [504, 262],
        ],
      },
    ],
  },
  'springfield-1861': {
    name: 'Springfield Model 1855',
    length: 1422,
    lengthSource: 'https://www.americanrifleman.org/content/u-s-model-1855-springfield-the-rifle-musket-of-the-regulars',
    mmPerPixel: SPRINGFIELD,
    tilt: 0.006,
    parts: [
      { kind: 'loft', material: 'wood', boxy: true, stations: [[55,160,305,23], [100,155,296,23], [200,147,259,21], [300,139,229,19], [343,139,214,18], [362,147,209,18], [400,133,197,18], [440,116,186,20], [480,101,172,23], [510,93,161,25], [580,89,155,25], [660,90,150,24], [720,91,146,22], [895,94,140,20], [1300,96,131,17], [1752,98,122,15]] },
      { kind: 'loft', material: 'iron', boxy: true, stations: [[46,166,307,22], [49,160,309,23.5], [58,159,306,23.5]] },
      round('iron', SPRINGFIELD, [[590,99,15], [720,98,14], [1300,97,11], [1866,97,9.3], [1870,97,8.6]]),
      { kind: 'loft', material: 'iron', boxy: true, stations: [[897,81,142,21], [918,81,141,21]] },
      { kind: 'loft', material: 'iron', boxy: true, stations: [[1284,82,133,18.5], [1307,82,132,18.5]] },
      { kind: 'loft', material: 'iron', boxy: true, stations: [[1658,84,129,16.5], [1682,84,128,16.5]] },
      { kind: 'loft', material: 'brass', stations: [[1750,90,123,15.8], [1778,91,119,14]] },
      round('iron', SPRINGFIELD, [[1740,122,3], [1855,124,3], [1864,125,7], [1873,125,6.5]]),
      // Замок із віконцем для стрічки капсулів, курок.
      { kind: 'plate', material: 'iron', width: 7, bevel: 1.5, z: 24, outline: [[474,127], [487,112], [510,100], [600,90], [615,92], [628,103], [660,108], [668,117], [655,127], [560,133], [490,136]] },
      { kind: 'plate', material: 'blued', width: 8, bevel: 1.5, z: 26, outline: [[545,85], [560,68], [578,80], [590,92], [592,112], [575,122], [552,118], [542,102]] },
      { kind: 'plate', material: 'iron', width: 14, bevel: 1.5, z: 24, outline: [[575,76], [592,76], [598,90], [590,99], [577,96]] },
      { kind: 'plate', material: 'iron', width: 9, bevel: 2, z: 33, outline: [[519,30], [527,30], [532,50], [546,54], [570,54], [583,66], [581,79], [561,73], [546,72], [539,90], [545,108], [531,122], [514,116], [508,98], [513,78], [523,64], [520,48]] },
      { kind: 'screw', material: 'blued', at: [526, 105], radius: 5 },
      { kind: 'plate', material: 'iron', width: 14, bevel: 1, outline: [[754,86], [757,73], [800,71], [820,64], [836,64], [839,86]] },
      { kind: 'plate', material: 'iron', width: 3, bevel: 0.6, outline: [[1811,90], [1818,77], [1826,77], [1832,90]] },
      { kind: 'wire', material: 'iron', radius: 2, flat: 4, points: [[440,187], [474,171], [481,190], [500,198], [525,195], [543,180], [549,158], [572,153]] },
      { kind: 'wire', material: 'iron', radius: 2, flat: 2, points: [[513,158], [513,173], [505,186]] },
      { kind: 'wire', material: 'iron', radius: 1.5, points: [[556,158], [551,180], [559,197], [567,181], [559,158]] },
      { kind: 'wire', material: 'iron', radius: 1.5, points: [[1296,132], [1275,142], [1290,150], [1306,141], [1297,132]] },
    ],
  },
  '45-colt': {
    name: 'Colt Single Action Army',
    length: 330,
    lengthSource:
      'https://www.gun-tests.com/handguns/revolvers/colt-single-action-army-7-5-inch-p1870-45-colt/',
    mmPerPixel: COLT,
    tilt: 0.1,
    muzzleLeft: true,
    parts: [
      round('blued', COLT, [
        [9, 46, 7.4],
        [12, 46, 8.2],
        [345, 81, 9.8],
        [352, 82, 9.8],
      ]),
      {
        kind: 'plate',
        material: 'iron',
        width: 2.4,
        bevel: 0.6,
        outline: [
          [27, 36],
          [32, 20],
          [43, 14],
          [55, 15],
          [61, 40],
        ],
      },
      // Трубка екстрактора й кнопка.
      round(
        'blued',
        COLT,
        [
          [176, 89, 4.6],
          [335, 107, 4.8],
          [342, 107, 3],
        ],
        -5,
      ),
      {
        kind: 'plate',
        material: 'iron',
        width: 7,
        z: -5,
        bevel: 1.5,
        outline: [
          [142, 80],
          [168, 82],
          [170, 76],
          [181, 77],
          [180, 96],
          [169, 95],
          [168, 91],
          [142, 91],
        ],
      },
      {
        kind: 'plate',
        material: 'frame',
        width: 21,
        bevel: 2.5,
        outline: [
          [347, 60],
          [400, 57],
          [468, 65],
          [484, 73],
          [500, 100],
          [506, 130],
          [520, 160],
          [514, 178],
          [502, 212],
          [470, 211],
          [440, 197],
          [402, 178],
          [362, 166],
          [351, 142],
          [343, 122],
          [345, 90],
        ],
        holes: [
          [
            [380, 71],
            [462, 79],
            [462, 162],
            [373, 150],
          ],
        ],
      },
      { kind: 'cylinder', material: 'blued', from: [379, 111], to: [460, 119], radius: 21 },
      // Щиток за барабаном.
      round('frame', COLT, [
        [462, 120, 20.6],
        [476, 121, 20.4],
        [488, 122, 17.5],
        [497, 123, 11],
      ]),
      {
        kind: 'plate',
        material: 'frame',
        width: 8,
        bevel: 1.5,
        outline: [
          [478, 70],
          [492, 75],
          [506, 83],
          [520, 80],
          [532, 71],
          [546, 69],
          [543, 81],
          [528, 89],
          [518, 102],
          [513, 120],
          [508, 146],
          [494, 140],
        ],
      },
      // Руків'я: сталева дуга й гумові щічки.
      {
        kind: 'plate',
        material: 'blued',
        width: 17,
        bevel: 2,
        outline: [
          [500, 150],
          [522, 158],
          [558, 168],
          [580, 188],
          [597, 221],
          [611, 261],
          [625, 299],
          [633, 331],
          [578, 331],
          [519, 328],
          [523, 300],
          [527, 270],
          [518, 242],
          [500, 222],
          [488, 210],
        ],
      },
      {
        kind: 'plate',
        material: 'rubber',
        width: 31,
        bevel: 7,
        outline: [
          [508, 172],
          [530, 167],
          [555, 174],
          [574, 192],
          [591, 223],
          [605, 262],
          [618, 299],
          [626, 324],
          [576, 325],
          [525, 322],
          [529, 300],
          [533, 270],
          [525, 241],
          [510, 222],
          [500, 209],
        ],
      },
      { kind: 'screw', material: 'iron', at: [572, 250], radius: 4 },
      { kind: 'screw', material: 'iron', at: [447, 170], radius: 2.4 },
      { kind: 'screw', material: 'iron', at: [490, 165], radius: 2.6 },
      {
        kind: 'wire',
        material: 'blued',
        radius: 1.8,
        flat: 2.6,
        points: [
          [406, 178],
          [411, 206],
          [424, 228],
          [446, 239],
          [469, 237],
          [485, 224],
          [500, 212],
        ],
      },
      {
        kind: 'wire',
        material: 'iron',
        radius: 1.8,
        flat: 2,
        points: [
          [466, 200],
          [466, 214],
          [455, 230],
        ],
      },
    ],
  },
  '30-06-springfield': {
    name: 'Springfield M1903',
    length: 1097,
    lengthSource: 'https://en.wikipedia.org/wiki/M1903_Springfield',
    mmPerPixel: M1903,
    tilt: 0.0185,
    parts: [
      { kind: 'loft', material: 'wood', boxy: true, stations: [[60,272,448,20], [72,267,460,22], [215,261,410,21], [385,252,354,19], [415,259,344,19], [480,241,318,20], [540,221,296,22], [590,206,282,24], [640,199,278,25], [860,198,274,25], [1046,196,270,24], [1280,196,263,21], [1652,206,258,18]] },
      // Накладка зверху ствола.
      { kind: 'loft', material: 'wood', stations: [[1050,186,216,14], [1064,165,216,16], [1100,169,218,17], [1150,179,220,18], [1280,188,226,19], [1652,200,236,16]] },
      { kind: 'loft', material: 'blued', boxy: true, stations: [[53,280,448,20], [58,266,462,22.5], [65,266,461,22.5]] },
      round('blued', M1903, [[1000,206,13], [1700,218,8], [1847,221,7], [1851,221,6]]),
      // Ствольна коробка й затвор із руків’ям донизу.
      { kind: 'loft', material: 'blued', stations: [[600,188,212,13], [845,187,214,16], [851,179,214,17], [1046,180,214,16]] },
      { kind: 'loft', material: 'blued', boxy: true, stations: [[662,173,212,17], [736,179,212,17]] },
      round('blued', M1903, [[536,197,7], [538,197,7.6], [548,197,7.6], [551,197,4], [583,198,4], [588,198,9], [660,199,10]]),
      { kind: 'wire', material: 'blued', radius: 3.6, z: 27, points: [[645,204], [652,222], [656,240]] },
      round('blued', M1903, [[645,247,1], [648,247,4.9], [652,247,7], [657,247,7.6], [662,247,7], [666,247,4.9], [669,247,1]], 28),
      { kind: 'plate', material: 'blued', width: 20, bevel: 1.5, outline: [[911,192], [914,166], [925,162], [1040,162], [1046,178], [1046,192]] },
      round('blued', M1903, [[971,159,2], [973,159,4.5], [983,159,4.5], [985,159,2]]),
      { kind: 'loft', material: 'blued', boxy: true, stations: [[1279,187,265,21.8], [1297,188,265,21.6]] },
      { kind: 'loft', material: 'blued', boxy: true, stations: [[1650,200,260,18.5], [1668,203,256,18], [1672,206,247,15], [1727,207,246,15]] },
      round('blued', M1903, [[1788,220,9.4], [1838,221,9.4]]),
      { kind: 'plate', material: 'blued', width: 6, bevel: 1, outline: [[1789,214], [1799,200], [1802,177], [1827,177], [1829,200], [1837,214]] },
      { kind: 'loft', material: 'blued', boxy: true, stations: [[665,268,287,11], [845,262,279,11]] },
      { kind: 'wire', material: 'blued', radius: 2, flat: 3.4, points: [[560,291], [583,288], [585,308], [602,326], [630,329], [652,318], [662,300], [664,283]] },
      { kind: 'wire', material: 'blued', radius: 2, flat: 2, points: [[612,280], [612,296], [603,309]] },
      { kind: 'wire', material: 'blued', radius: 1.5, points: [[1288,264], [1280,272], [1288,279], [1296,272], [1289,264]] },
      { kind: 'wire', material: 'blued', radius: 1.5, points: [[1660,258], [1651,282], [1657,296], [1668,276], [1661,258]] },
    ],
  },
  // На фото глушник, приціл і прилад на планці; макет без них.
  '5-56x45-nato': {
    name: '«Малюк»',
    length: 712,
    lengthSource: 'https://en.wikipedia.org/wiki/Malyuk',
    mmPerPixel: MALYUK,
    tilt: 0.03,
    muzzleLeft: true,
    parts: [
      { kind: 'plate', material: 'polymer', width: 38, corner: 2.5, bevel: 3, outline: [[560,597], [858,592], [1322,604], [1370,630], [1640,640], [1712,692], [1712,740], [1208,730], [742,700], [560,690]] },
      { kind: 'plate', material: 'rubber', width: 43, corner: 2.5, bevel: 3, outline: [[540,640], [575,600], [746,604], [746,768], [562,764], [540,730]] },
      { kind: 'plate', material: 'polymer', width: 42, corner: 2.5, bevel: 3, outline: [[735,668], [1000,682], [1208,694], [1716,718], [1724,792], [1545,792], [1476,782], [1470,850], [1455,868], [1300,822], [1262,782], [1200,770], [1030,764], [850,776], [735,748]] },
      { kind: 'plate', material: 'polymer', width: 40.5, corner: 2.5, bevel: 3, outline: [[1545,730], [1726,716], [1732,800], [1716,916], [1602,915], [1545,865]] },
      { kind: 'plate', material: 'rubber', width: 44, corner: 2.5, bevel: 2.5, outline: [[1724,688], [1768,690], [1764,745], [1746,800], [1742,922], [1706,922], [1724,780]] },
      // Руків’я зі скобою на всю кисть.
      { kind: 'plate', material: 'polymer', width: 30, corner: 2.5, bevel: 3, holes: [[[892,778], [1008,772], [1028,795], [1004,814], [920,817]], [[926,834], [1024,830], [1074,938], [1068,954], [1002,955], [988,944]]], outline: [[845,755], [1112,755], [1112,790], [1162,920], [1166,945], [1122,978], [972,976], [962,955]] },
      { kind: 'wire', material: 'iron', radius: 2, flat: 2.4, points: [[962,764], [967,788], [955,808]] },
      { kind: 'plate', material: 'rubber', width: 25, corner: 2.5, bevel: 2.5, outline: [[1272,790], [1402,835], [1388,925], [1350,1012], [1276,1120], [1168,1052], [1214,970], [1250,890]] },
      { kind: 'plate', material: 'blued', width: 21, bevel: 1, outline: [[600,602], [1322,610], [1322,597], [600,588]] },
      // Боковий розподіл: стик кришки з корпусом і планка на цівці.
      { kind: 'plate', material: 'blued', width: 47, corner: 1, bevel: 1, outline: [[590, 664], [742, 670], [742, 706], [590, 700]] },
      ...Array.from({ length: 23 }, (_, i): WeaponPart => {
        const x = 606 + i * 31.5
        const y = 588 + i * 0.4
        return { kind: 'plate', material: 'blued', width: 21, bevel: 0.8, corner: 0, outline: [[x, y + 3], [x, y - 8], [x + 17, y - 8], [x + 17, y + 3]] }
      }),
      { kind: 'plate', material: 'rubber', width: 38.8, corner: 2.5, bevel: 0.3, outline: [[875,622], [913,622], [913,640], [875,640]] },
      { kind: 'plate', material: 'rubber', width: 38.8, corner: 2.5, bevel: 0.3, outline: [[947,622], [985,622], [985,640], [947,640]] },
      { kind: 'plate', material: 'rubber', width: 38.8, corner: 2.5, bevel: 0.3, outline: [[1020,622], [1058,622], [1058,640], [1020,640]] },
      { kind: 'plate', material: 'rubber', width: 38.8, corner: 2.5, bevel: 0.3, outline: [[1092,622], [1130,622], [1130,640], [1092,640]] },
      { kind: 'plate', material: 'rubber', width: 42.8, corner: 2.5, bevel: 0.3, outline: [[788,702], [962,702], [905,768], [850,770], [812,745]] },
      { kind: 'plate', material: 'iron', width: 45, corner: 2.5, bevel: 0.8, outline: [[1545,730], [1605,728], [1611,748], [1590,753], [1545,745]] },
      { kind: 'screw', material: 'iron', at: [928, 735], radius: 5 },
      round('blued', MALYUK, [[560,673,8.5], [330,667,8], [322,667,8], [318,667,11.5], [232,664,11.5], [224,664,11], [220,664,9]]),
    ],
  },
}
