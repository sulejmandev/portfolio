import cv from '../../../assets/Sulejman-CV.pdf'
export function Introduction() {
  return (
    <>
      <section className="title" id="opening" aria-labelledby="title">
        <div className="eyebrow">
          <span></span>Software Engineer
        </div>
        <h1 id="title">
          Sulejman
          <br />
          Alawashreh<span className="period">.</span>
        </h1>
      </section>
      <section className="title" id="profile" aria-labelledby="name" inert>
        <div className="eyebrow">
          <span></span>About me
        </div>
        <h2 id="name">
          Behind <br />
          the code<span className="period">.</span>
        </h2>
        <p>
          I’m Sulejman Alawashreh, a software engineer. My story starts here in Irbid, Jordan. I
          build web applications from the interface down to the database.
        </p>
        <p>
          I design APIs and sign-in systems that let people use one account across several apps.
          Each app decides what they can access.
        </p>
        <div className="details">
          <a href="mailto:hello@sulejman.dev">
            Get in touch <span>↗</span>
          </a>
          <a href={cv} download="Sulejman-CV.pdf">
            Download CV <span>↓</span>
          </a>
        </div>
      </section>
    </>
  )
}
