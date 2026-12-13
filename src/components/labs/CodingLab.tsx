import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import {
  analyzeBinarySystematicCode,
  analyzeCyclicCodeF2,
  formatPolyF2,
} from '../../utils/cryptoCoding';

interface CodingLabProps {
  preset?: Record<string, number | string>;
}

type CodingMode = 'linear_code' | 'cyclic_code';

const DEFAULT_HAMMING_P = [
  [1, 0, 1],
  [1, 1, 1],
  [1, 1, 0],
  [0, 1, 1],
];

const CODE_6_3_P = [
  [1, 1, 0],
  [1, 0, 1],
  [0, 1, 1],
];

function parseBits(raw: string, fallback: number[]): number[] {
  const clean = raw.replace(/[^01]/g, '').split('').map(Number);
  return clean.length > 0 ? clean : fallback;
}

export function CodingLab({ preset }: CodingLabProps) {
  const [mode, setMode] = useState<CodingMode>(
    preset?.mode === 'cyclic_code' ? 'cyclic_code' : 'linear_code'
  );

  // Linear code state
  const [matrixP, setMatrixP] = useState<number[][]>(DEFAULT_HAMMING_P);
  const [messageBits, setMessageBits] = useState<number[]>([1, 1, 0, 0]);
  const [errorMask, setErrorMask] = useState<number[]>([0, 0, 0, 1, 0, 0, 0]);

  // Cyclic code state
  const [cyclicN, setCyclicN] = useState<number>(7);
  const [gBitsText, setGBitsText] = useState<string>('1101'); // 1 + x + x^3
  const [mBitsText, setMBitsText] = useState<string>('1011');

  useEffect(() => {
    if (!preset) return;
    if (preset.mode === 'linear_code' || preset.mode === 'cyclic_code') {
      setMode(preset.mode);
    }
  }, [preset]);

  const linearRes = analyzeBinarySystematicCode(matrixP, messageBits, errorMask);
  const gCoeffs = parseBits(gBitsText, [1, 1, 0, 1]);
  const mCoeffs = parseBits(mBitsText, [1, 0, 1, 1]);
  const cyclicRes = analyzeCyclicCodeF2(cyclicN, gCoeffs, mCoeffs);

  const toggleMatrixCell = (rIdx: number, cIdx: number) => {
    setMatrixP((prev) =>
      prev.map((row, r) => row.map((val, c) => (r === rIdx && c === cIdx ? val ^ 1 : val)))
    );
  };

  const toggleMsgBit = (idx: number) => {
    setMessageBits((prev) => {
      const next = [...prev];
      while (next.length <= idx) next.push(0);
      next[idx] ^= 1;
      return next;
    });
  };

  const toggleErrorBit = (idx: number) => {
    setErrorMask((prev) => {
      const next = Array.from({ length: linearRes.n }, (_, i) => prev[i] ?? 0);
      next[idx] ^= 1;
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Линейные и циклические коды над 𝔽₂ (Вопросы 29–31)
          </h2>
          <p className="text-sm text-slate-600">
            Переход G = [E_k | P] ↔ H = [P^T | E_r], проверка ортогональности, синдромное декодирование и циклические многочлены g(x), h(x).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode('linear_code')}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              mode === 'linear_code'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Линейный код: G ↔ H и синдром
          </button>
          <button
            type="button"
            onClick={() => setMode('cyclic_code')}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              mode === 'cyclic_code'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Циклический код: g(x) → h(x), G, H
          </button>
        </div>
      </div>

      {mode === 'linear_code' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setMatrixP(DEFAULT_HAMMING_P);
                setMessageBits([1, 1, 0, 0]);
                setErrorMask([0, 0, 0, 1, 0, 0, 0]);
              }}
              className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
            >
              Учебник с. 110–111: Хэмминг (7, 4, 3)
            </button>
            <button
              type="button"
              onClick={() => {
                setMatrixP(CODE_6_3_P);
                setMessageBits([1, 0, 1]);
                setErrorMask([0, 1, 0, 0, 0, 0]);
              }}
              className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
            >
              Код (6, 3, 3) с P (3×3)
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  1. Проверочный блок P ({linearRes.k} × {linearRes.r}) — кликните по битам
                </div>
                <div className="inline-grid gap-1.5" style={{ gridTemplateColumns: `repeat(${linearRes.r}, minmax(0, 1fr))` }}>
                  {matrixP.map((row, rIdx) =>
                    row.map((val, cIdx) => (
                      <button
                        key={`${rIdx}-${cIdx}`}
                        type="button"
                        aria-label={`P[${rIdx + 1},${cIdx + 1}] = ${val}`}
                        onClick={() => toggleMatrixCell(rIdx, cIdx)}
                        className={`h-8 w-8 rounded border font-mono text-sm font-bold transition-colors ${
                          val === 1
                            ? 'border-sky-600 bg-sky-600 text-white'
                            : 'border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {val}
                      </button>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  2. Сообщение m (k = {linearRes.k}) и вектор ошибки e (n = {linearRes.n})
                </div>
                <div>
                  <div className="text-xs text-slate-500 mb-1">Информационные биты m:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {linearRes.message.map((bit, idx) => (
                      <button
                        key={idx}
                        type="button"
                        aria-label={`Бит сообщения ${idx + 1}: ${bit}`}
                        onClick={() => toggleMsgBit(idx)}
                        className={`h-8 w-8 rounded border font-mono text-sm font-bold ${
                          bit === 1
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-slate-300 bg-slate-50 text-slate-700'
                        }`}
                      >
                        {bit}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs text-slate-500 mb-1">
                    Вектор ошибки канала e (нажмите, чтобы внести ошибку в позицию):
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {Array.from({ length: linearRes.n }, (_, idx) => errorMask[idx] ?? 0).map((bit, idx) => (
                      <button
                        key={idx}
                        type="button"
                        aria-label={`Ошибка в позиции ${idx + 1}: ${bit}`}
                        onClick={() => toggleErrorBit(idx)}
                        className={`h-8 w-8 rounded border font-mono text-sm font-bold ${
                          bit === 1
                            ? 'border-rose-600 bg-rose-600 text-white'
                            : 'border-slate-300 bg-slate-50 text-slate-700'
                        }`}
                      >
                        {bit}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900">
                    Параметры: [{linearRes.n}, {linearRes.k}, {linearRes.minDistance}]₂ · R = {linearRes.k}/{linearRes.n} · исправляет t ={' '}
                    {Math.floor((linearRes.minDistance - 1) / 2)} ош.
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    G · H^T = 0 {linearRes.orthogonalityZero ? '✓' : '✕'}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 pt-2 font-mono text-xs">
                  <div className="rounded border border-slate-200 bg-white p-3">
                    <div className="font-bold text-slate-700 mb-1">G = [ E_{linearRes.k} | P ]:</div>
                    {linearRes.G.map((row, idx) => (
                      <div key={idx}>{row.join(' ')}</div>
                    ))}
                  </div>
                  <div className="rounded border border-slate-200 bg-white p-3">
                    <div className="font-bold text-slate-700 mb-1">H = [ P^T | E_{linearRes.r} ]:</div>
                    {linearRes.H.map((row, idx) => (
                      <div key={idx}>{row.join(' ')}</div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-4 font-mono text-xs sm:text-sm space-y-1.5">
                <div>Кодовое слово c = m·G: &nbsp;[{linearRes.codeword.join(' ')}]</div>
                <div>Принятое слово r = c⊕e: &nbsp;[{linearRes.received.join(' ')}]</div>
                <div className="font-bold text-sky-900">
                  Синдром s = H·r^T: &nbsp;[{linearRes.syndrome.join(' ')}]
                </div>
                {linearRes.syndrome.every((b) => b === 0) ? (
                  <div className="text-emerald-800 font-semibold">Синдром нулевой — ошибок не обнаружено.</div>
                ) : linearRes.detectedErrorPos !== null ? (
                  <div className="text-emerald-800 font-semibold">
                    Синдром совпал со столбцом №{linearRes.detectedErrorPos} матрицы H ⇒ исправлено слово [
                    {linearRes.correctedWord.join(' ')}]!
                  </div>
                ) : (
                  <div className="text-amber-800 font-semibold">
                    Обнаружено ≥ 2 ошибок (синдром не совпадает ни с одним одиночным столбцом H).
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {mode === 'cyclic_code' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="cyc-n" className="block text-xs font-medium text-slate-600">
                Длина кода n (3..15)
              </label>
              <input
                id="cyc-n"
                type="number"
                min={3}
                max={15}
                value={cyclicN}
                onChange={(ev) => setCyclicN(Number(ev.target.value))}
                className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="cyc-g" className="block text-xs font-medium text-slate-600">
                Биты g(x) (от c₀ к c_deg)
              </label>
              <input
                id="cyc-g"
                type="text"
                value={gBitsText}
                onChange={(ev) => setGBitsText(ev.target.value)}
                className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-sm"
              />
            </div>
            <div>
              <label htmlFor="cyc-m" className="block text-xs font-medium text-slate-600">
                Биты сообщения m(x) (от m₀ к m_{'{k-1}'})
              </label>
              <input
                id="cyc-m"
                type="text"
                value={mBitsText}
                onChange={(ev) => setMBitsText(ev.target.value)}
                className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setCyclicN(7);
                setGBitsText('1101');
                setMBitsText('1011');
              }}
              className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
            >
              n=7, g(x) = 1 + x + x³
            </button>
            <button
              type="button"
              onClick={() => {
                setCyclicN(7);
                setGBitsText('11101');
                setMBitsText('101');
              }}
              className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
            >
              n=7, g(x) = 1 + x + x² + x⁴ (дуальный код)
            </button>
            <button
              type="button"
              onClick={() => {
                setCyclicN(7);
                setGBitsText('101');
                setMBitsText('10110');
              }}
              className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
            >
              Неделимое g(x) = 1 + x² (проверка ошибки!)
            </button>
          </div>

          {!cyclicRes.valid ? (
            <div className="flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
              <span>{cyclicRes.error}</span>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-4 font-mono text-xs sm:text-sm space-y-1">
                <div className="font-bold text-slate-900">
                  g(x) = {formatPolyF2(cyclicRes.gCoeffs)} делит x^{cyclicRes.n} + 1 ✓ · k = {cyclicRes.k}
                </div>
                <div className="font-bold text-sky-900">
                  Проверочный h(x) = (x^{cyclicRes.n} + 1) / g(x) = {formatPolyF2(cyclicRes.hCoeffs)}
                </div>
                <div>Проверка ортогональности G · H^T = 0: {cyclicRes.orthogonalityZero ? 'выполнено ✓' : 'ошибка'}</div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 font-mono text-xs">
                <div className="rounded border border-slate-200 bg-white p-3">
                  <div className="font-bold text-slate-700 mb-1">
                    Порождающая G (прямые сдвиги g(x)):
                  </div>
                  {cyclicRes.G.map((row, idx) => (
                    <div key={idx}>{row.join(' ')}</div>
                  ))}
                </div>
                <div className="rounded border border-slate-200 bg-white p-3">
                  <div className="font-bold text-slate-700 mb-1">
                    Проверочная H (сдвиги ОБРАТНОГО h*(x)):
                  </div>
                  {cyclicRes.H.map((row, idx) => (
                    <div key={idx}>{row.join(' ')}</div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs sm:text-sm space-y-1.5">
                <div>Несистематическое c(x) = m(x)·g(x): [{cyclicRes.nonSystematicCodeword.join(' ')}]</div>
                <div>
                  Остаток r(x) = x^{cyclicRes.degG}·m(x) mod g(x): {formatPolyF2(cyclicRes.remainderR)} ([
                  {cyclicRes.remainderR.join(' ')}])
                </div>
                <div className="font-bold text-slate-900">
                  Систематическое слово [r | m]: [{cyclicRes.systematicCodeword.join(' ')}] (делится на g(x) без остатка ✓)
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
