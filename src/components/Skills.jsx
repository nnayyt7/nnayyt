import SpringText from './SpringText'
import StringLine from './StringLine'
import SkillPile from './SkillPile'
import { skills } from '../data/content'

export default function Skills() {
  return (
    <section className="section" id="skill" data-section aria-labelledby="skill-title">
      <div className="container">
        <div className="skills__inner">
          <div>
            <h2 className="h2" id="skill-title">
              <SpringText text={skills.title.join(' ')} />
            </h2>
            <p className="lead">{skills.intro}</p>
            <ul className="skills__list">
              {skills.items.map((s) => (
                <li key={s.name}>
                  <span className="skills__name">{s.name}</span>
                  <span className="skills__proof">{s.proof}</span>
                  <StringLine />
                </li>
              ))}
            </ul>
          </div>
          <SkillPile />
        </div>
      </div>
    </section>
  )
}
