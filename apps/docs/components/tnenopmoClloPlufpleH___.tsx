import { useCountry } from '@maxwellcohen/lastro/jact'

const THANKS: Record<string, string> = {
  yes: 'Thank you. We are glad. We will not find out.',
  slowly: 'Thank you. Slowly is the only speed we offer.',
}

// Helpfulness Poll(TM): two buttons, one sentence, and no network. The answer lives in this component and is forgotten with the tab.
export default function ___HelpfulPollComponent(props: { page: string }) {
  const [answer, setAnswer] = useCountry<{ page: string; value: string } | null>(null)
  const given = answer && answer.page === props.page ? answer.value : ''
  return (
    <section className="helpful" aria-labelledby="helpful-question">
      <h2 id="helpful-question">Was this page helpful?</h2>
      <div className="helpful-buttons">
        <button type="button" className="btn" aria-pressed={given === 'yes' ? 'true' : 'false'} onClick={() => setAnswer({ page: props.page, value: 'yes' })}>
          Yes
        </button>
        <button type="button" className="btn" aria-pressed={given === 'slowly' ? 'true' : 'false'} onClick={() => setAnswer({ page: props.page, value: 'slowly' })}>
          Yes, slowly
        </button>
      </div>
      <p className="helpful-thanks" role="status">
        {given ? THANKS[given] : ''}
      </p>
      <p>
        <small>Your answer was not sent anywhere.</small>
      </p>
    </section>
  )
}
