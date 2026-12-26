import { useMemo, useState } from 'react';
import { Search, ArrowRight, ShieldCheck, Zap, Gift } from 'lucide-react';
import { TOOLS } from '@/lib/tools';
import { navigate } from '@/lib/router';
import AdSlot from '@/components/AdSlot';
import Footer from '@/components/Footer';

export default function Home() {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return TOOLS;
    return TOOLS.filter((t) =>
      `${t.name} ${t.tagline} ${t.description}`.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="absolute -top-32 left-1/2 h-96 w-[42rem] -translate-x-1/2 rounded-full bg-blue-600/20 blur-3xl dark:bg-blue-600/25" />
            <div className="absolute -top-16 left-1/4 h-72 w-72 rounded-full bg-violet-600/15 blur-3xl dark:bg-violet-600/20" />
          </div>

          <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-20 text-center sm:px-6 sm:pt-28">
            <span className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400">
              <Gift className="h-3.5 w-3.5" />
              100% gratuito · sem cadastro
            </span>
            <h1 className="animate-fade-up mx-auto mt-6 max-w-3xl text-4xl font-extrabold leading-[1.15] tracking-tight text-slate-900 dark:text-white sm:text-6xl">
              Todas as ferramentas que você precisa,{' '}
              <span className="bg-gradient-to-r from-blue-500 to-violet-400 bg-clip-text text-transparent">
                em um só lugar.
              </span>
            </h1>
            <p className="animate-fade-up mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-400 sm:text-lg">
              Converta, comprima, edite e crie direto no navegador. Seus arquivos nunca saem do seu
              computador.
            </p>

            <div className="animate-fade-up relative mx-auto mt-9 max-w-xl">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar ferramenta (ex.: QR Code, PDF, fundo...)"
                className="w-full rounded-2xl border border-slate-200 bg-white py-4 pl-12 pr-4 text-sm shadow-lg shadow-slate-900/5 outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder-slate-500"
                aria-label="Buscar ferramentas"
              />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
          {filtered.length === 0 ? (
            <p className="py-16 text-center text-slate-500 dark:text-slate-400">
              Nenhuma ferramenta encontrada para “{query}”.
            </p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((tool, i) => (
                <article
                  key={tool.slug}
                  className="card-surface animate-fade-up group flex flex-col p-6 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/40 hover:shadow-xl hover:shadow-blue-900/10"
                  style={{ animationDelay: `${i * 70}ms` }}
                >
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${tool.accent} shadow-md`}
                  >
                    <tool.icon className="h-6 w-6 text-white" />
                  </div>
                  <h2 className="mt-5 text-lg font-bold text-slate-900 dark:text-white">
                    {tool.name}
                  </h2>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-blue-500 dark:text-blue-400">
                    {tool.tagline}
                  </p>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {tool.description}
                  </p>
                  <button
                    onClick={() => navigate(`/${tool.slug}`)}
                    className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 transition-all hover:gap-3 dark:text-blue-400"
                  >
                    Acessar ferramenta
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-5 py-10 sm:grid-cols-3">
            {[
              {
                icon: ShieldCheck,
                title: 'Privacidade total',
                text: 'Seus arquivos são processados no seu navegador e nunca enviados para servidores.',
              },
              {
                icon: Zap,
                title: 'Rápido e leve',
                text: 'Sem filas, sem espera. O processamento acontece na hora, na sua máquina.',
              },
              {
                icon: Gift,
                title: 'Sempre gratuito',
                text: 'Sem assinatura, sem limites escondidos e sem pedir seus dados.',
              },
            ].map((f) => (
              <div key={f.title} className="card-surface p-6 text-center">
                <f.icon className="mx-auto h-8 w-8 text-blue-500 dark:text-blue-400" />
                <h3 className="mt-3 font-bold text-slate-900 dark:text-white">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {f.text}
                </p>
              </div>
            ))}
          </div>
        </section>

        <AdSlot id="home-ad" />
      </main>
      <Footer />
    </div>
  );
}
