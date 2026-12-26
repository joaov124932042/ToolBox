import Header from '@/components/Header';
import Home from '@/pages/Home';
import FileConverter from '@/pages/FileConverter';
import BackgroundRemover from '@/pages/BackgroundRemover';
import QrGenerator from '@/pages/QrGenerator';
import PasswordGenerator from '@/pages/PasswordGenerator';
import ResumeBuilder from '@/pages/ResumeBuilder';
import ImageCompressor from '@/pages/ImageCompressor';
import Privacy from '@/pages/Privacy';
import { useHashRoute } from '@/lib/router';
import { useTheme } from '@/lib/utils';
import { usePageMeta } from '@/lib/usePageMeta';

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <p className="text-6xl font-extrabold text-blue-500">404</p>
      <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
        Página não encontrada
      </h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        A ferramenta que você procura não existe ou foi movida.
      </p>
      <button
        onClick={() => (window.location.hash = '/')}
        className="btn-primary mt-6"
      >
        Voltar ao início
      </button>
    </div>
  );
}

export default function App() {
  const path = useHashRoute();
  const { dark, toggle } = useTheme();
  usePageMeta(path);

  const page = (() => {
    switch (path) {
      case '/':
        return <Home />;
      case '/conversor':
        return <FileConverter />;
      case '/removedor-fundo':
        return <BackgroundRemover />;
      case '/gerador-qrcode':
        return <QrGenerator />;
      case '/gerador-senhas':
        return <PasswordGenerator />;
      case '/criador-curriculo':
        return <ResumeBuilder />;
      case '/compressor-imagens':
        return <ImageCompressor />;
      case '/privacidade':
        return <Privacy />;
      default:
        return <NotFound />;
    }
  })();

  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-[#0b0d16]">
      <Header dark={dark} onToggleTheme={toggle} />
      <div className="flex-1">{page}</div>
    </div>
  );
}
