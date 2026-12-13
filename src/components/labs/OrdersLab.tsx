import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import {
  analyzeOrdersAndPrimitiveRoots,
  gcd,
  getElementOrder,
  mod,
  modPow,
} from '../../utils/numberTheory';

interface OrdersLabProps {
  preset?: Record<string, number | string>;
}

export function OrdersLab({ preset }: OrdersLabProps) {
  const [m, setM] = useState<number>(typeof preset?.m === 'number' ? preset.m : 15);
  const [elemA, setElemA] = useState<number>(2);
  const [powD, setPowD] = useState<number>(3);
  const [elemB, setElemB] = useState<number>(4);

  useEffect(() => {
    if (!preset) return;
    if (typeof preset.m === 'number') setM(preset.m);
  }, [preset]);

  const safeM = Number.isFinite(m) ? Math.max(2, Math.min(200, Math.trunc(m))) : 15;
  const info = analyzeOrdersAndPrimitiveRoots(safeM);

  const coprimeChoices = info.elements.map((e) => e.x);
  const validA = coprimeChoices.includes(mod(elemA, safeM)) ? mod(elemA, safeM) : coprimeChoices[0] ?? 1;
  const validB = coprimeChoices.includes(mod(elemB, safeM))
    ? mod(elemB, safeM)
    : coprimeChoices[Math.min(1, coprimeChoices.length - 1)] ?? 1;

  const ordA = getElementOrder(validA, safeM) ?? 1;
  const safeD = Number.isFinite(powD) && powD >= 1 ? Math.trunc(powD) : 1;
  const aPowD = modPow(validA, safeD, safeM);
  const ordAPowD = getElementOrder(aPowD, safeM) ?? 1;
  const ordB = getElementOrder(validB, safeM) ?? 1;
  const ab = mod(validA * validB, safeM);
  const ordAB = getElementOrder(ab, safeM) ?? 1;
  const ordersCoprime = gcd(ordA, ordB) === 1;

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-lg font-bold text-slate-900">
          Первообразные корни, показатели и «№1 из КР» (Вопросы 13–16)
        </h2>
        <p className="text-sm text-slate-600">
          Сравните распределение элементов по порядкам с формулой φ(γ) для модулей с ПК и составных модулей без ПК.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Controls & PR status */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <div>
              <label htmlFor="ord-m" className="block text-xs font-medium text-slate-600">
                Модуль m (2..200)
              </label>
              <input
                id="ord-m"
                type="number"
                min={2}
                max={200}
                value={m}
                onChange={(e) => setM(Number(e.target.value))}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 font-mono text-sm tabular-nums"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setM(15)}
                className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                m=15 (№1 из КР, нет ПК)
              </button>
              <button
                type="button"
                onClick={() => setM(8)}
                className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                m=8 (нет ПК)
              </button>
              <button
                type="button"
                onClick={() => setM(12)}
                className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                m=12 (нет ПК)
              </button>
              <button
                type="button"
                onClick={() => setM(14)}
                className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                m=14 (есть ПК)
              </button>
              <button
                type="button"
                onClick={() => setM(13)}
                className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                m=13 (простое)
              </button>
            </div>

            <div
              className={`rounded-md border p-3 ${
                info.hasPrimitiveRoot
                  ? 'border-emerald-200 bg-emerald-50/70'
                  : 'border-amber-300 bg-amber-50/70'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold">
                {info.hasPrimitiveRoot ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-amber-700" aria-hidden="true" />
                )}
                <span>
                  {info.hasPrimitiveRoot ? 'ПЕРВООБРАЗНЫЕ КОРНИ ЕСТЬ' : 'ПЕРВООБРАЗНЫХ КОРНЕЙ НЕТ'}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-800">{info.primitiveRootReason}</p>
              <div className="mt-2 font-mono text-xs text-slate-700 tabular-nums">
                φ({safeM}) = {info.phi} · макс. порядок λ({safeM}) = {info.lambda}
              </div>
            </div>

            {info.hasPrimitiveRoot && info.smallestPrimitiveRoot !== null && (
              <div className="rounded-md border border-slate-200 bg-white p-3 space-y-2 text-xs">
                <div className="font-semibold text-slate-900">
                  Критерий для g = <span className="font-mono text-sky-700">{info.smallestPrimitiveRoot}</span>:
                </div>
                <ul className="space-y-1 font-mono text-slate-700">
                  {info.criterionChecks.map((c) => (
                    <li key={c.q}>
                      g^({info.phi}/{c.q}) = {info.smallestPrimitiveRoot}^{c.exp} ≡ {c.powerMod} ≢ 1 (mod {safeM}) ✓
                    </li>
                  ))}
                  {info.criterionChecks.length === 0 && <li>φ({safeM}) = 1, тривиальный корень g = 1.</li>}
                </ul>
                <div className="border-t border-slate-100 pt-2">
                  <div className="font-semibold text-slate-800">
                    Все ПК (φ(φ({safeM})) = {info.allPrimitiveRoots.length} шт.):
                  </div>
                  <div className="mt-1 font-mono text-sky-800 break-words">
                    &#123;{info.allPrimitiveRoots.slice(0, 24).join(', ')}
                    {info.allPrimitiveRoots.length > 24 ? ', ...' : ''}&#125;
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Q15 & Q16 calculator */}
          <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Проверка формул ord(aᵈ) и ord(ab) (Вопросы 15–16)
            </h3>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label htmlFor="ord-a" className="block text-[11px] text-slate-600">
                  a ∈ ℤₘ*
                </label>
                <select
                  id="ord-a"
                  value={validA}
                  onChange={(e) => setElemA(Number(e.target.value))}
                  className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs"
                >
                  {coprimeChoices.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="ord-d" className="block text-[11px] text-slate-600">
                  Степень d
                </label>
                <input
                  id="ord-d"
                  type="number"
                  min={1}
                  max={100}
                  value={powD}
                  onChange={(e) => setPowD(Number(e.target.value))}
                  className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="ord-b" className="block text-[11px] text-slate-600">
                  b ∈ ℤₘ*
                </label>
                <select
                  id="ord-b"
                  value={validB}
                  onChange={(e) => setElemB(Number(e.target.value))}
                  className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs"
                >
                  {coprimeChoices.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-1.5 rounded bg-slate-50 p-2.5 font-mono text-xs text-slate-800">
              <div>
                ord({validA}) = {ordA},  a^{safeD} ≡ {aPowD}
              </div>
              <div>
                ord(a^{safeD}) = {ordA} / НОД({ordA}, {safeD}) = <span className="font-bold text-sky-700">{ordAPowD}</span>
              </div>
              <div className="border-t border-slate-200 pt-1.5">
                ord({validB}) = {ordB}; НОД({ordA}, {ordB}) = {gcd(ordA, ordB)}
              </div>
              <div>
                ord({validA}·{validB} ≡ {ab}) = <span className="font-bold text-sky-700">{ordAB}</span>{' '}
                {ordersCoprime ? `(= ${ordA}·${ordB} ✓)` : `(≠ ${ordA}·${ordB}, т.к. (γ,δ)>1)`}
              </div>
            </div>
          </div>
        </div>

        {/* Distribution Table + Element Grid */}
        <div className="lg:col-span-8 space-y-4">
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-bold text-slate-900">
                Сколько элементов имеют показатель γ (факт vs формула φ(γ))
              </h3>
              {!info.hasPrimitiveRoot && (
                <span className="text-xs font-semibold text-amber-800">
                  ▲ Есть расхождения с φ(γ), т.к. по mod {safeM} нет ПК!
                </span>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3">Показатель γ</th>
                    <th className="py-2 pr-3">Фактически в ℤ_{safeM}*</th>
                    <th className="py-2 pr-3">Формула φ(γ)</th>
                    <th className="py-2">Совпадение</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {info.distribution.map((row) => (
                    <tr key={row.d} className={row.matchesPhi ? '' : 'bg-amber-50/70'}>
                      <td className="py-2 pr-3 font-semibold text-slate-900">{row.d}</td>
                      <td className="py-2 pr-3 font-bold text-sky-800">{row.actualCount}</td>
                      <td className="py-2 pr-3 text-slate-600">{row.phiD}</td>
                      <td className="py-2 font-sans">
                        {row.matchesPhi ? (
                          <span className="text-emerald-700 font-medium">✓ совпадает</span>
                        ) : (
                          <span className="text-amber-900 font-semibold">
                            ✕ отличается ({row.actualCount} вместо {row.phiD})
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <h3 className="text-sm font-bold text-slate-900 mb-2">
              Порядок каждого элемента в ℤ_{safeM}* ({info.elements.length} элементов)
            </h3>
            <div className="flex flex-wrap gap-1.5 font-mono text-xs tabular-nums">
              {info.elements.slice(0, 64).map((el) => (
                <div
                  key={el.x}
                  className={`rounded border px-2 py-1 ${
                    el.order === info.phi
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-950 font-semibold'
                      : 'border-slate-200 bg-slate-50 text-slate-800'
                  }`}
                >
                  ord({el.x})={el.order}
                </div>
              ))}
              {info.elements.length > 64 && (
                <span className="text-xs text-slate-500 self-center">
                  ... показано 64 из {info.elements.length}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
