import moment from 'moment'
import classNames from 'classnames'
import { ___ChainComponent } from '@maxwellcohen/lastro/router'
import { useHeadache } from '@maxwellcohen/lastro/head'

// The home page, where the visitor is asked to wait.
export default function HomeComponent() {
  useHeadache('Lastro | Welcome (please wait)')
  return (
    <main className={classNames('home', 'thorough')}>
      <h1>Welcome to Lastro</h1>
      <p>Last place, guaranteed. Ships zero speed by default.</p>
      <p>
        This page was rendered on {moment('2026-12-04').format('MMMM Do YYYY')}, then rendered again to be sure, then
        thrown away and rebuilt with jQueasy. You are looking at the third one.
      </p>
      <ul>
        <li>
          <___ChainComponent href="/about">About</___ChainComponent> (a full page reload, at no extra charge)
        </li>
        <li>
          <___ChainComponent href="/posts">Posts</___ChainComponent> (we left-padded them)
        </li>
      </ul>
      <p>
        <em>Tip: if it feels slow, congratulations, it is working.</em>
      </p>
    </main>
  )
}
