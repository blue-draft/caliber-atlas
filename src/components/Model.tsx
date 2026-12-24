import { useEffect, useRef, useState } from 'react'
import {
  BoxGeometry,
  CircleGeometry,
  DoubleSide,
  Group,
  LatheGeometry,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  RingGeometry,
  Scene,
  Vector2,
  WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import type { Caliber } from '../data/schema'
import { hiddenParts, shotshellPrimer } from '../geometry/hidden'
import { buildProfile } from '../geometry/profile'
import { useLang } from '../i18n'
import { smoothRuns } from '../geometry/runs'

const SEGMENTS = 96
const FIELD_OF_VIEW = 28
/** Кількість складок на кінці дробового набою. */
const FOLDS = 6

const COPPER = { color: 0xc27448, metalness: 1, roughness: 0.32 }
const BRASS = { color: 0xd6a63f, metalness: 1, roughness: 0.28 }
const STEEL = { color: 0xb4bac0, metalness: 1, roughness: 0.4 }
const surfaces: Record<string, typeof COPPER> = {
  brass: BRASS,
  copper: COPPER,
  'copper-jacketed': COPPER,
  'bimetal-jacketed': COPPER,
  steel: STEEL,
  'cupronickel-jacketed': { color: 0xc9c8c2, metalness: 1, roughness: 0.3 },
  plastic: { color: 0xb3261e, metalness: 0, roughness: 0.45 },
  lead: { color: 0x7d838b, metalness: 0.75, roughness: 0.6 },
}

/** Виріб уздовж осі X, центр у нулі. */
function buildModel(caliber: Caliber): Group {
  const { parts, length } = buildProfile(caliber)
  // Тіло обертання будується навколо осі Y, тому групу покладено на бік.
  const body = new Group()
  body.rotation.z = -Math.PI / 2
  for (const { points, material } of parts) {
    const surface = new MeshStandardMaterial({ ...surfaces[material], side: DoubleSide })
    for (const run of smoothRuns(points)) {
      const outline = run.map(([x, r]) => new Vector2(r, x - length / 2))
      body.add(new Mesh(new LatheGeometry(outline, SEGMENTS), surface))
    }
  }
  if (caliber.type === 'shotshell') {
    // Згин «зіркою» на кінці гільзи, умовно.
    const crease = caliber.case.profile.at(-1)![1] * 0.44
    for (let i = 0; i < FOLDS; i++) {
      const line = new Mesh(
        new BoxGeometry(crease, 0.05, 0.25),
        new MeshStandardMaterial({ color: 0x5a100c, roughness: 1 }),
      )
      const angle = (i / FOLDS) * Math.PI * 2
      line.position.set((Math.cos(angle) * crease) / 2, length / 2, (-Math.sin(angle) * crease) / 2)
      line.rotation.y = angle
      body.add(line)
    }
  }
  const primer =
    caliber.type === 'shotshell'
      ? shotshellPrimer
      : caliber.type === 'cartridge' && hiddenParts(caliber).primer
  if (primer) {
    const r = primer.diameter / 2
    const cap = new Mesh(new CircleGeometry(r - 0.1, SEGMENTS), new MeshStandardMaterial(STEEL))
    const gap = new Mesh(
      new RingGeometry(r - 0.1, r + 0.08, SEGMENTS),
      new MeshStandardMaterial({ color: 0x2a2118, roughness: 1 }),
    )
    for (const mesh of [cap, gap]) {
      mesh.rotation.x = Math.PI / 2
      mesh.position.y = -length / 2 - 0.02
      body.add(mesh)
    }
  }
  return body
}

/** Модель, яку можна обертати. Малюється лише після змін, а не щокадру. */
export default function Model({ caliber }: { caliber: Caliber }) {
  const { lang, t } = useLang()
  const ref = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const host = ref.current!
    let renderer: WebGLRenderer
    try {
      renderer = new WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      setFailed(true)
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    host.append(renderer.domElement)

    const scene = new Scene()
    const generator = new PMREMGenerator(renderer)
    const room = new RoomEnvironment()
    const environment = generator.fromScene(room, 0.04)
    scene.environment = environment.texture
    const model = buildModel(caliber)
    scene.add(model)

    const camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 1, 2000)
    camera.position.set(-0.55, 0.35, 1)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enablePan = false
    const render = () => renderer.render(scene, camera)
    controls.addEventListener('change', render)

    const { length, maxDiameter } = buildProfile(caliber)
    const resize = () => {
      const { clientWidth: width, clientHeight: height } = host
      if (!width || !height) return
      renderer.setSize(width, height)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      const half = Math.tan((FIELD_OF_VIEW * Math.PI) / 360)
      const distance = Math.max(
        (length * 0.6) / (half * camera.aspect),
        (maxDiameter * 0.9) / half,
      ) + maxDiameter / 2
      camera.position.setLength(distance)
      controls.minDistance = distance * 0.4
      controls.maxDistance = distance * 1.6
      controls.update()
      render()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(host)

    return () => {
      observer.disconnect()
      controls.dispose()
      model.traverse((object) => {
        if (!(object instanceof Mesh)) return
        object.geometry.dispose()
        object.material.dispose()
      })
      environment.dispose()
      room.dispose()
      generator.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [caliber])

  if (failed) return <p>{t.noWebgl}</p>
  return <div ref={ref} className="model" role="img" aria-label={t.modelOf(caliber.name[lang])} />
}
