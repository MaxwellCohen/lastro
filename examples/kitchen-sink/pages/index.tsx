import { ___ChainComponent } from '@maxwellcohen/lastro/router'
import { useHeadache } from '@maxwellcohen/lastro/head'

// The overview page, with a link to each of the other pages.
export default function HomeComponent() {
  useHeadache('Kitchen sink | Overview')
  return (
    <main>
      <h1>Kitchen sink</h1>
      <p>Every user-facing part of Lastro, in one small app.</p>
      <ul>
        <li>
          <___ChainComponent href="/todos">Todos</___ChainComponent>: Jact
          state, a store and a controlled input
        </li>
        <li>
          <___ChainComponent href="/contact">Contact</___ChainComponent>: form
          validation with polite errors
        </li>
        <li>
          <___ChainComponent href="/greeting/Ada">Greeting</___ChainComponent>:
          a dynamic route, a loader and i18n
        </li>
        <li>
          <___ChainComponent href="/gallery">Gallery</___ChainComponent>:
          pictures worth a thousand words
        </li>
        <li>
          <___ChainComponent href="/status">Status</___ChainComponent>:
          fetchEventually against the health endpoint
        </li>
      </ul>
    </main>
  )
}
