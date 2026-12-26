import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Download, QrCode as QrIcon } from 'lucide-react';
import ToolPage from '@/components/ToolPage';
import ErrorBanner from '@/components/ErrorBanner';
import { downloadBlob } from '@/lib/utils';

export default function QrGenerator() {
  const [text, setText] = useState('');
  const [fgColor, setFgColor] = useState('#0b0d16');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [size, setSize] = useState(512);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!text.trim()) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    QRCode.toCanvas(
      canvas,
      text,
      {
        width: size,
        margin: 2,
        color: { dark: fgColor, light: bgColor },
        errorCorrectionLevel: 'M',
      },
      (err) => {
        if (err) {
          setError('Não foi possível gerar o QR Code com esse conteúdo. Tente um texto mais curto.');
          console.error(err);
        } else {
          setError(null);
        }
      },
    );
  }, [text, fgColor, bgColor, size]);

  const download = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, 'qrcode-toolbox.png');
    }, 'image/png');
  };

  const hasContent = text.trim().length > 0;

  return (
    <ToolPage
      title="Gerador de QR Code"
      description="Crie QR Codes para links e textos com cores e tamanho personalizados, prévia em tempo real e download em PNG."
    >
      <div className="grid gap-6 md:grid-cols-2">
        <section className="card-surface space-y-5 p-6">
          <ErrorBanner message={error} onDismiss={() => setError(null)} />
          <div>
            <label htmlFor="qr-text" className="field-label">
              Link ou texto
            </label>
            <textarea
              id="qr-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="https://exemplo.com.br ou qualquer texto"
              rows={4}
              className="field-input resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="qr-fg" className="field-label">
                Cor do código
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="qr-fg"
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="h-10 w-14 cursor-pointer rounded-lg border border-slate-300 bg-transparent dark:border-white/15"
                />
                <span className="text-sm text-slate-500 dark:text-slate-400">{fgColor}</span>
              </div>
            </div>
            <div>
              <label htmlFor="qr-bg" className="field-label">
                Cor de fundo
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="qr-bg"
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-10 w-14 cursor-pointer rounded-lg border border-slate-300 bg-transparent dark:border-white/15"
                />
                <span className="text-sm text-slate-500 dark:text-slate-400">{bgColor}</span>
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="qr-size" className="field-label">
              Tamanho: {size} × {size} px
            </label>
            <input
              id="qr-size"
              type="range"
              min={128}
              max={1024}
              step={32}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </div>

          <button onClick={download} disabled={!hasContent} className="btn-primary w-full">
            <Download className="h-4 w-4" />
            Baixar PNG
          </button>
        </section>

        <section className="card-surface flex flex-col items-center justify-center p-6">
          {hasContent ? (
            <div className="rounded-2xl bg-white p-4 shadow-lg">
              <canvas ref={canvasRef} className="h-auto w-full max-w-xs" />
            </div>
          ) : (
            <div className="flex flex-col items-center py-20 text-center">
              <QrIcon className="h-16 w-16 text-slate-300 dark:text-slate-600" />
              <p className="mt-4 max-w-56 text-sm text-slate-500 dark:text-slate-400">
                Digite um link ou texto para ver a prévia do QR Code em tempo real.
              </p>
            </div>
          )}
          {hasContent && (
            <p className="mt-4 max-w-xs break-all text-center text-xs text-slate-400">
              Prévia em tempo real · o QR Code é gerado no seu navegador
            </p>
          )}
        </section>
      </div>
    </ToolPage>
  );
}
