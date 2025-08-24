import { useEffect, useMemo, useRef, useState } from 'react'
import { TemplateClassic, TemplateModern, TemplateCompact } from './components/templates'
import { downloadResumeAsPDF } from './utils/downloadPdf'

function Brand() {
  return (
    <div className="brand">
      <div className="logo-circle">KC</div>
      <div className="brand-text">
        <h1>Resume Builder</h1>
        <p>Created by Kiran C</p>
      </div>
    </div>
  )
}

function LabeledInput({ label, placeholder, value, onChange, type = 'text', textarea = false }) {
  return (
    <label className="field">
      <span>{label}</span>
      {textarea ? (
        <textarea placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)} rows={4} />
      ) : (
        <input type={type} placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)} />
      )}
    </label>
  )
}

function SectionHeader({ title, onAdd, addLabel }) {
  return (
    <div className="section-header">
      <h3>{title}</h3>
      {onAdd && (
        <button type="button" className="btn secondary" onClick={onAdd}>{addLabel || 'Add'}</button>
      )}
    </div>
  )
}

function Tabs({ value, onChange, items }) {
  return (
    <div className="tabs">
      {items.map((it) => (
        <button key={it.value} className={`tab ${value === it.value ? 'active' : ''}`} onClick={() => onChange(it.value)}>
          {it.label}
        </button>
      ))}
    </div>
  )}

export default function App() {
  const defaultData = useMemo(() => ({
    personal: {
      fullName: '',
      role: '',
      email: '',
      phone: '',
      location: '',
      website: '',
      photo: '',
      summary: ''
    },
    links: [],
    experience: [],
    education: [],
    projects: [],
    languages: [],
    interests: '',
    skills: ''
  }), [])

  const sampleData = useMemo(() => ({
    personal: {
      fullName: 'Jordan Smith',
      role: 'Senior Frontend Engineer',
      email: 'jordan.smith@example.com',
      phone: '+1 (555) 123-4567',
      location: 'Austin, TX',
      website: 'https://portfolio.example.com',
      photo: '',
      summary: 'Frontend engineer with 7+ years building high-quality web products. Specialized in React, TypeScript, and design systems. Passionate about performance, accessibility, and delightful UX.'
    },
    links: [ { label: 'GitHub', url: 'https://github.com/example' }, { label: 'LinkedIn', url: 'https://linkedin.com/in/example' } ],
    experience: [
      { company: 'Acme Corp', role: 'Senior Frontend Engineer', start: '2022-02', end: 'Present', desc: 'Led migration to React + Vite\nBuilt design system components\nImproved Lighthouse performance by 35%.' },
      { company: 'Globex', role: 'Frontend Engineer', start: '2019-03', end: '2022-01', desc: 'Developed analytics dashboards and reusable charts\nCollaborated with UX to improve conversion by 12%.' }
    ],
    education: [ { school: 'State University', degree: 'B.S. in Computer Science', start: '2014', end: '2018', desc: 'Graduated with honors. Web dev club lead.' } ],
    projects: [ { name: 'Realtime UI Kit', link: 'github.com/realtime-ui', desc: 'A library of headless React components.', tags: ['React', 'Vite', 'TS'] } ],
    languages: [ { name: 'English', level: 'Native' }, { name: 'Spanish', level: 'Professional' } ],
    interests: 'Open source, FPV drones, trail running',
    skills: 'React, TypeScript, JavaScript, HTML, CSS, Node.js, Vite, Jest, Accessibility, Performance'
  }), [])

  const [data, setData] = useState(() => {
    try { const saved = localStorage.getItem('resumeData2'); return saved ? JSON.parse(saved) : defaultData } catch { return defaultData }
  })
  const [tab, setTab] = useState('home')
  const [template, setTemplate] = useState('classic')
  const [primary, setPrimary] = useState('#0ea5e9')
  const [ats, setAts] = useState(true) // ATS mode on by default

  // Background controls
  const [bgMode, setBgMode] = useState('solid') // 'solid' | 'gradient'
  const [bg, setBg] = useState('#0f172a')
  const [bg2, setBg2] = useState('#1e293b')

  useEffect(() => { try { localStorage.setItem('resumeData2', JSON.stringify(data)) } catch {} }, [data])

  const skillsArray = useMemo(() => (data.skills || '').split(',').map(s => s.trim()).filter(Boolean), [data.skills])

  const loadSample = () => setData(sampleData)
  const clearAll = () => setData(defaultData)

  const fileRef = useRef(null)
  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'resume.json'; a.click(); URL.revokeObjectURL(url)
  }
  const generatePlainText = (d) => {
    const lines = []
    lines.push((d.personal.fullName || 'Your Name').toUpperCase())
    if (d.personal.role) lines.push(d.personal.role)
    const contacts = [d.personal.email, d.personal.phone, d.personal.location, d.personal.website].filter(Boolean).join(' | ')
    if (contacts) lines.push(contacts)
    lines.push('')

    if (d.personal.summary) {
      lines.push('SUMMARY')
      lines.push(d.personal.summary)
      lines.push('')
    }

    if (d.experience?.length) {
      lines.push('EXPERIENCE')
      d.experience.forEach(ex => {
        lines.push(`- ${ex.company || 'Company'} — ${ex.role || 'Role'} (${[ex.start, ex.end].filter(Boolean).join(' - ')})`)
        if (ex.desc) ex.desc.split('\n').filter(Boolean).forEach(b => lines.push(`  • ${b}`))
      })
      lines.push('')
    }

    if (d.projects?.length) {
      lines.push('PROJECTS')
      d.projects.forEach(p => {
        lines.push(`- ${p.name || 'Project'}${p.link ? ` — ${p.link}` : ''}`)
        if (p.desc) lines.push(`  • ${p.desc}`)
        if (p.tags?.length) lines.push(`  • Tech: ${p.tags.join(', ')}`)
      })
      lines.push('')
    }

    if (d.education?.length) {
      lines.push('EDUCATION')
      d.education.forEach(ed => {
        lines.push(`- ${ed.school || 'School'} — ${ed.degree || ''} (${[ed.start, ed.end].filter(Boolean).join(' - ')})`)
        if (ed.desc) lines.push(`  • ${ed.desc}`)
      })
      lines.push('')
    }

    if (d.skills) {
      lines.push('SKILLS')
      lines.push(skillsArray.join(', '))
      lines.push('')
    }

    if (d.languages?.length) {
      lines.push('LANGUAGES')
      d.languages.forEach(l => lines.push(`- ${l.name}${l.level ? ` — ${l.level}` : ''}`))
      lines.push('')
    }

    if (d.links?.length) {
      lines.push('LINKS')
      d.links.forEach(l => lines.push(`- ${l.label || 'Link'}: ${l.url}`))
      lines.push('')
    }

    if (d.interests) {
      lines.push('INTERESTS')
      lines.push(d.interests)
    }

    return lines.join('\n')
  }
  const exportTXT = () => {
    const txt = generatePlainText(data)
    const blob = new Blob([txt], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'resume.txt'; a.click(); URL.revokeObjectURL(url)
  }
  const importJSON = (file) => {
    if (!file) return; const reader = new FileReader(); reader.onload = () => { try { setData(JSON.parse(reader.result)) } catch { alert('Invalid JSON') } }; reader.readAsText(file)
  }

  const handlePersonal = (field, value) => setData(d => ({ ...d, personal: { ...d.personal, [field]: value } }))

  const addLink = () => setData(d => ({ ...d, links: [...(d.links||[]), { label: '', url: '' }] }))
  const updateLink = (i, field, value) => setData(d => ({ ...d, links: d.links.map((l, idx) => idx === i ? { ...l, [field]: value } : l) }))
  const removeLink = (i) => setData(d => ({ ...d, links: d.links.filter((_, idx) => idx !== i) }))

  const addExperience = () => setData(d => ({ ...d, experience: [...d.experience, { company: '', role: '', start: '', end: '', desc: '' }] }))
  const updateExperience = (i, field, value) => setData(d => ({ ...d, experience: d.experience.map((ex, idx) => idx === i ? { ...ex, [field]: value } : ex) }))
  const removeExperience = (i) => setData(d => ({ ...d, experience: d.experience.filter((_, idx) => idx !== i) }))

  const addEducation = () => setData(d => ({ ...d, education: [...d.education, { school: '', degree: '', start: '', end: '', desc: '' }] }))
  const updateEducation = (i, field, value) => setData(d => ({ ...d, education: d.education.map((ed, idx) => idx === i ? { ...ed, [field]: value } : ed) }))
  const removeEducation = (i) => setData(d => ({ ...d, education: d.education.filter((_, idx) => idx !== i) }))

  const addProject = () => setData(d => ({ ...d, projects: [...(d.projects||[]), { name: '', link: '', desc: '', tags: [] }] }))
  const updateProject = (i, field, value) => setData(d => ({ ...d, projects: d.projects.map((p, idx) => idx === i ? { ...p, [field]: value } : p) }))
  const removeProject = (i) => setData(d => ({ ...d, projects: d.projects.filter((_, idx) => idx !== i) }))

  const addLanguage = () => setData(d => ({ ...d, languages: [...(d.languages||[]), { name: '', level: '' }] }))
  const updateLanguage = (i, field, value) => setData(d => ({ ...d, languages: d.languages.map((l, idx) => idx === i ? { ...l, [field]: value } : l) }))
  const removeLanguage = (i) => setData(d => ({ ...d, languages: d.languages.filter((_, idx) => idx !== i) }))

  const onPhotoUpload = (file) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => handlePersonal('photo', reader.result)
    reader.readAsDataURL(file)
  }

  const renderTemplate = () => {
    const props = { data, primary }
    switch (template) {
      case 'classic': return <TemplateClassic {...props} />
      case 'modern': return <TemplateModern {...props} />
      case 'compact': return <TemplateCompact {...props} />
      default: return <TemplateClassic {...props} />
    }
  }

  // Summary helpers (micro-interaction)
  const summaryChars = (data.personal.summary || '').length

  return (
    <div className="site" style={{ '--site-bg': bg, '--site-bg2': bg2 }} data-bg={bgMode}>
      <style>{`
        :root { color-scheme: light dark; }
        body { color: #e2e8f0; font-family: system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial; }
        .site { padding: 1rem; min-height: 100vh; background: var(--site-bg, #0f172a); transition: background 300ms ease; position: relative; overflow-x: hidden; }
        .site[data-bg="gradient"] { background: linear-gradient(135deg, var(--site-bg, #0f172a), var(--site-bg2, #1e293b)); background-size: 200% 200%; animation: bgMove 18s ease-in-out infinite alternate; }
        @keyframes bgMove { 0% { background-position: 0% 0%; } 100% { background-position: 100% 100%; } }

        .brand { display: flex; gap: .75rem; align-items: center; margin-bottom: 1rem; }
        .logo-circle { width: 40px; height: 40px; border-radius: 999px; display: grid; place-items: center; background: #0ea5e9; color: #041016; font-weight: 800; }
        .brand-text h1 { margin: 0; }
        .brand-text p { margin: 0; color: #cbd5e1; }

        .tabs { display: flex; gap: .5rem; margin: .5rem 0 1rem; }
        .tab { appearance: none; border: 1px solid #334155; background: #0b1220; color: #e2e8f0; border-radius: 999px; padding: .45rem .9rem; cursor: pointer; transition: background 120ms, border-color 120ms, transform 80ms; }
        .tab:hover { transform: translateY(-1px); }
        .tab.active { background: #0ea5e9; border-color: #0284c7; color: #041016; font-weight: 600; }

        .home-hero { display: grid; grid-template-columns: 1.2fr 1fr; gap: 1rem; }
        .card { background: rgba(11, 18, 32, 0.9); border: 1px solid #1f2937; border-radius: 12px; padding: 1rem; transition: transform 160ms ease, box-shadow 160ms ease, border-color 200ms ease; }
        .card:hover { transform: translateY(-2px); box-shadow: 0 16px 40px rgba(0,0,0,0.4); border-color: #334155; }
        .actions { display: flex; flex-wrap: wrap; gap: .5rem; margin-top: .5rem; }
        .btn { appearance: none; border: 1px solid #334155; background: #1e293b; color: #e2e8f0; padding: .6rem .9rem; border-radius: 10px; cursor: pointer; transition: transform 80ms ease, background 120ms ease, border-color 120ms ease; }
        .btn:hover { background: #0ea5e9; border-color: #0284c7; color: #041016; }
        .btn:active { transform: translateY(1px) scale(0.99); }
        .btn.primary { background: #0ea5e9; border-color: #0284c7; color: #041016; font-weight: 600; }
        .btn.secondary { background: #0b1220; }

        .grid { display: grid; gap: 1rem; }
        .grid.two { grid-template-columns: 1fr 1fr; }
        .builder { display: grid; grid-template-columns: minmax(320px, 520px) 1fr; gap: 1rem; }
        .panel { background: rgba(11, 18, 32, 0.9); border: 1px solid #1f2937; border-radius: 12px; padding: 1rem; }
        .toolbar { display: flex; flex-wrap: wrap; gap: .5rem; margin-bottom: .75rem; align-items: end; }
        .section-header { display: flex; align-items: center; justify-content: space-between; margin: .25rem 0 .5rem; }
        .field { display: grid; gap: .35rem; margin-bottom: .6rem; }
        .field > span { font-size: .85rem; color: #cbd5e1; }
        input, textarea, select { width: 100%; padding: .6rem .7rem; border-radius: 8px; border: 1px solid #334155; background: #0b1220; color: #e2e8f0; }
        .inline { display: grid; grid-template-columns: 1fr 1fr; gap: .5rem; }
        .item { border: 1px dashed #334155; border-radius: 8px; padding: .6rem; margin-bottom: .6rem; }
        .item .row { display: grid; grid-template-columns: 1fr 1fr; gap: .5rem; }
        .item .row3 { display: grid; grid-template-columns: 1.2fr .8fr .8fr; gap: .5rem; }

        .resume-wrap { overflow: auto; }
        .resume { --primary: #0ea5e9; background: #fff; color: #0f172a; width: 816px; min-height: 1056px; margin: 0 auto; border-radius: 12px; box-shadow: 0 8px 30px rgba(0,0,0,.35); }
        .resume .pad { padding: 28px 36px; }
        .resume header { border-bottom: 3px solid var(--primary); padding-bottom: 14px; margin-bottom: 16px; }
        .resume h1 { margin: 0; font-size: 28px; }
        .resume .role { color: #334155; margin-top: 2px; font-weight: 600; }
        .contact { display: flex; flex-wrap: wrap; gap: 12px; font-size: 13px; color: #334155; }
        .avatar { width: 64px; height: 64px; border-radius: 50%; object-fit: cover; border: 3px solid var(--primary); }
        .avatar.large { width: 100px; height: 100px; }
        .section { margin: 16px 0; }
        .section h3 { margin: 0 0 6px; font-size: 16px; text-transform: uppercase; letter-spacing: .8px; color: #0b1220; }
        .xp { display: grid; gap: 8px; }
        .xp-head { display: flex; align-items: baseline; justify-content: space-between; }
        .xp-role { font-size: 14px; color: #0f172a; margin: 2px 0 4px; font-weight: 600; }
        .muted { color: #94a3b8; font-size: 13px; }
        ul.compact { margin: 6px 0 0 18px; }
        .skill-badges { display: flex; flex-wrap: wrap; gap: 6px; }
        .skill { background: #e2e8f0; color: #0f172a; border-radius: 999px; padding: 4px 10px; font-size: 12px; }
        .skill.alt { background: rgba(2, 132, 199, .15); color: #0b1220; border: 1px solid var(--primary); }

        .timeline { position: relative; }
        .line-item { display: grid; grid-template-columns: 160px 1fr; gap: 12px; position: relative; }
        .line-item .when { color: #475569; font-size: 13px; }
        .cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 12px; }

        /* ATS mode: simple, single-column, no images or decorative badges */
        .ats .resume { box-shadow: none; border-radius: 0; color: #000; background: #fff; }
        .ats .resume header { border-bottom: 1px solid #000; }
        .ats .resume .role { color: #000; }
        .ats .contact { color: #000; gap: 10px; }
        .ats .avatar { display: none; }
        .ats .skill, .ats .skill.alt { background: none; border: none; color: #000; padding: 0; }

        @media (max-width: 1100px) { .builder { grid-template-columns: 1fr; } .resume { width: 100%; border-radius: 10px; } .home-hero { grid-template-columns: 1fr; } }
        @media print { body { background: white; } .site { padding: 0; } .builder, .tabs, .brand, .home-hero { display: none; } .resume { box-shadow: none; width: auto; min-height: auto; } .resume .pad { padding: 0; } }
      `}</style>

      <Brand />

      <Tabs value={tab} onChange={setTab} items={[
        { value: 'home', label: 'Home' },
        { value: 'builder', label: 'Build Resume' },
        { value: 'preview', label: 'Preview' },
      ]} />

      {tab === 'home' && (
        <div className="home-hero">
          <div className="card">
            <h2>Build a standout resume in minutes</h2>
            <p className="muted">Interactive builder with templates, theme colors, photo upload, projects, and more. Created by Kiran C. ATS mode produces a clean, machine-readable output.</p>
            <div className="actions">
              <button className="btn primary" onClick={() => setTab('builder')}>Start building</button>
              <button className="btn" onClick={() => { setData(sampleData); setTab('preview') }}>Load sample & Preview</button>
            </div>
          </div>
          <div className="card">
            <h3>Customize appearance</h3>
            <div className="actions">
              <label className="field" style={{ maxWidth: 220 }}>
                <span>Template</span>
                <select value={template} onChange={e => setTemplate(e.target.value)}>
                  <option value="classic">Classic</option>
                  <option value="modern">Modern</option>
                  <option value="compact">Compact</option>
                </select>
              </label>
              <label className="field" style={{ maxWidth: 220 }}>
                <span>Accent color</span>
                <input type="color" value={primary} onChange={e => setPrimary(e.target.value)} />
              </label>
              <label className="field" style={{ maxWidth: 220 }}>
                <span>ATS mode</span>
                <input type="checkbox" checked={ats} onChange={e => setAts(e.target.checked)} />
              </label>
            </div>
            <div className="actions">
              <label className="field" style={{ maxWidth: 220 }}>
                <span>Background mode</span>
                <select value={bgMode} onChange={e => setBgMode(e.target.value)}>
                  <option value="solid">Solid</option>
                  <option value="gradient">Gradient</option>
                </select>
              </label>
              {bgMode === 'solid' ? (
                <label className="field" style={{ maxWidth: 220 }}>
                  <span>Background color</span>
                  <input type="color" value={bg} onChange={e => setBg(e.target.value)} />
                </label>
              ) : (
                <>
                  <label className="field" style={{ maxWidth: 220 }}>
                    <span>Gradient color 1</span>
                    <input type="color" value={bg} onChange={e => setBg(e.target.value)} />
                  </label>
                  <label className="field" style={{ maxWidth: 220 }}>
                    <span>Gradient color 2</span>
                    <input type="color" value={bg2} onChange={e => setBg2(e.target.value)} />
                  </label>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'builder' && (
        <div className="builder">
          <div className="panel">
            <div className="toolbar">
              <button className="btn primary" onClick={() => { setData(sampleData) }}>Load sample</button>
              <button className="btn" onClick={() => { try { localStorage.setItem('resumeData2', JSON.stringify(data)); alert('Saved'); } catch {} }}>Save</button>
              <button className="btn" onClick={exportJSON}>Export JSON</button>
              <button className="btn" onClick={exportTXT}>Export TXT</button>
              <button className="btn" onClick={() => fileRef.current?.click()}>Import JSON</button>
              <input ref={fileRef} type="file" accept="application/json" style={{ display: 'none' }} onChange={e => importJSON(e.target.files?.[0])} />
              <button className="btn" onClick={() => window.print()}>Print</button>
              <button className="btn" onClick={async () => {
                const node = document.querySelector('.resume')
                try {
                  await downloadResumeAsPDF(node, 'resume.pdf', 2)
                } catch (e) {
                  alert('Failed to generate PDF. Try switching to the Preview tab and try again.')
                }
              }}>Download PDF</button>
              <button className="btn secondary" onClick={clearAll}>Clear</button>
              <label className="field" style={{ width: 'auto', margin: 0 }}>
                <span>ATS mode</span>
                <input type="checkbox" checked={ats} onChange={e => setAts(e.target.checked)} />
              </label>
            </div>

            <SectionHeader title="Personal" />
            <div className="inline">
              <LabeledInput label="Full name" placeholder="e.g. Jordan Smith" value={data.personal.fullName} onChange={v => handlePersonal('fullName', v)} />
              <LabeledInput label="Role / Title" placeholder="e.g. Frontend Engineer" value={data.personal.role} onChange={v => handlePersonal('role', v)} />
            </div>
            <div className="inline">
              <LabeledInput label="Email" placeholder="you@example.com" value={data.personal.email} onChange={v => handlePersonal('email', v)} />
              <LabeledInput label="Phone" placeholder="+1 555 000 1111" value={data.personal.phone} onChange={v => handlePersonal('phone', v)} />
            </div>
            <div className="inline">
              <LabeledInput label="Location" placeholder="City, Country" value={data.personal.location} onChange={v => handlePersonal('location', v)} />
              <LabeledInput label="Website" placeholder="https://..." value={data.personal.website} onChange={v => handlePersonal('website', v)} />
            </div>
            <div className="inline">
              <label className="field">
                <span>Profile photo</span>
                <input type="file" accept="image/*" onChange={e => onPhotoUpload(e.target.files?.[0])} />
              </label>
              <LabeledInput label="Interests" placeholder="e.g. Open source, FPV drones" value={data.interests} onChange={v => setData(d => ({ ...d, interests: v }))} />
            </div>
            <LabeledInput label={`Summary (${summaryChars} chars)`} textarea placeholder="2–3 lines about your experience and focus" value={data.personal.summary} onChange={v => handlePersonal('summary', v)} />

            <SectionHeader title="Links" onAdd={addLink} addLabel="Add link" />
            {(data.links || []).map((l, i) => (
              <div key={i} className="item">
                <div className="item row">
                  <LabeledInput label="Label" placeholder="GitHub" value={l.label} onChange={v => updateLink(i, 'label', v)} />
                  <LabeledInput label="URL" placeholder="https://github.com/you" value={l.url} onChange={v => updateLink(i, 'url', v)} />
                </div>
                <button className="btn secondary" onClick={() => removeLink(i)}>Remove</button>
              </div>
            ))}

            <SectionHeader title="Experience" onAdd={addExperience} addLabel="Add job" />
            {data.experience.map((ex, i) => (
              <div key={i} className="item">
                <div className="row3">
                  <LabeledInput label="Company" value={ex.company} onChange={v => updateExperience(i, 'company', v)} />
                  <LabeledInput label="Start" type="month" value={ex.start} onChange={v => updateExperience(i, 'start', v)} />
                  <LabeledInput label="End" type="text" value={ex.end} onChange={v => updateExperience(i, 'end', v)} />
                </div>
                <div className="row">
                  <LabeledInput label="Role" value={ex.role} onChange={v => updateExperience(i, 'role', v)} />
                  <div className="field">
                    <span>Actions</span>
                    <div>
                      <button type="button" className="btn" onClick={() => updateExperience(i, 'end', 'Present')}>Set Present</button>{' '}
                      <button type="button" className="btn secondary" onClick={() => removeExperience(i)}>Remove</button>
                    </div>
                  </div>
                </div>
                <LabeledInput label="Summary / Achievements (one per line)" textarea value={ex.desc} onChange={v => updateExperience(i, 'desc', v)} />
              </div>
            ))}

            <SectionHeader title="Projects" onAdd={addProject} addLabel="Add project" />
            {(data.projects || []).map((p, i) => (
              <div key={i} className="item">
                <div className="row">
                  <LabeledInput label="Name" value={p.name} onChange={v => updateProject(i, 'name', v)} />
                  <LabeledInput label="Link" value={p.link} onChange={v => updateProject(i, 'link', v)} />
                </div>
                <LabeledInput label="Description" textarea value={p.desc} onChange={v => updateProject(i, 'desc', v)} />
                <LabeledInput label="Tags (comma-separated)" value={(p.tags || []).join(', ')} onChange={v => updateProject(i, 'tags', v.split(',').map(s => s.trim()).filter(Boolean))} />
                <button className="btn secondary" onClick={() => removeProject(i)}>Remove</button>
              </div>
            ))}

            <SectionHeader title="Education" onAdd={addEducation} addLabel="Add education" />
            {data.education.map((ed, i) => (
              <div key={i} className="item">
                <div className="row3">
                  <LabeledInput label="School" value={ed.school} onChange={v => updateEducation(i, 'school', v)} />
                  <LabeledInput label="Start" type="text" value={ed.start} onChange={v => updateEducation(i, 'start', v)} />
                  <LabeledInput label="End" type="text" value={ed.end} onChange={v => updateEducation(i, 'end', v)} />
                </div>
                <div className="row">
                  <LabeledInput label="Degree" value={ed.degree} onChange={v => updateEducation(i, 'degree', v)} />
                  <div className="field">
                    <span>Actions</span>
                    <div>
                      <button type="button" className="btn secondary" onClick={() => removeEducation(i)}>Remove</button>
                    </div>
                  </div>
                </div>
                <LabeledInput label="Notes" textarea value={ed.desc} onChange={v => updateEducation(i, 'desc', v)} />
              </div>
            ))}

            <SectionHeader title="Skills" />
            <LabeledInput label="Comma-separated skills" placeholder="e.g. React, TypeScript, Node.js, CSS" value={data.skills} onChange={v => setData(d => ({ ...d, skills: v }))} />

            <SectionHeader title="Languages" onAdd={addLanguage} addLabel="Add language" />
            {(data.languages || []).map((l, i) => (
              <div key={i} className="item">
                <div className="row">
                  <LabeledInput label="Name" value={l.name} onChange={v => updateLanguage(i, 'name', v)} />
                  <LabeledInput label="Level" placeholder="e.g. Native, Professional" value={l.level} onChange={v => updateLanguage(i, 'level', v)} />
                </div>
                <button className="btn secondary" onClick={() => removeLanguage(i)}>Remove</button>
              </div>
            ))}
          </div>

          <div className="resume-wrap">
            <div className={ats ? 'ats' : ''}>
              {renderTemplate()}
            </div>
          </div>
        </div>
      )}

      {tab === 'preview' && (
        <div className="resume-wrap">
          <div className={ats ? 'ats' : ''}>
            {renderTemplate()}
          </div>
        </div>
      )}
    </div>
  )
}
