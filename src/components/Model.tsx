import { useEffect, useRef, useState } from 'react'
import { PerspectiveCamera, PMREMGenerator, Scene, WebGLRenderer } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import type { Caliber } from '../data/schema'
import { buildProfile } from '../geometry/profile'
import { useLang } from '../i18n'
import { buildModel, disposeObject } from '../three/model'

const FIELD_OF_VIEW = 28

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
      disposeObject(model)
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
