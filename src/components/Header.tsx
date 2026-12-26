import { useState, useEffect } from 'react';
import { Sun, Moon, Menu, X, Wrench } from 'lucide-react';
import { TOOLS } from '@/lib/tools';
import { navigate } from '@/lib/router';

interface HeaderProps {
  dark: boolean;
  onToggleTheme: () => void;
}

export default function Header({ dark, onToggleTheme }: HeaderProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [window.location.hash]);

  const links = [
    { label: 'Início', path: '/' },
    ...TOOLS.map((t) => ({ label: t.name, path: `/${t.slug}` })),
    { label: 'Privacidade', path: '/privacidade' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-lg dark:border-white/10 dark:bg-[#0b0d16]/80">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2.5 transition-opacity hover:opacity-80"
          aria-label="Ir para a página inicial"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 shadow-md shadow-blue-900/30">
            <Wrench className="h-5 w-5 text-white" />
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            Tool<span className="bg-gradient-to-r from-blue-500 to-violet-400 bg-clip-text text-transparent">Box</span>
          </span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={onToggleTheme}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10"
            aria-label={dark ? 'Ativar tema claro' : 'Ativar tema escuro'}
          >
            {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          <button
            onClick={() => setOpen((o) => !o)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10 md:hidden"
            aria-label="Abrir menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <nav className="hidden items-center gap-1 md:flex">
            <NavLink label="Início" path="/" />
            <div className="group relative">
              <button className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10">
                Ferramentas
              </button>
              <div className="invisible absolute right-0 top-full w-64 pt-2 opacity-0 transition-all group-hover:visible group-hover:opacity-100">
                <div className="card-surface overflow-hidden p-1.5 shadow-xl">
                  {TOOLS.map((t) => (
                    <button
                      key={t.slug}
                      onClick={() => navigate(`/${t.slug}`)}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
                    >
                      <t.icon className="h-4 w-4 shrink-0 text-blue-500" />
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </nav>
        </div>
      </div>

      {open && (
        <nav className="border-t border-slate-200 bg-white px-4 py-3 dark:border-white/10 dark:bg-[#0b0d16] md:hidden">
          {links.map((l) => (
            <button
              key={l.path}
              onClick={() => navigate(l.path)}
              className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
            >
              {l.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}

function NavLink({ label, path }: { label: string; path: string }) {
  const active = window.location.hash.replace(/^#/, '') === path ||
    (path === '/' && (window.location.hash === '' || window.location.hash === '#/'));
  return (
    <button
      onClick={() => navigate(path)}
      className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
        active
          ? 'text-blue-600 dark:text-blue-400'
          : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10'
      }`}
    >
      {label}
    </button>
  );
}
