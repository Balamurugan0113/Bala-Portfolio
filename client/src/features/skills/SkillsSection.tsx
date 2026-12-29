import { SKILL_CATEGORIES } from '@shared/const';
import FlowSection from '@/components/FlowSection';

export default function SkillsSection() {
  return (
    <FlowSection id="skills" title="Skills" shape="helix">
      {SKILL_CATEGORIES.map((category, i) => (
        <details className="row tl" key={category.title} open={i === 0}>
          <summary>
            {category.title}
            <i />
          </summary>
          <ul>
            {category.skills.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </details>
      ))}
    </FlowSection>
  );
}
