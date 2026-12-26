import { useRef, useState } from 'react';
import { Upload, Loader2, Download, Sparkles, CheckCircle2 } from 'lucide-react';
import { removeBackground } from '@imgly/background-removal';
import ToolPage from '@/components/ToolPage';
import ErrorBanner from '@/components/ErrorBanner';
import { downloadBlob, formatBytes } from '@/lib/utils';

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];

export default function BackgroundRemover() {
  const [original, setOriginal] = useState<{ file: File; url: string } | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    if (original) URL.revokeObjectURL(original.url);
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    setOriginal(null);
    setResultUrl(null);
    setResultBlob(null);
    setError(null);
    setStatus('');
  };

  const handleFile = (file: File) => {
    if (!ACCEPTED.includes(file.type)) {
      setError('Formato não suportado. Envie uma imagem JPG, PNG ou WebP.');
      return;
    }
    reset();
    setOriginal({ file, url: URL.createObjectURL(file) });
  };

  const process = async () => {
    if (!original) return;
    setProcessing(true);
    setError(null);
    setStatus('Preparando o modelo de IA (pode levar um minuto na primeira vez)...');
    try {
      const blob = await removeBackground(original.file, {
        model: 'isnet_fp16',
        progress: (key, current, total) => {
          const pct = Math.round((current / total) * 100);
          if (key.startsWith('fetch')) {
            setStatus(`Baixando modelo de IA: ${pct}% (feito apenas na primeira vez)`);
          } else {
            setStatus(`Processando imagem: ${pct}%`);
          }
        },
      });
      const url = URL.createObjectURL(blob);
      setResultBlob(blob);
      setResultUrl(url);
      setStatus('');
    } catch (e) {
      console.error(e);
      setError(
        'Não foi possível remover o fundo. Verifique sua conexão (o modelo de IA é baixado na primeira vez) e tente novamente.',
      );
      setStatus('');
    } finally {
      setProcessing(false);
    }
  };

  const download = () => {
    if (!resultBlob || !original) return;
    const base = original.file.name.replace(/\.[^.]+$/, '');
    downloadBlob(resultBlob, `${base}-sem-fundo.png`);
  };

  return (
    <ToolPage
      title="Removedor de fundo"
      description="Remova o fundo de fotos automaticamente com IA que roda no seu próprio navegador. Sua imagem não é enviada para nenhum servidor."
    >
      <div className="space-y-6">
        <ErrorBanner message={error} onDismiss={() => setError(null)} />

        {!original ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              const f = e.dataTransfer.files[0];
              if (f) handleFile(f);
            }}
            onClick={() => inputRef.current?.click()}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-16 text-center transition-colors ${
              dragOver
                ? 'border-violet-500 bg-violet-500/10'
                : 'border-slate-300 hover:border-violet-500/60 hover:bg-violet-500/5 dark:border-white/15'
            }`}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
          >
            <Upload className="h-10 w-10 text-violet-500" />
            <p className="mt-4 font-semibold text-slate-800 dark:text-slate-200">
              Arraste e solte uma imagem aqui, ou clique para escolher
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              JPG, PNG ou WebP · funcionam melhor fotos de pessoas, produtos e objetos
            </p>
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPTED.join(',')}
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
                e.target.value = '';
              }}
            />
          </div>
        ) : (
          <>
            <section className="grid gap-4 md:grid-cols-2">
              <figure className="card-surface overflow-hidden p-3">
                <figcaption className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Original · {formatBytes(original.file.size)}
                </figcaption>
                <img src={original.url} alt="Imagem original" className="w-full rounded-lg" />
              </figure>
              <figure className="card-surface overflow-hidden p-3">
                <figcaption className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Resultado · fundo transparente
                </figcaption>
                {resultUrl ? (
                  <img
                    src={resultUrl}
                    alt="Imagem sem fundo"
                    className="w-full rounded-lg"
                    style={{
                      backgroundImage:
                        'linear-gradient(45deg,#e2e8f0 25%,transparent 25%),linear-gradient(-45deg,#e2e8f0 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#e2e8f0 75%),linear-gradient(-45deg,transparent 75%,#e2e8f0 75%)',
                      backgroundSize: '16px 16px',
                      backgroundPosition: '0 0,0 8px,8px -8px,-8px 0px',
                    }}
                  />
                ) : (
                  <div className="flex h-full min-h-48 items-center justify-center rounded-lg bg-slate-100 text-sm text-slate-400 dark:bg-white/5">
                    O resultado aparecerá aqui
                  </div>
                )}
              </figure>
            </section>

            <div className="flex flex-col gap-3 sm:flex-row">
              {!resultBlob && (
                <button onClick={process} disabled={processing} className="btn-primary">
                  {processing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Processando...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Remover fundo com IA
                    </>
                  )}
                </button>
              )}
              {resultBlob && (
                <>
                  <button onClick={download} className="btn-primary">
                    <Download className="h-4 w-4" />
                    Baixar PNG transparente
                  </button>
                  <button onClick={reset} className="btn-secondary">
                    Nova imagem
                  </button>
                </>
              )}
              {!resultBlob && (
                <button onClick={reset} className="btn-secondary" disabled={processing}>
                  Escolher outra imagem
                </button>
              )}
            </div>

            {processing && (
              <div className="card-surface p-4">
                <p className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                  <Loader2 className="h-4 w-4 animate-spin text-violet-500" />
                  {status || 'Processando...'}
                </p>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                  <div className="h-full w-1/3 animate-pulse rounded-full bg-gradient-to-r from-blue-500 to-violet-500" />
                </div>
              </div>
            )}

            {resultBlob && !processing && (
              <p className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Pronto! Arquivo gerado com {formatBytes(resultBlob.size)}.
              </p>
            )}
          </>
        )}

        <aside className="card-surface p-5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          <strong className="text-slate-800 dark:text-slate-200">Como funciona:</strong> na primeira
          vez, um modelo de inteligência artificial (~40 MB) é baixado do CDN público da biblioteca
          de código aberto @imgly/background-removal (licença de uso comercial permitida) e fica
          guardado no cache do navegador. Depois disso, tudo é processado offline na sua máquina —
          a imagem em si nunca sai do seu computador.
        </aside>
      </div>
    </ToolPage>
  );
}
