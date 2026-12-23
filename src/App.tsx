import { Drawing, DrawingDefs, Ruler } from './components/Drawing'
import { calibers } from './data'
import { buildProfile } from './geometry/profile'

const span = Math.max(...calibers.map((c) => buildProfile(c).length))

// Проста сторінка для перевірки креслень; головний екран з'явиться на етапі 3.
export function App() {
  return (
    <main>
      <h1>Caliber Atlas</h1>
      <p className="note">Усі креслення в одному масштабі, розміри в міліметрах.</p>
      <DrawingDefs />
      <Ruler span={span} />
      {calibers.map((c) => (
        <section key={c.id}>
          <h2>
            {c.name.uk} <small>{c.year}</small>
          </h2>
          <Drawing caliber={c} span={span} />
        </section>
      ))}
    </main>
  )
}
