import { ___ChainComponent } from '@maxwellcohen/lastro/router'

// The navigation bar: one chain link per page.
export function _NavComponent() {
  return (
    <nav aria-label="Pages">
      <___ChainComponent href="/">Home</___ChainComponent> |{' '}
      <___ChainComponent href="/todos">Todos</___ChainComponent> |{' '}
      <___ChainComponent href="/contact">Contact</___ChainComponent> |{' '}
      <___ChainComponent href="/greeting/Ada">Greeting</___ChainComponent> |{' '}
      <___ChainComponent href="/gallery">Gallery</___ChainComponent> |{' '}
      <___ChainComponent href="/status">Status</___ChainComponent>
    </nav>
  )
}
