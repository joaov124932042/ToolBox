import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Copy, Check, ShieldCheck, AlertTriangle } from 'lucide-react';
import ToolPage from '@/components/ToolPage';

const LOWER = 'abcdefghijkmnopqrstuvwxyz';
const UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const DIGITS = '23456789';
const SYMBOLS = '!@#$%^&*()-_=+[]{};:,.<>?/~';
// Ambíguos removidos dos conjuntos acima para evitar confusão ao ler a senha.
const AMBIGUOUS = ['l', 'I', '1', 'O', '0'];

function randomInts(count: number): Uint32Array {
  const values = new Uint32Array(count);
  crypto.getRandomValues(values);
  return values;
}

function generate(opts: {
  length: number;
  lower: boolean;
  upper: boolean;
  digits: boolean;
  symbols: boolean;
  avoidAmbiguous: boolean;
}): string {
  const pool = [
    opts.lower && LOWER,
    opts.upper && UPPER,
    opts.digits && DIGITS,
    opts.symbols && SYMBOLS,
  ]
    .filter(Boolean)
    .map((set) => (opts.avoidAmbiguous ? [...(set as string)].filter((c) => !AMBIGUOUS.includes(c)).join('') : (set as string)))
    .join('');

  if (!pool) return '';

  const values = randomInts(opts.length * 2);
  // Rejeição por amostragem: descarta valores fora do múltiplo do pool
  // para não enviesar a distribuição (cada caractere fica igualmente provável).
  const limit = Math.floor(0xffffffff / pool.length) * pool.length;
  const chars: string[] = [];
  for (let i = 0; chars.length < opts.length && i < values.length; i++) {
    if (values[i] < limit) chars.push(pool[values[i] % pool.length]);
  }
  while (chars.length < opts.length) {
    const extra = randomInts(opts.length);
    for (let i = 0; chars.length < opts.length && i < extra.length; i++) {
      if (extra[i] < limit) chars.push(pool[extra[i] % pool.length]);
    }
  }
  return chars.join('');
}

function strength(password: string, kinds: number): { label: string; color: string; pct: number } {
  if (!password) return { label: '', color: 'bg-slate-300', pct: 0 };
  const entropy = password.length * Math.log2(kinds || 1);
  if (entropy < 40) return { label: 'Fraca', color: 'bg-red-500', pct: 25 };
  if (entropy < 60) return { label: 'Média', color: 'bg-amber-500', pct: 50 };
  if (entropy < 80) return { label: 'Forte', color: 'bg-emerald-500', pct: 75 };
  return { label: 'Excelente', color: 'bg-emerald-500', pct: 100 };
}

export default function PasswordGenerator() {
  const [length, setLength] = useState(16);
  const [lower, setLower] = useState(true);
  const [upper, setUpper] = useState(true);
  const [digits, setDigits] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [avoidAmbiguous, setAvoidAmbiguous] = useState(false);
  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const kinds = [lower, upper, digits, symbols].filter(Boolean).length;

  const regenerate = useCallback(() => {
    setError(null);
    if (kinds === 0) {
      setPassword('');
      setError('Selecione pelo menos um tipo de caractere (letras, números ou símbolos).');
      return;
    }
    setPassword(
      generate({ length, lower, upper, digits, symbols, avoidAmbiguous }),
    );
    setCopied(false);
  }, [length, lower, upper, digits, symbols, avoidAmbiguous, kinds]);

  useEffect(() => {
    regenerate();
  }, [regenerate]);

  const copy = async () => {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Não foi possível copiar automaticamente. Selecione a senha e copie manualmente.');
    }
  };

  const s = strength(password, kinds);

  return (
    <ToolPage
      title="Gerador de senhas"
      description="Crie senhas fortes e aleatórias com o tamanho e os caracteres que você quiser. A senha é gerada no seu navegador e nunca é enviada para a internet."
    >
      <div className="grid gap-6 md:grid-cols-[1fr_1fr]">
        <section className="card-surface space-y-5 p-6">
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="pw-length" className="field-label">
                Tamanho da senha
              </label>
              <span className="rounded-lg bg-blue-500/10 px-2.5 py-0.5 text-sm font-bold text-blue-600 dark:text-blue-400">
                {length} caracteres
              </span>
            </div>
            <input
              id="pw-length"
              type="range"
              min={6}
              max={64}
              step={1}
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
            <div className="mt-1 flex justify-between text-xs text-slate-400">
              <span>6</span>
              <span>64</span>
            </div>
          </div>

          <div className="space-y-2.5">
            {(
              [
                ['Letras minúsculas (abc...)', lower, setLower],
                ['Letras maiúsculas (ABC...)', upper, setUpper],
                ['Números (234...)', digits, setDigits],
                ['Símbolos (!@#$...)', symbols, setSymbols],
              ] as const
            ).map(([label, value, setValue]) => (
              <label
                key={label}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5"
              >
                <input
                  type="checkbox"
                  checked={value}
                  onChange={(e) => setValue(e.target.checked)}
                  className="h-4 w-4 accent-blue-600"
                />
                {label}
              </label>
            ))}
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5">
              <input
                type="checkbox"
                checked={avoidAmbiguous}
                onChange={(e) => setAvoidAmbiguous(e.target.checked)}
                className="h-4 w-4 accent-blue-600"
              />
              Evitar caracteres parecidos (l, I, 1, O, 0)
            </label>
          </div>

          <button onClick={regenerate} className="btn-primary w-full" disabled={kinds === 0}>
            <RefreshCw className="h-4 w-4" />
            Gerar nova senha
          </button>
        </section>

        <section className="card-surface flex flex-col justify-center gap-5 p-6">
          <div className="flex items-stretch gap-2">
            <div className="flex min-h-24 flex-1 items-center overflow-hidden rounded-xl border border-slate-300 bg-slate-50 px-4 dark:border-white/15 dark:bg-white/5">
              <p className="w-full break-all font-mono text-lg font-semibold text-slate-900 dark:text-white">
                {password || (
                  <span className="text-sm font-normal text-slate-400">
                    A senha gerada aparecerá aqui
                  </span>
                )}
              </p>
            </div>
            <button
              onClick={copy}
              disabled={!password}
              className="btn-primary w-auto shrink-0 px-4"
              aria-label="Copiar senha"
              title="Copiar senha"
            >
              {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
            </button>
          </div>

          <button
            onClick={copy}
            disabled={!password}
            className="btn-secondary w-full sm:hidden"
          >
            {copied ? 'Senha copiada!' : 'Copiar senha'}
          </button>

          {password && (
            <div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 dark:text-slate-400">Força da senha</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{s.label}</span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${s.color}`}
                  style={{ width: `${s.pct}%` }}
                />
              </div>
            </div>
          )}

          <div className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
            <p className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              A senha é criada com geração aleatória segura do próprio navegador e nunca sai do seu
              dispositivo.
            </p>
            {length < 12 && (
              <p className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                Recomendamos pelo menos 12 caracteres para contas importantes.
              </p>
            )}
          </div>
        </section>
      </div>
    </ToolPage>
  );
}
