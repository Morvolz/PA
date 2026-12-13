import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import {
  analyzeResidueSystems,
  eulerPhi,
  modPow,
} from '../../utils/numberTheory';

interface ResiduesLabProps {
  preset?: Record<string, number | string>;
}

export function ResiduesLab({ preset }: ResiduesLabProps) {
  const [m, setM] = useState<number>(typeof preset?.m === 'number' ? preset.m : 5);
  const [a, setA] = useState<number>(typeof preset?.a === 'number' ? preset.a : 1);
  const [b, setB] = useState<number>(typeof preset?.b === 'number' ? preset.b : 1);

  useEffect(() => {
    if (!preset) return;
    if (typeof preset.m === 'number') setM(preset.m);
    if (typeof preset.a === 'number') setA(preset.a);
    if (typeof preset.b === 'number') setB(preset.b);
  }, [preset]);

  const safeM = Number.isFinite(m) ? Math.max(2, Math.min(60, Math.trunc(m))) : 5;
  const safeA = Number.isFinite(a) ? Math.trunc(a) : 1;
  const safeB = Number.isFinite(b) ? Math.trunc(b) : 0;

  const analysis = analyzeResidueSystems(safeM, safeA, safeB);
  const phiInfo = eulerPhi(safeM);
  const eulerCheck = analysis.gcdAM === 1 ? modPow(safeA, phiInfo.phi, safeM) : null;

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-lg font-bold text-slate-900">
          Системы вычетов (ax + b vs ax) и функция Эйлера (Вопросы 1, 5, 6, 7)
        </h2>
        <p className="text-sm text-slate-600">
          Наглядно проверяйте, почему ax + b сохраняет ПСВ при (a, m) = 1, но разрушает приведённую систему ℤₘ*.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-4 rounded-lg border border-slate-200 bg-slate-50/70 p-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="res-m" className="block text-xs font-medium text-slate-600">
                Модуль m (2..60)
              </label>
              <input
                id="res-m"
                type="number"
                min={2}
                max={60}
                value={m}
                onChange={(e) => setM(Number(e.target.value))}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="res-a" className="block text-xs font-medium text-slate-600">
                Множитель a
              </label>
              <input
                id="res-a"
                type="number"
                value={a}
                onChange={(e) => setA(Number(e.target.value))}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="res-b" className="block text-xs font-medium text-slate-600">
                Сдвиг b
              </label>
              <input
                id="res-b"
                type="number"
                value={b}
                onChange={(e) => setB(Number(e.target.value))}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setM(5);
                setA(1);
                setB(1);
              }}
              className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
            >
              Ловушка x+1 (mod 5)
            </button>
            <button
              type="button"
              onClick={() => {
                setM(12);
                setA(5);
                setB(1);
              }}
              className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
            >
              5x+1 (mod 12)
            </button>
            <button
              type="button"
              onClick={() => {
                setM(6);
                setA(2);
                setB(1);
              }}
              className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
            >
              (a,m)&gt;1: 2x+1 (mod 6)
            </button>
          </div>

          <div className="rounded-md border border-slate-200 bg-white p-3 space-y-2 text-xs">
            <div className="font-semibold text-slate-900">
              Функция Эйлера φ({safeM}) = <span className="font-mono text-sky-700">{phiInfo.phi}</span>
            </div>
            <div className="font-mono text-slate-600">
              {safeM} = {phiInfo.factors.map((f) => `${f.p}^${f.exp}`).join(' · ')}
            </div>
            <div className="font-mono text-slate-600">
              φ({safeM}) = {phiInfo.factors.map((f) => `${f.p}^(${f.exp}−1)·(${f.p}−1)`).join(' · ')} = {phiInfo.phi}
            </div>
            <div className="border-t border-slate-100 pt-2">
              {analysis.gcdAM === 1 ? (
                <span className="text-emerald-800 font-mono">
                  Теорема Эйлера: {safeA}^{phiInfo.phi} ≡ {eulerCheck} (mod {safeM})
                </span>
              ) : (
                <span className="text-amber-800">
                  НОД({safeA}, {safeM}) = {analysis.gcdAM} &gt; 1 — теорема Эйлера неприменима!
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-4">
          {/* Status summary cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div
              className={`rounded-lg border p-3.5 ${
                analysis.fullIsCompleteSystem
                  ? 'border-emerald-200 bg-emerald-50/60'
                  : 'border-rose-200 bg-rose-50/60'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold">
                {analysis.fullIsCompleteSystem ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-rose-700" aria-hidden="true" />
                )}
                <span>ax + b на ПСВ</span>
              </div>
              <p className="mt-1 text-xs text-slate-700">
                {analysis.fullIsCompleteSystem
                  ? 'Даёт полную систему вычетов (все классы различны).'
                  : `НЕ ПСВ: НОД(${safeA}, ${safeM}) = ${analysis.gcdAM} > 1, склейка классов!`}
              </p>
            </div>

            <div
              className={`rounded-lg border p-3.5 ${
                analysis.reducedWithShiftIsValid
                  ? 'border-emerald-200 bg-emerald-50/60'
                  : 'border-rose-200 bg-rose-50/60'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold">
                {analysis.reducedWithShiftIsValid ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-rose-700" aria-hidden="true" />
                )}
                <span>ax + b на ℤₘ*</span>
              </div>
              <p className="mt-1 text-xs text-slate-700">
                {analysis.reducedWithShiftIsValid
                  ? 'Осталось в ℤₘ* (только при b ≡ 0 mod m или тривиальном m=2).'
                  : 'ЛОМАЕТ ℤₘ*: появляются значения, не взаимно простые с m!'}
              </p>
            </div>

            <div
              className={`rounded-lg border p-3.5 ${
                analysis.reducedWithoutShiftIsValid
                  ? 'border-emerald-200 bg-emerald-50/60'
                  : 'border-rose-200 bg-rose-50/60'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold">
                {analysis.reducedWithoutShiftIsValid ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-rose-700" aria-hidden="true" />
                )}
                <span>ax (без b) на ℤₘ*</span>
              </div>
              <p className="mt-1 text-xs text-slate-700">
                {analysis.reducedWithoutShiftIsValid
                  ? 'Корректно переставляет приведённую систему ℤₘ*!'
                  : `Не ℤₘ*, т.к. НОД(${safeA}, ${safeM}) = ${analysis.gcdAM} > 1.`}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Полная система ℤ_{safeM} → {safeA}x + {safeB}
              </h4>
              <div className="mt-3 flex flex-wrap gap-1.5 font-mono text-xs tabular-nums">
                {analysis.fullTransformed.map((item) => {
                  const isDup = analysis.fullCollisions.includes(item.y);
                  return (
                    <span
                      key={item.x}
                      className={`rounded border px-2 py-1 ${
                        isDup
                          ? 'border-rose-300 bg-rose-50 text-rose-900'
                          : 'border-slate-200 bg-slate-50 text-slate-800'
                      }`}
                    >
                      {item.x}→{item.y}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Приведённая ℤ_{safeM}* → {safeA}x + {safeB} vs {safeA}x
              </h4>
              <div className="mt-3 space-y-2">
                <div className="text-xs text-slate-500">Со сдвигом ({safeA}x + {safeB}):</div>
                <div className="flex flex-wrap gap-1.5 font-mono text-xs tabular-nums">
                  {analysis.reducedWithShift.map((item) => (
                    <span
                      key={item.x}
                      className={`rounded border px-2 py-1 ${
                        item.inReduced
                          ? 'border-slate-200 bg-slate-50 text-slate-800'
                          : 'border-rose-300 bg-rose-50 font-semibold text-rose-900'
                      }`}
                    >
                      {item.x}→{item.y}
                      {!item.inReduced ? ' ✕' : ''}
                    </span>
                  ))}
                </div>

                <div className="pt-2 text-xs text-slate-500">Без сдвига ({safeA}x):</div>
                <div className="flex flex-wrap gap-1.5 font-mono text-xs tabular-nums">
                  {analysis.reducedWithoutShift.map((item) => (
                    <span
                      key={item.x}
                      className={`rounded border px-2 py-1 ${
                        item.inReduced
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                          : 'border-rose-300 bg-rose-50 text-rose-900'
                      }`}
                    >
                      {item.x}→{item.y}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
