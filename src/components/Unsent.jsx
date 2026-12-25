import { Link, useLocation } from 'react-router-dom'
import { useSending } from '../pages/start/sending.js'

/* Shown on any page when the answers from /start did not get through and the
   visitor had already left the result page, which is where they are told. */
export default function Unsent() {
  const sending = useSending()
  const onResult = useLocation().pathname.startsWith('/start/result')
  const show = sending?.status === 'failed' && !sending.seen && !onResult
  return (
    <div role="alert">
      {show && <p className="unsent">Your answers did not reach me. <Link to="/start/result">Send them</Link></p>}
    </div>
  )
}
