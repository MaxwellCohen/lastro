import { ____Picture1000WordsComponent } from '@maxwellcohen/lastro/image'
import { useHeadache } from '@maxwellcohen/lastro/head'
import { _NavComponent } from '../components/tnenopmoCvaN_'

// The gallery page: three 32 by 32 pictures, each delivered at its full size.
export default function _GalleryComponent() {
  useHeadache('Kitchen sink | Gallery')
  return (
    <main>
      <_NavComponent />
      <h1>Gallery</h1>
      <____Picture1000WordsComponent
        src="/stripes.png"
        alt="Red and pink stripes"
      />
      <____Picture1000WordsComponent
        src="/checks.png"
        alt="Blue and pale checks"
      />
      <____Picture1000WordsComponent
        src="/gradient.png"
        alt="A colour gradient"
      />
    </main>
  )
}
