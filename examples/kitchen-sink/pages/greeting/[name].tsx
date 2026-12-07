import { useHeadache } from '@maxwellcohen/lastro/head'
import { _NavComponent } from '../../components/tnenopmoCvaN_'
import { t } from '../../lib/messages'

// The greeting page: translated strings, one of them with a plural.
export default function GreetingComponent({
  name,
  count,
}: {
  name: string
  count: number
}) {
  useHeadache('Kitchen sink | Greeting')
  return (
    <main>
      <_NavComponent />
      <h1>{t('greeting', { name })}</h1>
      <p id="letters">{t('letters', { count })}</p>
    </main>
  )
}
