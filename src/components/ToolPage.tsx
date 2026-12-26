import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { goHome } from '@/lib/router';
import Footer from '@/components/Footer';
import AdSlot from '@/components/AdSlot';

interface ToolPageProps {
  title: string;
  description: string;
  children: ReactNode;
}

export default function ToolPage({ title, description, children }: ToolPageProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
        <button
          onClick={goHome}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-blue-500 dark:text-slate-400 dark:hover:text-blue-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para as ferramentas
        </button>
        <header className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-400">
            {description}
          </p>
        </header>
        {children}
      </main>
      <AdSlot id={`ad-${title.toLowerCase().replace(/\s+/g, '-')}`} />
      <Footer />
    </div>
  );
}
