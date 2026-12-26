import { useRef, useState } from 'react';
import { Upload, X, FileDown, Loader2, Images } from 'lucide-react';
import jsPDF from 'jspdf';
import ToolPage from '@/components/ToolPage';
import ErrorBanner from '@/components/ErrorBanner';
import { formatBytes, downloadBlob, loadImageElement, canvasToBlob } from '@/lib/utils';

type ImgFormat = 'image/jpeg' | 'image/png' | 'image/webp';

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];
const FORMAT_LABEL: Record<string, string> = {
  'image/jpeg': 'JPG',
  'image/png': 'PNG',
  'image/webp': 'WebP',
};

interface Item {
  id: string;
  file: File;
  previewUrl: string;
}

interface Result {
  id: string;
  name: string;
  blob: Blob;
}

function convert(item: Item, format: ImgFormat, quality: number, img: HTMLImageElement): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d')!;
  if (format === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(img, 0, 0);
  return canvasToBlob(canvas, format, quality);
}

export default function FileConverter() {
  const [items, setItems] = useState<Item[]>([]);
  const [format, setFormat] = useState<ImgFormat>('image/png');
  const [quality, setQuality] = useState(0.9);
  const [results, setResults] = useState<Result[]>([]);
  const [converting, setConverting] = useState(false);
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
      setError(
        `${rejected} arquivo(s) ignorado(s): apenas imagens JPG, PNG e WebP são aceitas.`,
      );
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

  const runConvert = async () => {
    if (items.length === 0) return;
    setConverting(true);
    setError(null);
    try {
      const out: Result[] = [];
      for (const item of items) {
        const img = await loadImageElement(item.previewUrl);
        const blob = await convert(item, format, quality, img);
        const ext = format === 'image/jpeg' ? 'jpg' : FORMAT_LABEL[format].toLowerCase();
        const base = item.file.name.replace(/\.[^.]+$/, '');
        out.push({ id: item.id, name: `${base}.${ext}`, blob });
      }
      setResults(out);
    } catch (e) {
      setError('Não foi possível converter uma ou mais imagens. Verifique se os arquivos são válidos e tente novamente.');
      console.error(e);
    } finally {
      setConverting(false);
    }
  };

  const exportPdf = async () => {
    if (items.length === 0) return;
    setConverting(true);
    setError(null);
    try {
      let pdf: jsPDF | null = null;
      const PAGE_W = 595.28;
      const PAGE_H = 841.89;
      const MARGIN = 24;
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const img = await loadImageElement(item.previewUrl);
        const maxW = PAGE_W - MARGIN * 2;
        const maxH = PAGE_H - MARGIN * 2;
        const scale = Math.min(maxW / img.width, maxH / img.height, 1);
        const w = img.width * scale;
        const h = img.height * scale;
        const tmpCanvas = document.createElement('canvas');
        tmpCanvas.width = img.naturalWidth;
        tmpCanvas.height = img.naturalHeight;
        const tctx = tmpCanvas.getContext('2d')!;
        tctx.fillStyle = '#ffffff';
        tctx.fillRect(0, 0, tmpCanvas.width, tmpCanvas.height);
        tctx.drawImage(img, 0, 0);
        const jpegData = tmpCanvas.toDataURL('image/jpeg', 0.92);
        if (!pdf) pdf = new jsPDF({ orientation: 'p', unit: 'pt', format: 'a4' });
        else pdf.addPage();
        pdf.addImage(jpegData, 'JPEG', (PAGE_W - w) / 2, (PAGE_H - h) / 2, w, h);
      }
      if (pdf) {
        pdf.save('toolbox-imagens.pdf');
        setResults([]);
      }
    } catch (e) {
      setError('Não foi possível gerar o PDF. Tente novamente com imagens menores.');
      console.error(e);
    } finally {
      setConverting(false);
    }
  };

  const downloadAll = () => {
    results.forEach((r, i) => setTimeout(() => downloadBlob(r.blob, r.name), i * 300));
  };

  return (
    <ToolPage
      title="Conversor de arquivos"
      description="Converta imagens entre JPG, PNG e WebP ou junte várias imagens em um único PDF. Tudo acontece no seu navegador."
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
              ? 'border-blue-500 bg-blue-500/10'
              : 'border-slate-300 hover:border-blue-500/60 hover:bg-blue-500/5 dark:border-white/15'
          }`}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
        >
          <Upload className="h-10 w-10 text-blue-500" />
          <p className="mt-4 font-semibold text-slate-800 dark:text-slate-200">
            Arraste imagens aqui ou clique para selecionar
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            JPG, PNG ou WebP · você pode escolher vários arquivos
          </p>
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

        {items.length > 0 && (
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                <Images className="h-5 w-5 text-blue-500" />
                Prévia ({items.length} {items.length === 1 ? 'imagem' : 'imagens'})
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
                  <img
                    src={item.previewUrl}
                    alt={item.file.name}
                    className="h-28 w-full rounded-lg object-cover"
                  />
                  <p className="mt-2 truncate text-xs text-slate-600 dark:text-slate-300">
                    {item.file.name}
                  </p>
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

        <section className="card-surface p-6">
          <h2 className="font-semibold text-slate-900 dark:text-white">Opções de conversão</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {(['image/jpeg', 'image/png', 'image/webp'] as ImgFormat[]).map((f) => (
              <button
                key={f}
                onClick={() => setFormat(f)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
                  format === f
                    ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-md'
                    : 'border border-slate-300 text-slate-600 hover:bg-slate-100 dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/10'
                }`}
              >
                {FORMAT_LABEL[f]}
              </button>
            ))}
            <button
              onClick={exportPdf}
              disabled={converting}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 transition-all hover:bg-slate-100 disabled:opacity-50 dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/10"
            >
              Gerar PDF com todas
            </button>
          </div>

          {format === 'image/jpeg' && (
            <div className="mt-5">
              <label className="field-label" htmlFor="conv-quality">
                Qualidade ({Math.round(quality * 100)}%)
              </label>
              <input
                id="conv-quality"
                type="range"
                min={0.3}
                max={1}
                step={0.05}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>
          )}

          <button
            onClick={runConvert}
            disabled={converting || items.length === 0}
            className="btn-primary mt-6 w-full sm:w-auto"
          >
            {converting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Convertendo...
              </>
            ) : (
              <>
                <FileDown className="h-4 w-4" />
                Converter {items.length > 0 ? `${items.length} imagem(ns)` : ''} para {FORMAT_LABEL[format]}
              </>
            )}
          </button>
        </section>

        {results.length > 0 && (
          <section className="card-surface border-emerald-300 p-6 dark:border-emerald-500/30">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-semibold text-emerald-600 dark:text-emerald-400">
                  Conversão concluída
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  {results.length} arquivo(s) prontos para download.
                </p>
              </div>
              {results.length > 1 && (
                <button onClick={downloadAll} className="btn-primary shrink-0">
                  <FileDown className="h-4 w-4" />
                  Baixar todos
                </button>
              )}
            </div>
            <ul className="mt-4 divide-y divide-slate-200 dark:divide-white/10">
              {results.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-200">
                      {r.name}
                    </p>
                    <p className="text-xs text-slate-400">{formatBytes(r.blob.size)}</p>
                  </div>
                  <button
                    onClick={() => downloadBlob(r.blob, r.name)}
                    className="btn-secondary shrink-0 px-4 py-2 text-xs"
                  >
                    Baixar
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </ToolPage>
  );
}
