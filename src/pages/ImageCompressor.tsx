import { useRef, useState } from 'react';
import { Upload, X, Download, Loader2, Gauge } from 'lucide-react';
import ToolPage from '@/components/ToolPage';
import ErrorBanner from '@/components/ErrorBanner';
import { formatBytes, downloadBlob, loadImageElement, canvasToBlob } from '@/lib/utils';

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];

interface Item {
  id: string;
  file: File;
  previewUrl: string;
}

interface Result {
  id: string;
  name: string;
  blob: Blob;
  originalSize: number;
  type: string;
}

export default function ImageCompressor() {
  const [items, setItems] = useState<Item[]>([]);
  const [quality, setQuality] = useState(0.7);
  const [results, setResults] = useState<Result[]>([]);
  const [compressing, setCompressing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = (files: FileList | File[]) => {
    setError(null);
    const valid: Item[] = [];
    let rejected = 0;
    for (const f of Array.from(files)) {
      if (ACCEPTED.includes(f.type)) {
        valid.push({ id: `${f.name}-${f.size}-${Math.random()}`, file: f, previewUrl: URL.createObjectURL(f) });
      } else {
        rejected++;
      }
    }
    if (rejected > 0) {
      setError(`${rejected} arquivo(s) ignorado(s): apenas imagens JPG, PNG e WebP são aceitas.`);
    }
    if (valid.length > 0) {
      setItems((prev) => [...prev, ...valid]);
      setResults([]);
    }
  };

  const removeItem = (id: string) => {
    setItems((prev) => {
      const item = prev.find((i) => i.id === id);
      if (item) URL.revokeObjectURL(item.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
    setResults((prev) => prev.filter((r) => r.id !== id));
  };

  const clearAll = () => {
    items.forEach((i) => URL.revokeObjectURL(i.previewUrl));
    setItems([]);
    setResults([]);
    setError(null);
  };

  const compress = async () => {
    if (items.length === 0) return;
    setCompressing(true);
    setError(null);
    try {
      const out: Result[] = [];
      for (const item of items) {
        const img = await loadImageElement(item.previewUrl);
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0);

        // PNG não tem compressão com perdas: convertemos para JPEG/WebP de fato,
        // mantendo o formato original quando ele suporta qualidade ajustável.
        const targetType = item.file.type === 'image/png' ? 'image/webp' : item.file.type;
        let blob = await canvasToBlob(canvas, targetType, quality);
        if (blob.size >= item.file.size && targetType !== 'image/webp') {
          blob = await canvasToBlob(canvas, 'image/webp', quality);
        }
        const ext = targetType === 'image/webp' ? 'webp' : targetType === 'image/png' ? 'png' : 'jpg';
        const base = item.file.name.replace(/\.[^.]+$/, '');
        out.push({
          id: item.id,
          name: `${base}-comprimido.${ext}`,
          blob,
          originalSize: item.file.size,
          type: targetType,
        });
      }
      setResults(out);
    } catch (e) {
      setError('Não foi possível comprimir uma ou mais imagens. Tente novamente.');
      console.error(e);
    } finally {
      setCompressing(false);
    }
  };

  const downloadAll = () => {
    results.forEach((r, i) => setTimeout(() => downloadBlob(r.blob, r.name), i * 300));
  };

  return (
    <ToolPage
      title="Compressor de imagens"
      description="Reduza o tamanho de JPG, PNG e WebP escolhendo o nível de qualidade. Veja o tamanho original, o tamanho final e quanto você economizou."
    >
      <div className="space-y-6">
        <ErrorBanner message={error} onDismiss={() => setError(null)} />

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
          }}
          onClick={() => inputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
            dragOver
              ? 'border-rose-500 bg-rose-500/10'
              : 'border-slate-300 hover:border-rose-500/60 hover:bg-rose-500/5 dark:border-white/15'
          }`}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
        >
          <Upload className="h-10 w-10 text-rose-500" />
          <p className="mt-4 font-semibold text-slate-800 dark:text-slate-200">
            Arraste imagens aqui ou clique para selecionar
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">JPG, PNG ou WebP</p>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED.join(',')}
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files) addFiles(e.target.files);
              e.target.value = '';
            }}
          />
        </div>

        <section className="card-surface p-6">
          <h2 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
            <Gauge className="h-5 w-5 text-rose-500" />
            Nível de compressão
          </h2>
          <div className="mt-4 flex items-center gap-4">
            <span className="w-20 shrink-0 text-xs text-slate-500 dark:text-slate-400">Leve</span>
            <input
              type="range"
              min={0.1}
              max={0.95}
              step={0.05}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-full accent-rose-500"
              aria-label="Nível de qualidade"
            />
            <span className="w-20 shrink-0 text-right text-xs text-slate-500 dark:text-slate-400">
              Alta qualidade
            </span>
          </div>
          <p className="mt-2 text-center text-sm font-semibold text-slate-700 dark:text-slate-300">
            Qualidade: {Math.round(quality * 100)}%
          </p>
          <p className="mt-1 text-center text-xs text-slate-400">
            Arquivos PNG são convertidos para WebP, que comprime muito melhor sem perda visível.
          </p>

          <button
            onClick={compress}
            disabled={compressing || items.length === 0}
            className="btn-primary mt-5 w-full sm:w-auto"
          >
            {compressing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Comprimindo...
              </>
            ) : (
              <>
                Comprimir {items.length > 0 ? `${items.length} imagem(ns)` : 'imagens'}
              </>
            )}
          </button>
        </section>

        {items.length > 0 && (
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900 dark:text-white">
                Imagens ({items.length})
              </h2>
              <button
                onClick={clearAll}
                className="text-sm font-medium text-slate-500 hover:text-red-500 dark:text-slate-400"
              >
                Limpar tudo
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {items.map((item) => (
                <div key={item.id} className="card-surface group relative overflow-hidden p-2">
                  <img src={item.previewUrl} alt={item.file.name} className="h-28 w-full rounded-lg object-cover" />
                  <p className="mt-2 truncate text-xs text-slate-600 dark:text-slate-300">{item.file.name}</p>
                  <p className="text-xs text-slate-400">{formatBytes(item.file.size)}</p>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/70 text-white opacity-0 transition-opacity hover:bg-red-500 group-hover:opacity-100"
                    aria-label={`Remover ${item.file.name}`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {results.length > 0 && (
          <section className="card-surface border-emerald-300 p-6 dark:border-emerald-500/30">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-semibold text-emerald-600 dark:text-emerald-400">
                  Compressão concluída
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Economia total:{' '}
                  <strong>
                    {formatBytes(results.reduce((s, r) => s + (r.originalSize - r.blob.size), 0))}
                  </strong>{' '}
                  ({Math.round((1 - results.reduce((s, r) => s + r.blob.size, 0) / results.reduce((s, r) => s + r.originalSize, 0)) * 100)}% menor)
                </p>
              </div>
              {results.length > 1 && (
                <button onClick={downloadAll} className="btn-primary shrink-0">
                  <Download className="h-4 w-4" />
                  Baixar todos
                </button>
              )}
            </div>
            <ul className="mt-4 divide-y divide-slate-200 dark:divide-white/10">
              {results.map((r) => {
                const diff = r.originalSize - r.blob.size;
                const pct = Math.round((diff / r.originalSize) * 100);
                return (
                  <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-200">{r.name}</p>
                      <p className="text-xs text-slate-400">
                        {formatBytes(r.originalSize)} → {formatBytes(r.blob.size)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                          pct > 0
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400'
                        }`}
                      >
                        {pct > 0 ? `-${pct}%` : 'sem ganho'}
                      </span>
                      <button onClick={() => downloadBlob(r.blob, r.name)} className="btn-secondary shrink-0 px-4 py-2 text-xs">
                        <Download className="h-3.5 w-3.5" />
                        Baixar
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </ToolPage>
  );
}
