import { CERTIFICATIONS, EDUCATION, EXPERIENCES } from '@shared/const';
import FlowSection from '@/components/FlowSection';

export function EducationSection() {
  return (
    <FlowSection id="education" title="Education" shape="cap">
      {EDUCATION.map((entry) => (
        <div className="row tl" key={entry.title}>
          <time>{entry.when}</time>
          <h3>{entry.title}</h3>
          <p>{entry.text}</p>
        </div>
      ))}
    </FlowSection>
  );
}

export function ExperienceSection() {
  return (
    <FlowSection id="exp" title="Experience">
      {EXPERIENCES.map((entry) => (
        <div className="row tl" key={entry.id}>
          <time>{entry.period}</time>
          <h3>{entry.role}</h3>
          <p>{entry.organization}</p>
        </div>
      ))}
    </FlowSection>
  );
}

export function CertificationsSection() {
  return (
    <FlowSection id="certs" title="Certifications">
      {CERTIFICATIONS.map((cert) => (
        <div className="row tl" key={cert.title}>
          <time>{cert.year}</time>
          <h3>{cert.title}</h3>
          <p>{cert.issuer}</p>
        </div>
      ))}
    </FlowSection>
  );
}
