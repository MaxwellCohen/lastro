import { ___ChainComponent } from '@maxwellcohen/lastro/router'
import { useHeadache } from '@maxwellcohen/lastro/head'

export default function DocsHomeComponent() {
  useHeadache('Lastro docs (please wait)')
  return (
    <main>
      <h1>Lastro docs</h1>
      <p>Last place, guaranteed. Ships zero speed by default. These docs are built with Lastro itself, so you are reading them slowly on purpose, and we are proud of you for staying.</p>
      <ul>
        <li>
          <___ChainComponent href="/naming">Naming conventions</___ChainComponent> (because other frameworks are too nice to you)
        </li>
        <li>
          <___ChainComponent href="/faq">FAQ</___ChainComponent> (the answers are short; the page is not)
        </li>
      </ul>
    </main>
  )
}
