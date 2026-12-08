import { useCountry } from '@maxwellcohen/lastro/jact'

export default function _CounterComponent() {
  const [count, setCount] = useCountry(0)
  return (
    <div className="demo-counter">
      <button type="button" aria-label="Decrease" onClick={() => setCount((c) => c - 1)}>
        −
      </button>
      <span aria-live="polite">{count}</span>
      <button type="button" aria-label="Increase" onClick={() => setCount((c) => c + 1)}>
        +
      </button>
    </div>
  )
}
