import { Heart } from 'lucide-react';
import { navigate } from '@/lib/router';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 py-10 dark:border-white/10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-violet-600">
              <Heart className="h-4 w-4 text-white" />
            </span>
            <span className="font-bold text-slate-900 dark:text-white">ToolBox</span>
          </div>
          <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
            {[
              ['Conversor', '/conversor'],
              ['Remover fundo', '/removedor-fundo'],
              ['QR Code', '/gerador-qrcode'],
              ['Senhas', '/gerador-senhas'],
              ['Currículo', '/criador-curriculo'],
              ['Compressor', '/compressor-imagens'],
              ['Privacidade', '/privacidade'],
            ].map(([label, path]) => (
              <button
                key={path}
                onClick={() => navigate(path)}
                className="text-slate-500 transition-colors hover:text-blue-500 dark:text-slate-400 dark:hover:text-blue-400"
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
        <p className="mt-8 text-center text-xs text-slate-400 dark:text-slate-500">
          © {new Date().getFullYear()} ToolBox. Todas as ferramentas são gratuitas e processam seus
          arquivos localmente no seu navegador.
        </p>
      </div>
    </footer>
  );
}
