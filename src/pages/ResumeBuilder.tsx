import { useState } from 'react';
import { Plus, Trash2, Printer, FileText } from 'lucide-react';
import ToolPage from '@/components/ToolPage';
import ResumePreview from './ResumePreview';
import type { ResumeData, TemplateId, Experience, Education, Skill } from '@/lib/resume';
import { emptyResume } from '@/lib/resume';

const TEMPLATES: { id: TemplateId; name: string; hint: string }[] = [
  { id: 'moderno', name: 'Moderno', hint: 'Cabeçalho escuro, visual atual' },
  { id: 'classico', name: 'Clássico', hint: 'Sóbrio, serifado, tradicional' },
  { id: 'compacto', name: 'Compacto', hint: 'Duas colunas, muita informação' },
];

const uid = () => Math.random().toString(36).slice(2, 9);

export default function ResumeBuilder() {
  const [data, setData] = useState<ResumeData>(emptyResume);
  const [template, setTemplate] = useState<TemplateId>('moderno');

  const set = <K extends keyof ResumeData>(key: K, value: ResumeData[K]) =>
    setData((d) => ({ ...d, [key]: value }));

  const addExperience = () =>
    set('experiences', [...data.experiences, { id: uid(), role: '', company: '', period: '', description: '' } as Experience]);
  const removeExperience = (id: string) =>
    set('experiences', data.experiences.filter((e) => e.id !== id));
  const updateExperience = (id: string, patch: Partial<Experience>) =>
    set('experiences', data.experiences.map((e) => (e.id === id ? { ...e, ...patch } : e)));

  const addEducation = () =>
    set('education', [...data.education, { id: uid(), degree: '', institution: '', period: '' } as Education]);
  const removeEducation = (id: string) => set('education', data.education.filter((e) => e.id !== id));
  const updateEducation = (id: string, patch: Partial<Education>) =>
    set('education', data.education.map((e) => (e.id === id ? { ...e, ...patch } : e)));

  const addSkill = () => set('skills', [...data.skills, { id: uid(), name: '' } as Skill]);
  const removeSkill = (id: string) => set('skills', data.skills.filter((s) => s.id !== id));
  const updateSkill = (id: string, patch: Partial<Skill>) =>
    set('skills', data.skills.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  const print = () => {
    const el = document.getElementById('resume-sheet');
    if (!el) return;
    const w = window.open('', '_blank', 'width=800,height=900');
    if (!w) {
      alert('Permita janelas pop-up para gerar o PDF.');
      return;
    }
    w.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Currículo</title>
      <style>
        * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        body { margin: 0; }
        @page { size: A4; margin: 0; }
        #resume-sheet { width: 210mm; min-height: 297mm; box-sizing: border-box; }
      </style>
      </head><body>${el.outerHTML}</body></html>`);
    w.document.close();
    w.focus();
    w.print();
  };

  return (
    <ToolPage
      title="Criador de currículos"
      description="Preencha suas informações, escolha um dos três modelos e exporte em PDF. Nada é salvo ou enviado — os dados ficam apenas nesta página."
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="space-y-5">
          <section className="card-surface p-5">
            <h2 className="mb-4 font-bold text-slate-900 dark:text-white">Modelo</h2>
            <div className="grid grid-cols-3 gap-2">
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTemplate(t.id)}
                  className={`rounded-xl border p-3 text-center transition-all ${
                    template === t.id
                      ? 'border-blue-500 bg-blue-500/10 shadow-md'
                      : 'border-slate-200 hover:border-blue-400 dark:border-white/10'
                  }`}
                >
                  <span className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {t.name}
                  </span>
                  <span className="mt-1 block text-[10px] leading-tight text-slate-500 dark:text-slate-400">
                    {t.hint}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="card-surface p-5">
            <h2 className="mb-4 font-bold text-slate-900 dark:text-white">Dados pessoais</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input className="field-input" placeholder="Nome completo" value={data.fullName} onChange={(e) => set('fullName', e.target.value)} />
              <input className="field-input" placeholder="Cargo desejado" value={data.jobTitle} onChange={(e) => set('jobTitle', e.target.value)} />
              <input className="field-input" placeholder="E-mail" type="email" value={data.email} onChange={(e) => set('email', e.target.value)} />
              <input className="field-input" placeholder="Telefone" value={data.phone} onChange={(e) => set('phone', e.target.value)} />
              <input className="field-input" placeholder="Cidade e estado" value={data.city} onChange={(e) => set('city', e.target.value)} />
              <input className="field-input" placeholder="LinkedIn (opcional)" value={data.linkedin} onChange={(e) => set('linkedin', e.target.value)} />
            </div>
            <textarea
              className="field-input mt-3 resize-none"
              rows={3}
              placeholder="Resumo profissional: quem você é e o que procura"
              value={data.summary}
              onChange={(e) => set('summary', e.target.value)}
            />
          </section>

          <section className="card-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-bold text-slate-900 dark:text-white">Experiência</h2>
              <button onClick={addExperience} className="btn-secondary px-3 py-1.5 text-xs">
                <Plus className="h-3.5 w-3.5" />
                Adicionar
              </button>
            </div>
            {data.experiences.map((exp, i) => (
              <div key={exp.id} className="mb-3 rounded-xl border border-slate-200 p-3 dark:border-white/10">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400">Experiência {i + 1}</span>
                  {data.experiences.length > 1 && (
                    <button onClick={() => removeExperience(exp.id)} className="text-slate-400 hover:text-red-500" aria-label="Remover experiência">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input className="field-input" placeholder="Cargo" value={exp.role} onChange={(e) => updateExperience(exp.id, { role: e.target.value })} />
                  <input className="field-input" placeholder="Empresa" value={exp.company} onChange={(e) => updateExperience(exp.id, { company: e.target.value })} />
                </div>
                <input className="field-input mt-2" placeholder="Período (ex.: 2021 — atual)" value={exp.period} onChange={(e) => updateExperience(exp.id, { period: e.target.value })} />
                <textarea className="field-input mt-2 resize-none" rows={2} placeholder="Principais atividades e resultados" value={exp.description} onChange={(e) => updateExperience(exp.id, { description: e.target.value })} />
              </div>
            ))}
          </section>

          <section className="card-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-bold text-slate-900 dark:text-white">Formação</h2>
              <button onClick={addEducation} className="btn-secondary px-3 py-1.5 text-xs">
                <Plus className="h-3.5 w-3.5" />
                Adicionar
              </button>
            </div>
            {data.education.map((edu, i) => (
              <div key={edu.id} className="mb-3 rounded-xl border border-slate-200 p-3 dark:border-white/10">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400">Formação {i + 1}</span>
                  {data.education.length > 1 && (
                    <button onClick={() => removeEducation(edu.id)} className="text-slate-400 hover:text-red-500" aria-label="Remover formação">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <input className="field-input" placeholder="Curso / grau" value={edu.degree} onChange={(e) => updateEducation(edu.id, { degree: e.target.value })} />
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <input className="field-input" placeholder="Instituição" value={edu.institution} onChange={(e) => updateEducation(edu.id, { institution: e.target.value })} />
                  <input className="field-input" placeholder="Período (ex.: 2017 — 2021)" value={edu.period} onChange={(e) => updateEducation(edu.id, { period: e.target.value })} />
                </div>
              </div>
            ))}
          </section>

          <section className="card-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-bold text-slate-900 dark:text-white">Habilidades</h2>
              <button onClick={addSkill} className="btn-secondary px-3 py-1.5 text-xs">
                <Plus className="h-3.5 w-3.5" />
                Adicionar
              </button>
            </div>
            <div className="space-y-2">
              {data.skills.map((skill) => (
                <div key={skill.id} className="flex gap-2">
                  <input
                    className="field-input"
                    placeholder="Ex.: Pacote Office, Inglês avançado..."
                    value={skill.name}
                    onChange={(e) => updateSkill(skill.id, { name: e.target.value })}
                  />
                  {data.skills.length > 1 && (
                    <button onClick={() => removeSkill(skill.id)} className="shrink-0 px-2 text-slate-400 hover:text-red-500" aria-label="Remover habilidade">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="card-surface overflow-hidden p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <FileText className="h-4 w-4 text-blue-500" />
                Prévia em tempo real
              </h2>
              <button onClick={print} className="btn-primary px-4 py-2 text-xs">
                <Printer className="h-3.5 w-3.5" />
                Exportar PDF
              </button>
            </div>
            <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
              Na janela de impressão, escolha “Salvar como PDF”.
            </p>
            <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-white/10">
              <div className="origin-top scale-[0.98]">
                <ResumePreview data={data} template={template} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </ToolPage>
  );
}
