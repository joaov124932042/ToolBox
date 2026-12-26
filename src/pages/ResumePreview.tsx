import type { ResumeData, TemplateId, Experience, Education, Skill } from '@/lib/resume';

interface Props {
  data: ResumeData;
  template: TemplateId;
}

const labeled = (v: string) => (v && v.trim() ? v : null);

export default function ResumePreview({ data, template }: Props) {
  const hasContact = [data.email, data.phone, data.city, data.linkedin].some(labeled);
  const exps: Experience[] = data.experiences.filter((e) => labeled(e.role) || labeled(e.company));
  const edus: Education[] = data.education.filter((e) => labeled(e.degree) || labeled(e.institution));
  const skills: Skill[] = data.skills.filter((s) => labeled(s.name));

  if (template === 'classico') return <Classico data={data} exps={exps} edus={edus} skills={skills} hasContact={hasContact} />;
  if (template === 'compacto') return <Compacto data={data} exps={exps} edus={edus} skills={skills} hasContact={hasContact} />;
  return <Moderno data={data} exps={exps} edus={edus} skills={skills} hasContact={hasContact} />;
}

type Inner = {
  data: ResumeData;
  exps: Experience[];
  edus: Education[];
  skills: Skill[];
  hasContact: boolean;
};

function HeaderLine({ data, center }: { data: ResumeData; center?: boolean }) {
  return (
    <>
      <h1 style={{ fontSize: 24, fontWeight: 700, color: '#111827', margin: 0, textAlign: center ? 'center' : 'left' }}>
        {data.fullName || 'Seu nome completo'}
      </h1>
      {data.jobTitle && (
        <p style={{ fontSize: 13, color: '#4f46e5', margin: '4px 0 0', textAlign: center ? 'center' : 'left' }}>
          {data.jobTitle}
        </p>
      )}
    </>
  );
}

function ContactLine({ data, center }: { data: ResumeData; center?: boolean }) {
  const parts = [data.email, data.phone, data.city, data.linkedin].filter(labeled);
  if (parts.length === 0) return null;
  return (
    <p
      style={{
        fontSize: 11,
        color: '#4b5563',
        margin: '6px 0 0',
        textAlign: center ? 'center' : 'left',
      }}
    >
      {parts.join('  •  ')}
    </p>
  );
}

function SectionTitle({ children, compact }: { children: string; compact?: boolean }) {
  return (
    <h2
      style={{
        fontSize: 12,
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '0.08em',
        color: '#111827',
        borderBottom: '1px solid #e5e7eb',
        paddingBottom: 4,
        margin: `${compact ? 12 : 18}px 0 8px`,
      }}
    >
      {children}
    </h2>
  );
}

function Moderno({ data, exps, edus, skills, hasContact }: Inner) {
  return (
    <div
      id="resume-sheet"
      style={{ background: '#ffffff', color: '#1f2937', fontFamily: 'Arial, sans-serif', fontSize: 12, lineHeight: 1.55 }}
    >
      <div style={{ background: '#111827', color: '#fff', padding: '24px 28px' }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0 }}>{data.fullName || 'Seu nome completo'}</h1>
        {data.jobTitle && <p style={{ fontSize: 13, color: '#a5b4fc', margin: '4px 0 0' }}>{data.jobTitle}</p>}
        {hasContact && (
          <p style={{ fontSize: 11, color: '#d1d5db', margin: '8px 0 0' }}>
            {[data.email, data.phone, data.city, data.linkedin].filter(labeled).join('  •  ')}
          </p>
        )}
      </div>
      <div style={{ padding: '20px 28px 28px' }}>
        {labeled(data.summary) && (
          <>
            <SectionTitle>Resumo</SectionTitle>
            <p style={{ margin: 0 }}>{data.summary}</p>
          </>
        )}
        {exps.length > 0 && (
          <>
            <SectionTitle>Experiência</SectionTitle>
            {exps.map((e) => (
              <div key={e.id} style={{ marginBottom: 12 }}>
                <p style={{ margin: 0, fontWeight: 700, fontSize: 12.5 }}>
                  {e.role}
                  {e.company && <span style={{ color: '#4f46e5' }}> · {e.company}</span>}
                </p>
                {e.period && <p style={{ margin: 0, fontSize: 10.5, color: '#6b7280' }}>{e.period}</p>}
                {labeled(e.description) && <p style={{ margin: '4px 0 0' }}>{e.description}</p>}
              </div>
            ))}
          </>
        )}
        {edus.length > 0 && (
          <>
            <SectionTitle>Formação</SectionTitle>
            {edus.map((e) => (
              <div key={e.id} style={{ marginBottom: 8 }}>
                <p style={{ margin: 0, fontWeight: 700, fontSize: 12.5 }}>{e.degree}</p>
                <p style={{ margin: 0, fontSize: 11, color: '#6b7280' }}>
                  {[e.institution, e.period].filter(labeled).join(' · ')}
                </p>
              </div>
            ))}
          </>
        )}
        {skills.length > 0 && (
          <>
            <SectionTitle>Habilidades</SectionTitle>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {skills.map((s) => (
                <span
                  key={s.id}
                  style={{ background: '#eef2ff', color: '#4338ca', borderRadius: 999, padding: '3px 10px', fontSize: 11, fontWeight: 600 }}
                >
                  {s.name}
                </span>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Classico({ data, exps, edus, skills, hasContact }: Inner) {
  return (
    <div
      id="resume-sheet"
      style={{ background: '#ffffff', color: '#1f2937', fontFamily: 'Georgia, serif', fontSize: 12, lineHeight: 1.55, padding: '32px 36px' }}
    >
      <div style={{ textAlign: 'center', borderBottom: '2px solid #111827', paddingBottom: 14 }}>
        <HeaderLine data={data} center />
        {hasContact && <ContactLine data={data} center />}
      </div>
      {labeled(data.summary) && (
        <>
          <SectionTitle>Resumo</SectionTitle>
          <p style={{ margin: 0 }}>{data.summary}</p>
        </>
      )}
      {exps.length > 0 && (
        <>
          <SectionTitle>Experiência</SectionTitle>
          {exps.map((e) => (
            <div key={e.id} style={{ marginBottom: 12 }}>
              <p style={{ margin: 0, fontWeight: 700, fontSize: 12.5 }}>{e.role}</p>
              <p style={{ margin: 0, fontSize: 11, color: '#374151' }}>
                {[e.company, e.period].filter(labeled).join(' · ')}
              </p>
              {labeled(e.description) && <p style={{ margin: '4px 0 0' }}>{e.description}</p>}
            </div>
          ))}
        </>
      )}
      {edus.length > 0 && (
        <>
          <SectionTitle>Formação</SectionTitle>
          {edus.map((e) => (
            <div key={e.id} style={{ marginBottom: 8 }}>
              <p style={{ margin: 0, fontWeight: 700, fontSize: 12.5 }}>{e.degree}</p>
              <p style={{ margin: 0, fontSize: 11, color: '#374151' }}>
                {[e.institution, e.period].filter(labeled).join(' · ')}
              </p>
            </div>
          ))}
        </>
      )}
      {skills.length > 0 && (
        <>
          <SectionTitle>Habilidades</SectionTitle>
          <p style={{ margin: 0 }}>{skills.map((s) => s.name).join(' • ')}</p>
        </>
      )}
    </div>
  );
}

function Compacto({ data, exps, edus, skills, hasContact }: Inner) {
  return (
    <div
      id="resume-sheet"
      style={{ background: '#ffffff', color: '#1f2937', fontFamily: 'Arial, sans-serif', fontSize: 11.5, lineHeight: 1.5, display: 'flex', minHeight: 400 }}
    >
      <div style={{ width: '34%', background: '#1e3a8a', color: '#fff', padding: '24px 18px' }}>
        <h1 style={{ fontSize: 19, fontWeight: 700, margin: 0 }}>{data.fullName || 'Seu nome completo'}</h1>
        {data.jobTitle && <p style={{ fontSize: 11.5, color: '#bfdbfe', margin: '4px 0 0' }}>{data.jobTitle}</p>}
        {hasContact && (
          <div style={{ marginTop: 16, fontSize: 10.5, color: '#dbeafe' }}>
            {[['E-mail', data.email], ['Telefone', data.phone], ['Cidade', data.city], ['LinkedIn', data.linkedin]]
              .filter(([, v]) => labeled(v as string))
              .map(([label, v]) => (
                <p key={label as string} style={{ margin: '0 0 6px' }}>
                  <span style={{ fontWeight: 700 }}>{label}: </span>
                  {v as string}
                </p>
              ))}
          </div>
        )}
        {skills.length > 0 && (
          <div style={{ marginTop: 18 }}>
            <h2 style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#bfdbfe', margin: '0 0 8px' }}>
              Habilidades
            </h2>
            {skills.map((s) => (
              <p key={s.id} style={{ margin: '0 0 4px', fontSize: 11 }}>
                • {s.name}
              </p>
            ))}
          </div>
        )}
      </div>
      <div style={{ width: '66%', padding: '24px 22px' }}>
        {labeled(data.summary) && (
          <>
            <SectionTitle compact>Resumo</SectionTitle>
            <p style={{ margin: 0 }}>{data.summary}</p>
          </>
        )}
        {exps.length > 0 && (
          <>
            <SectionTitle compact>Experiência</SectionTitle>
            {exps.map((e) => (
              <div key={e.id} style={{ marginBottom: 10 }}>
                <p style={{ margin: 0, fontWeight: 700, fontSize: 12 }}>
                  {e.role}
                  {e.company && <span style={{ color: '#1e3a8a' }}> · {e.company}</span>}
                </p>
                {e.period && <p style={{ margin: 0, fontSize: 10, color: '#6b7280' }}>{e.period}</p>}
                {labeled(e.description) && <p style={{ margin: '3px 0 0' }}>{e.description}</p>}
              </div>
            ))}
          </>
        )}
        {edus.length > 0 && (
          <>
            <SectionTitle compact>Formação</SectionTitle>
            {edus.map((e) => (
              <div key={e.id} style={{ marginBottom: 8 }}>
                <p style={{ margin: 0, fontWeight: 700, fontSize: 12 }}>{e.degree}</p>
                <p style={{ margin: 0, fontSize: 10.5, color: '#6b7280' }}>
                  {[e.institution, e.period].filter(labeled).join(' · ')}
                </p>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
