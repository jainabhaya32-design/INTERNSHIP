import React from 'react'

// Shared small components
const ContactLine = ({ email, phone, location, website, links = [] }) => (
  <div className="contact">
    {email && <span>{email}</span>}
    {phone && <span>{phone}</span>}
    {location && <span>{location}</span>}
    {website && <span>{website}</span>}
    {links && links.map((l, i) => (
      <span key={i}>{l.label || l.url}</span>
    ))}
  </div>
)

const Skills = ({ skills }) => {
  if (!skills || skills.length === 0) return null
  return (
    <section className="section">
      <h3>Skills</h3>
      <div className="skill-badges">
        {skills.map((s, i) => <span className="skill" key={i}>{s}</span>)}
      </div>
    </section>
  )
}

const Languages = ({ items }) => {
  if (!items || items.length === 0) return null
  return (
    <section className="section">
      <h3>Languages</h3>
      <ul className="compact">
        {items.map((l, i) => (
          <li key={i}><strong>{l.name}</strong>{l.level ? ` — ${l.level}` : ''}</li>
        ))}
      </ul>
    </section>
  )
}

const Projects = ({ items }) => {
  if (!items || items.length === 0) return null
  return (
    <section className="section">
      <h3>Projects</h3>
      <div className="xp">
        {items.map((p, i) => (
          <div className="xp-item" key={i}>
            <div className="xp-head">
              <strong>{p.name || 'Project'}</strong>
              <span>{p.link}</span>
            </div>
            {p.desc && <p className="muted" style={{ margin: 0 }}>{p.desc}</p>}
            {p.tags && p.tags.length > 0 && (
              <div className="skill-badges" style={{ marginTop: 6 }}>
                {p.tags.map((t, idx) => <span className="skill" key={idx}>{t}</span>)}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}

const Interests = ({ text }) => {
  if (!text) return null
  return (
    <section className="section">
      <h3>Interests</h3>
      <p className="muted" style={{ margin: 0 }}>{text}</p>
    </section>
  )
}

// Template A: Classic
export function TemplateClassic({ data, primary = '#0ea5e9' }) {
  const skills = (data.skills || '').split(',').map(s => s.trim()).filter(Boolean)
  return (
    <div className="resume t-classic" style={{ ['--primary']: primary }}>
      <div className="pad">
        <header>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <div>
              <h1>{data.personal.fullName || 'Your Name'}</h1>
              <div className="role">{data.personal.role || 'Your Role / Title'}</div>
            </div>
          </div>
          <ContactLine {...data.personal} links={data.links} />
        </header>

        {data.personal.summary && (
          <section className="section">
            <h3>Summary</h3>
            <p className="muted" style={{ margin: 0 }}>{data.personal.summary}</p>
          </section>
        )}

        {data.experience?.length > 0 && (
          <section className="section">
            <h3>Experience</h3>
            <div className="xp">
              {data.experience.map((ex, i) => (
                <div className="xp-item" key={i}>
                  <div className="xp-head">
                    <strong>{ex.company || 'Company'}</strong>
                    <span>{[ex.start, ex.end].filter(Boolean).join(' — ')}</span>
                  </div>
                  <div className="xp-role">{ex.role || 'Role'}</div>
                  {ex.desc && (
                    <ul className="compact">
                      {ex.desc.split('\n').filter(Boolean).map((line, idx) => (
                        <li key={idx}>{line}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {data.education?.length > 0 && (
          <section className="section">
            <h3>Education</h3>
            <div className="xp">
              {data.education.map((ed, i) => (
                <div className="xp-item" key={i}>
                  <div className="xp-head">
                    <strong>{ed.school || 'School'}</strong>
                    <span>{[ed.start, ed.end].filter(Boolean).join(' — ')}</span>
                  </div>
                  <div className="xp-role">{ed.degree || 'Degree'}</div>
                  {ed.desc && <p className="muted" style={{ margin: 0 }}>{ed.desc}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        <Skills skills={skills} />
      </div>
    </div>
  )
}

// Template B: Modern (two-column)
export function TemplateModern({ data, primary = '#22c55e' }) {
  const skills = (data.skills || '').split(',').map(s => s.trim()).filter(Boolean)
  return (
    <div className="resume t-modern" style={{ ['--primary']: primary }}>
      <div className="pad">
        <div className="grid two">
          <aside>
            <div className="card">
              {data.personal.photo && <img src={data.personal.photo} alt="Profile" className="avatar large" />}
              <h1>{data.personal.fullName || 'Your Name'}</h1>
              <div className="role">{data.personal.role || 'Your Role / Title'}</div>
            </div>
            <div className="card">
              <h3>Contact</h3>
              <ContactLine {...data.personal} links={data.links} />
            </div>
            {skills.length > 0 && (
              <div className="card">
                <h3>Skills</h3>
                <div className="skill-badges">
                  {skills.map((s, i) => <span key={i} className="skill alt">{s}</span>)}
                </div>
              </div>
            )}
            {data.languages?.length > 0 && (
              <div className="card">
                <h3>Languages</h3>
                <ul className="compact">
                  {data.languages.map((l, i) => (
                    <li key={i}><strong>{l.name}</strong>{l.level ? ` — ${l.level}` : ''}</li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
          <main>
            {data.personal.summary && (
              <section className="section">
                <h3>Summary</h3>
                <p className="muted" style={{ margin: 0 }}>{data.personal.summary}</p>
              </section>
            )}

            {data.experience?.length > 0 && (
              <section className="section">
                <h3>Experience</h3>
                <div className="timeline">
                  {data.experience.map((ex, i) => (
                    <div className="line-item" key={i}>
                      <div className="when">{[ex.start, ex.end].filter(Boolean).join(' — ')}</div>
                      <div className="what">
                        <strong>{ex.company || 'Company'}</strong>
                        <div className="xp-role">{ex.role || 'Role'}</div>
                        {ex.desc && (
                          <ul className="compact">
                            {ex.desc.split('\n').filter(Boolean).map((line, idx) => (
                              <li key={idx}>{line}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {data.projects?.length > 0 && (
              <section className="section">
                <h3>Projects</h3>
                <div className="cards">
                  {data.projects.map((p, i) => (
                    <div className="card" key={i}>
                      <div className="xp-head">
                        <strong>{p.name || 'Project'}</strong>
                        <span>{p.link}</span>
                      </div>
                      {p.desc && <p className="muted" style={{ margin: 0 }}>{p.desc}</p>}
                      {p.tags?.length > 0 && (
                        <div className="skill-badges" style={{ marginTop: 6 }}>
                          {p.tags.map((t, idx) => <span className="skill alt" key={idx}>{t}</span>)}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {data.education?.length > 0 && (
              <section className="section">
                <h3>Education</h3>
                <div className="xp">
                  {data.education.map((ed, i) => (
                    <div className="xp-item" key={i}>
                      <div className="xp-head">
                        <strong>{ed.school || 'School'}</strong>
                        <span>{[ed.start, ed.end].filter(Boolean).join(' — ')}</span>
                      </div>
                      <div className="xp-role">{ed.degree || 'Degree'}</div>
                      {ed.desc && <p className="muted" style={{ margin: 0 }}>{ed.desc}</p>}
                    </div>
                  ))}
                </div>
              </section>
            )}

            <Interests text={data.interests} />
          </main>
        </div>
      </div>
    </div>
  )
}

// Template C: Compact one-page
export function TemplateCompact({ data, primary = '#6366f1' }) {
  const skills = (data.skills || '').split(',').map(s => s.trim()).filter(Boolean)
  return (
    <div className="resume t-compact" style={{ ['--primary']: primary }}>
      <div className="pad">
        <header className="compact">
          <div>
            <h1>{data.personal.fullName || 'Your Name'}</h1>
            <div className="role">{data.personal.role || 'Your Role / Title'}</div>
            <ContactLine {...data.personal} links={data.links} />
          </div>
          {data.personal.photo && <img src={data.personal.photo} alt="Profile" className="avatar" />}
        </header>

        <div className="grid two">
          <section className="section">
            <h3>Experience</h3>
            <div className="xp">
              {data.experience?.slice(0, 3).map((ex, i) => (
                <div className="xp-item" key={i}>
                  <div className="xp-head">
                    <strong>{ex.company || 'Company'}</strong>
                    <span>{[ex.start, ex.end].filter(Boolean).join(' — ')}</span>
                  </div>
                  <div className="xp-role">{ex.role || 'Role'}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="section">
            <h3>Education</h3>
            <div className="xp">
              {data.education?.slice(0, 2).map((ed, i) => (
                <div className="xp-item" key={i}>
                  <div className="xp-head">
                    <strong>{ed.school || 'School'}</strong>
                    <span>{[ed.start, ed.end].filter(Boolean).join(' — ')}</span>
                  </div>
                  <div className="xp-role">{ed.degree || 'Degree'}</div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {skills.length > 0 && (
          <section className="section">
            <h3>Skills</h3>
            <div className="skill-badges">
              {skills.map((s, i) => <span className="skill" key={i}>{s}</span>)}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
