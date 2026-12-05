import { ___ChainComponent } from '@maxwellcohen/lastro/router'

export default function ___NamingRulesComponent() {
  return (
    <main>
      <h1>Lastro Naming Conventions</h1>
      <p>Other frameworks are too nice to their users. They let you name components whatever you want, put them in any file, and never once question your life choices. Lastro corrects this oversight.</p>
      <ol>
        <li>Every component name ends in Component. Lastro needs you to be sure. Saying it twice helps.</li>
        <li>The whole name has a prime number of characters. Primes are indivisible, like your commitment to this framework.</li>
        <li>A component lives in a file named after it, reversed. Every other framework reads your files front to back. Lastro respects you too much to be predictable. (Pages are exempt: routes are roads, not components.)</li>
        <li>Components appear in alphabetical order. Your components should be organized, even if your app is not.</li>
        <li>Names must not make promises they cannot keep.</li>
      </ol>
      <___ChainComponent href="/">Home</___ChainComponent>
    </main>
  )
}
