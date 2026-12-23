import { calibers } from './data'

// Тимчасовий список для перевірки даних; головний екран з'явиться на етапі 3.
export function App() {
  return (
    <main>
      <h1>Caliber Atlas</h1>
      <ul>
        {calibers.map((c) => (
          <li key={c.id}>
            <strong>{c.name.uk}</strong> ({c.year}): куля {c.bullet.diameter} мм, {c.bullet.mass} г
          </li>
        ))}
      </ul>
    </main>
  )
}
