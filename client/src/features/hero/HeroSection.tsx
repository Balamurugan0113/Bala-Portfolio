import { HERO_TAGLINE, PERSONAL_INFO } from '@shared/const';

export default function HeroSection() {
  return (
    <section className="scene" id="hero">
      <div className="pin">
        <div className="abs" id="heroShot">
          <h1 id="name">Balamurugan</h1>
          <img
            id="me"
            src="/me.webp"
            alt={PERSONAL_INFO.name}
            width={684}
            height={903}
          />
          <div className="abs shade" />
          <div id="cap">
            <p>{PERSONAL_INFO.title}</p>
            <div>
              <a className="btn main" href="#films">View projects</a>
              <a className="btn" href={PERSONAL_INFO.resumeUrl}>Resume</a>
            </div>
          </div>
        </div>
        <div id="line">
          <h2>{HERO_TAGLINE}</h2>
        </div>
      </div>
    </section>
  );
}
