import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import {
  solvePolynomialModM,
  solvePowerCongruence,
} from '../../utils/numberTheory';

interface PolyDlogLabProps {
  preset?: Record<string, number | string>;
}

export function PolyDlogLab({ preset }: PolyDlogLabProps) {
  const [polyText, setPolyText] = useState<string>(
    typeof preset?.polyCoeffs === 'string' ? preset.polyCoeffs : '-1, 0, 1'
  );
  const [polyM, setPolyM] = useState<number>(typeof preset?.polyM === 'number' ? preset.polyM : 8);

  const [powN, setPowN] = useState<number>(typeof preset?.powN === 'number' ? preset.powN : 3);
  const [powA, setPowA] = useState<number>(typeof preset?.powA === 'number' ? preset.powA : 6);
  const [powM, setPowM] = useState<number>(typeof preset?.powM === 'number' ? preset.powM : 7);

  useEffect(() => {
    if (!preset) return;
    if (typeof preset.polyCoeffs === 'string') setPolyText(preset.polyCoeffs);
    if (typeof preset.polyM === 'number') setPolyM(preset.polyM);
    if (typeof preset.powN === 'number') setPowN(preset.powN);
    if (typeof preset.powA === 'number') setPowA(preset.powA);
    if (typeof preset.powM === 'number') setPowM(preset.powM);
  }, [preset]);

  const parsedCoeffs = polyText
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((v) => Number.isFinite(v));
  const coeffs = parsedCoeffs.length > 0 ? parsedCoeffs : [-1, 0, 1];
  const safePolyM = Number.isFinite(polyM) ? Math.max(2, Math.min(500, Math.trunc(polyM))) : 8;
  const polyRes = solvePolynomialModM(coeffs, safePolyM);

  const safePowM = Number.isFinite(powM) ? Math.max(2, Math.min(100, Math.trunc(powM))) : 7;
  const safePowN = Number.isFinite(powN) ? Math.max(1, Math.min(100, Math.trunc(powN))) : 3;
  const safePowA = Number.isFinite(powA) ? Math.trunc(powA) : 6;
  const powRes = solvePowerCongruence(safePowN, safePowA, safePowM);

  const formatPoly = (arr: number[]) => {
    const terms: string[] = [];
    for (let i = arr.length - 1; i >= 0; i--) {
      if (arr[i] === 0) continue;
      if (i === 0) terms.push(`${arr[i]}`);
      else if (i === 1) terms.push(`${arr[i] === 1 ? '' : arr[i]}x`);
      else terms.push(`${arr[i] === 1 ? '' : arr[i]}x^${i}`);
    }
    return terms.length > 0 ? terms.join(' + ').replace(/\+ -/g, '− ') : '0';
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-lg font-bold text-slate-900">
          Полиномиальные сравнения, xⁿ ≡ a (mod m) и дискретный логарифм (Вопросы 17–19)
        </h2>
        <p className="text-sm text-slate-600">
          Сравнивайте число корней многочлена по простому и составному модулю и решайте xⁿ ≡ a (mod m) через индексы.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Polynomial congruences */}
        <div className="lg:col-span-6 rounded-lg border border-slate-200 bg-white p-4 space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            1. Полиномиальное сравнение f(x) ≡ 0 (mod m)
          </h3>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="poly-coeffs" className="block text-xs font-medium text-slate-600">
                Коэффициенты c₀, c₁, c₂, ... (от младшей степени к старшей)
              </label>
              <input
                id="poly-coeffs"
                type="text"
                value={polyText}
                onChange={(e) => setPolyText(e.target.value)}
                className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-sm"
              />
            </div>
            <div>
              <label htmlFor="poly-m" className="block text-xs font-medium text-slate-600">
                Модуль m
              </label>
              <input
                id="poly-m"
                type="number"
                min={2}
                max={500}
                value={polyM}
                onChange={(e) => setPolyM(Number(e.target.value))}
                className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setPolyText('-1, 0, 1');
                setPolyM(8);
              }}
              className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
            >
              x² − 1 ≡ 0 (mod 8) · 4 корня!
            </button>
            <button
              type="button"
              onClick={() => {
                setPolyText('-1, 0, 1');
                setPolyM(15);
              }}
              className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
            >
              x² − 1 ≡ 0 (mod 15) · T₁·T₂
            </button>
            <button
              type="button"
              onClick={() => {
                setPolyText('-1, 0, 1');
                setPolyM(7);
              }}
              className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
            >
              x² − 1 ≡ 0 (mod 7) · ≤ deg
            </button>
          </div>

          <div
            className={`rounded border p-3 ${
              polyRes.exceedsDegree
                ? 'border-amber-300 bg-amber-50/70'
                : 'border-slate-200 bg-slate-50'
            }`}
          >
            <div className="font-mono text-sm font-semibold text-slate-900">
              {formatPoly(coeffs)} ≡ 0 (mod {safePolyM}) · deg = {polyRes.degree}
            </div>
            <div className="mt-1 text-xs text-slate-800">
              Найдено корней: <span className="font-mono font-bold">{polyRes.roots.length}</span>{' '}
              → &#123;{polyRes.roots.slice(0, 24).join(', ')}
              {polyRes.roots.length > 24 ? ', ...' : ''}&#125;
            </div>
            {polyRes.exceedsDegree && (
              <div className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Корней ({polyRes.roots.length}) БОЛЬШЕ степени многочлена ({polyRes.degree}), т.к. модуль составной!</span>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-slate-700">
              Разложение по примарным модулям (T = ∏ Tᵢ):
            </div>
            <div className="space-y-1 font-mono text-xs">
              {polyRes.primePowerBreakdown.map((b) => (
                <div key={b.modPow} className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5">
                  mod {b.p}^{b.exp} ({b.modPow}): {b.count} реш. &#123;{b.roots.join(', ')}&#125;
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* x^n ≡ a (mod m) & Discrete Log */}
        <div className="lg:col-span-6 rounded-lg border border-slate-200 bg-white p-4 space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            2. Степенное сравнение xⁿ ≡ a (mod m) и дискретный логарифм
          </h3>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label htmlFor="pow-n" className="block text-xs font-medium text-slate-600">
                Степень n
              </label>
              <input
                id="pow-n"
                type="number"
                min={1}
                max={100}
                value={powN}
                onChange={(e) => setPowN(Number(e.target.value))}
                className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="pow-a" className="block text-xs font-medium text-slate-600">
                Правая часть a
              </label>
              <input
                id="pow-a"
                type="number"
                value={powA}
                onChange={(e) => setPowA(Number(e.target.value))}
                className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="pow-m" className="block text-xs font-medium text-slate-600">
                Модуль m
              </label>
              <input
                id="pow-m"
                type="number"
                min={2}
                max={100}
                value={powM}
                onChange={(e) => setPowM(Number(e.target.value))}
                className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setPowN(3);
                setPowA(6);
                setPowM(7);
              }}
              className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
            >
              x³ ≡ 6 (mod 7) · d=3 реш.
            </button>
            <button
              type="button"
              onClick={() => {
                setPowN(3);
                setPowA(5);
                setPowM(7);
              }}
              className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
            >
              x³ ≡ 5 (mod 7) · 0 реш.
            </button>
            <button
              type="button"
              onClick={() => {
                setPowN(2);
                setPowA(4);
                setPowM(11);
              }}
              className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
            >
              x² ≡ 4 (mod 11)
            </button>
          </div>

          <div
            className={`rounded border p-3 ${
              powRes.solvable
                ? 'border-emerald-200 bg-emerald-50/60'
                : 'border-rose-200 bg-rose-50/60'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-bold">
              {powRes.solvable ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-rose-700" aria-hidden="true" />
              )}
              <span>
                x^{safePowN} ≡ {powRes.a} (mod {safePowM}):{' '}
                {powRes.solvable ? `x ∈ {${powRes.solutions.join(', ')}}` : 'НЕТ РЕШЕНИЙ'}
              </span>
            </div>

            {powRes.hasPrimitiveRoot && powRes.gcdAM === 1 && powRes.primitiveRoot !== null ? (
              <div className="mt-2 space-y-1 font-mono text-xs text-slate-800">
                <div>Первообразный корень g = {powRes.primitiveRoot}, φ({safePowM}) = {powRes.phiM}</div>
                <div>Индексное сравнение: {powRes.indexEquationText}</div>
                <div>
                  d = НОД({safePowN}, {powRes.phiM}) = {powRes.d}; критерий a^(φ/d) ≡ 1:{' '}
                  {powRes.eulerCheckPassed ? 'выполнен ✓ (d решений)' : 'НЕ выполнен ✕ (0 решений)'}
                </div>
              </div>
            ) : (
              <p className="mt-1.5 text-xs text-slate-700">
                {powRes.gcdAM !== 1
                  ? `НОД(${powRes.a}, ${safePowM}) = ${powRes.gcdAM} > 1: решения найдены перебором по примарным делителям.`
                  : `По mod ${safePowM} нет единого первообразного корня; используется система индексов по примарным компонентам.`}
              </p>
            )}
          </div>

          {powRes.discreteLogTable.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-slate-700 mb-1.5">
                Таблица дискретных логарифмов по основанию g = {powRes.primitiveRoot}:
              </div>
              <div className="flex flex-wrap gap-1.5 font-mono text-xs tabular-nums">
                {powRes.discreteLogTable.slice(0, 28).map((item) => (
                  <span
                    key={item.x}
                    className={`rounded border px-2 py-0.5 ${
                      item.x === powRes.a
                        ? 'border-sky-400 bg-sky-50 font-bold text-sky-900'
                        : 'border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                  >
                    ind({item.x})={item.ind}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
