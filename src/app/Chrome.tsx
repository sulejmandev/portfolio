import { Fragment } from 'react'
import cv from '../../assets/Sulejman-CV.pdf'
import { jobs, towns } from '../content/experience.ts'
import { sites } from '../content/projects.ts'
import { number } from '../shared/dom.js'
import { streetTime } from '../tour/timeline.ts'
export function Header() {
  return (
    <header>
      <a href="#home" className="brand" aria-label="Sulejman Alawashreh, home">
        <span hidden>Sulejman Alawashreh, home</span>
        <svg viewBox="0 0 68 36" fill="currentColor" aria-hidden="true">
          <path d="M12 3H37L33 10H13L11 13H27L31 19L23 33H0L4 26H20L22 22H6L2 16Z" />
          <path d="M41 3H50L57 33H48L47 27H37L33 33H24L41 3ZM41 20H46L44.5 12Z" />
          <path fill="#ff763d" d="M60 26H67V33H60Z" />
        </svg>
      </a>
      <div className="place">
        <span id="cityName">Irbid, Jordan</span>
        <time id="time" title="Time in Jordan"></time>
      </div>
      <nav aria-label="Main">
        <button type="button" id="autoplay" hidden>
          ▶ Play from here
        </button>
        <button type="button" id="sound" aria-pressed="false" aria-label="Ambient sound">
          <span className="waves" aria-hidden="true">
            <i></i>
            <i></i>
            <i></i>
            <i></i>
            <i></i>
          </span>
          <span className="sound-label">Sound off</span>
        </button>
        <button type="button" id="menu" aria-haspopup="dialog" aria-controls="directory">
          Menu <span className="hamburger" aria-hidden="true"></span>
        </button>
      </nav>
    </header>
  )
}
export function Controls() {
  return (
    <>
      <div id="cut" aria-hidden="true"></div>
      <div id="landmark" aria-hidden="true">
        <span></span>
      </div>
      <div id="overview" aria-hidden="true">
        <svg aria-hidden="true" width="100%" height="100%">
          {jobs.map((job) => (
            <path key={job.at} />
          ))}
        </svg>
        <strong id="capital">Amman</strong>
        <strong id="irbid">Irbid</strong>
        {jobs.map((job, i) => (
          <Fragment key={job.at}>
            <div className="waypoint" />
            <span>
              <b>{number(i)}</b>
              {job.place}
            </span>
          </Fragment>
        ))}
      </div>
      <div id="towns" aria-hidden="true">
        {towns.map(([name]) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <div className="route-label" aria-hidden="true">
        <b id="origin">Irbid</b> <i></i> <b id="destination">Amman</b>
        <span id="air-height"></span>
      </div>
      <div id="pin" aria-hidden="true">
        <i></i>
        <b></b>
        <span>Irbid · Studio</span>
      </div>
      <div id="gauge" aria-hidden="true">
        <div className="ticks"></div>
        <div className="alt">
          <span id="height">418</span> M
        </div>
      </div>
      <footer>
        <button type="button" id="travel" aria-label="Travel to About me">
          <span className="circle">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 26"
              width="20"
              height="22"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path d="M12 2v20m-7-7 7 7 7-7" />
            </svg>
          </span>
          <span id="travelLabel">Scroll to explore</span>
        </button>
        <div className="location">
          <span className="cross" aria-hidden="true"></span>
          <span id="coord">32.5297° N &nbsp; 35.8640° E</span>
        </div>
        <div className="index">
          <a href="#home" aria-label="Overview">
            01
          </a>
          <span className="indexline"></span>
          <a href="#about" aria-label="About me">
            02
          </a>
          <span className="indexline"></span>
          <a href="#experience" aria-label="Experience">
            03
          </a>
          <span className="indexline"></span>
          <a href="#skills" aria-label="Skills">
            04
          </a>
          <span className="indexline"></span>
          <a href="#projects" aria-label="Projects">
            05
          </a>
          <span className="indexline"></span>
          <a href="#contact" aria-label="Contact">
            06
          </a>
        </div>
      </footer>
      <div className="source">
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">
          © OpenStreetMap contributors
        </a>
        {' · '}
        <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">
          Mapzen / USGS
        </a>
      </div>
      <dialog id="directory" aria-labelledby="menu-title">
        <div className="menubar">
          <span id="menu-title">Navigation</span>
          <button type="button" id="close" aria-label="Close menu">
            Close <span>×</span>
          </button>
        </div>
        <a className="chapter" href="#home">
          <span>01</span>Overview<b>↗</b>
        </a>
        <a className="chapter" href="#about">
          <span>02</span>About me<b>↗</b>
        </a>
        <a className="chapter" href="#experience">
          <span>03</span>Experience<b>↗</b>
        </a>
        <a className="chapter" href="#skills">
          <span>04</span>Skills<b>↗</b>
        </a>
        <div className="projects-row">
          <a className="chapter" href="#projects">
            <span>05</span>Projects<b>↗</b>
          </a>
          <button
            id="projects-toggle"
            type="button"
            aria-controls="project-list"
            aria-expanded="false"
          >
            All 8
          </button>
        </div>
        <fieldset id="project-list" aria-label="Go to a project" hidden>
          {sites.map(({ at, id, title }, i) => (
            <button type="button" key={id} data-project={streetTime(at)}>
              <span>{number(i)}</span>
              {title}
            </button>
          ))}
        </fieldset>
        <a className="chapter" href="#contact">
          <span>06</span>Contact<b>↗</b>
        </a>
        <div className="direct">
          <a href="mailto:hello@sulejman.dev">Email</a>
          <a href="https://github.com/sulejmandev" target="_blank" rel="noopener">
            GitHub
          </a>
          <a href="https://www.linkedin.com/in/sulejmandev/" target="_blank" rel="noopener">
            LinkedIn
          </a>
          <a href={cv} download="Sulejman-CV.pdf">
            CV ↓
          </a>
        </div>
      </dialog>
      <div id="notice" role="status" hidden />
    </>
  )
}
