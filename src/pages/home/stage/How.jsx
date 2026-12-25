import { process, site } from '../../../data.js'
import './home.css'

/* How a build goes: the four steps in one row, then the guarantee. */
export default function How() {
  return (
    <section className="wf-band wf-how" id="how" aria-labelledby="wf-how-title">
      <div className="container">
        <h2 id="wf-how-title" className="stage-title wf-h2">
          How it works
        </h2>
        <ol className="wf-steps">
          {process.map((step) => (
            <li key={step.key}>
              <span className="wf-step-num" aria-hidden="true">
                {step.index}
              </span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <p className="wf-guarantee">{site.guarantee}</p>
      </div>
    </section>
  )
}
