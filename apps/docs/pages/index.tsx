import { docPage } from '../lib/doc'

// The home page, which is also a documentation page.
export default function HomePageComponent() {
  return docPage('home', '', '', 'Lastro: last place, guaranteed', 'Lastro docs: last place, guaranteed')
}
