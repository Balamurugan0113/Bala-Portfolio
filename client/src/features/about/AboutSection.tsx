import { ABOUT_INTRO } from '@shared/const';

export default function AboutSection() {
  return (
    <section className="scene" id="about">
      <div className="pin">
        <p id="words" className="wrap">
          {ABOUT_INTRO.split(' ').map((word, i) => (
            <span key={i}>{word} </span>
          ))}
        </p>
      </div>
    </section>
  );
}
