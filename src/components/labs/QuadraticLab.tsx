import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import {
  computeJacobiWithSteps,
  getQuadraticResiduesFast,
  isPrime,
  solveQuadraticModPrime,
} from '../../utils/numberTheory';

interface QuadraticLabProps {
  preset?: Record<string, number | string>;
}

export function QuadraticLab({ preset }: QuadraticLabProps) {
  const [p, setP] = useState<number>(typeof preset?.p === 'number' ? preset.p : 17);
  const [quadA, setQuadA] = useState<number>(typeof preset?.quadA === 'number' ? preset.quadA : 2);
  const [jacA, setJacA] = useState<number>(typeof preset?.jacA === 'number' ? preset.jacA : 2);
  const [jacN, setJacN] = useState<number>(typeof preset?.jacN === 'number' ? preset.jacN : 15);

  useEffect(() => {
    if (!preset) return;
    if (typeof preset.p === 'number') setP(preset.p);
    if (typeof preset.quadA === 'number') setQuadA(preset.quadA);
    if (typeof preset.jacA === 'number') setJacA(preset.jacA);
    if (typeof preset.jacN === 'number') setJacN(preset.jacN);
  }, [preset]);

  const safeP = Number.isFinite(p) ? Math.trunc(p) : 17;
  const validOddPrime = isPrime(safeP) && safeP > 2 && safeP <= 1009;
  const validPrime = isPrime(safeP) && safeP <= 1009;

  const qrFast = validOddPrime ? getQuadraticResiduesFast(safeP) : null;
  const quadSolution = validPrime ? solveQuadraticModPrime(quadA, safeP) : null;

  const safeJacN = Number.isFinite(jacN) ? Math.trunc(jacN) : 15;
  const validJacN = safeJacN >= 3 && safeJacN % 2 === 1 && safeJacN <= 9999;
  const jacobiResult = validJacN ? computeJacobiWithSteps(jacA, safeJacN) : null;

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-lg font-bold text-slate-900">
          Квадратичные вычеты, символ Якоби и Тонелли–Шенкс (Вопросы 8–12)
        </h2>
        <p className="text-sm text-slate-600">
          Быстрый список вычетов квадратами половины системы, пошаговый символ Якоби и решение x² ≡ a (mod p).
        </p>
      </div>

      {/* Part 1: Fast QR & x^2 ≡ a (mod p) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 rounded-lg border border-slate-200 bg-white p-4 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                1. Быстрый список вычетов и x² ≡ a (mod p)
              </h3>
              <p className="text-xs text-slate-500">
                Для p = 4k+3 работает явная формула, для p = 4k+1 — Тонелли–Шенкс.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div>
                <label htmlFor="qr-p" className="block text-[11px] font-medium text-slate-600">
                  Простое p
                </label>
                <input
                  id="qr-p"
                  type="number"
                  value={p}
                  onChange={(e) => setP(Number(e.target.value))}
                  className="w-20 rounded border border-slate-300 px-2 py-1 font-mono text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="qr-a" className="block text-[11px] font-medium text-slate-600">
                  Число a
                </label>
                <input
                  id="qr-a"
                  type="number"
                  value={quadA}
                  onChange={(e) => setQuadA(Number(e.target.value))}
                  className="w-20 rounded border border-slate-300 px-2 py-1 font-mono text-sm tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setP(11);
                setQuadA(3);
              }}
              className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
            >
              p=11 (4k+3), a=3
            </button>
            <button
              type="button"
              onClick={() => {
                setP(17);
                setQuadA(2);
              }}
              className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
            >
              p=17 (4k+1, Тонелли–Шенкс), a=2
            </button>
            <button
              type="button"
              onClick={() => {
                setP(41);
                setQuadA(5);
              }}
              className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
            >
              p=41 (4k+1), a=5
            </button>
          </div>

          {!validPrime ? (
            <div className="rounded border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              Введите простое число p ≤ 1009 (например, 7, 11, 13, 17, 41).
            </div>
          ) : (
            <>
              {qrFast && (
                <div className="rounded border border-slate-200 bg-slate-50 p-3 space-y-2">
                  <div className="text-xs font-semibold text-slate-800">
                    Квадратичные вычеты (возводим k = 1..{(safeP - 1) / 2} в квадрат):
                  </div>
                  {qrFast.squares.length <= 20 ? (
                    <div className="flex flex-wrap gap-1.5 font-mono text-xs tabular-nums">
                      {qrFast.squares.map((sq) => (
                        <span key={sq.k} className="rounded border border-slate-200 bg-white px-2 py-0.5 text-slate-800">
                          {sq.k}²≡{sq.value}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="font-mono text-xs text-slate-700">
                      Всего {qrFast.residues.length} вычетов: {qrFast.residues.slice(0, 12).join(', ')}...
                    </p>
                  )}
                  <div className="text-xs font-mono text-sky-900">
                    Вычеты ({qrFast.residues.length}): &#123;{qrFast.residues.slice(0, 24).join(', ')}
                    {qrFast.residues.length > 24 ? ', ...' : ''}&#125;
                  </div>
                </div>
              )}

              {quadSolution && (
                <div className="space-y-3">
                  <div
                    className={`rounded border p-3 ${
                      quadSolution.solvable
                        ? 'border-emerald-200 bg-emerald-50/60'
                        : 'border-rose-200 bg-rose-50/60'
                    }`}
                  >
                    <div className="text-xs font-bold text-slate-900">
                      Решение x² ≡ {quadA} (mod {safeP}):{' '}
                      {quadSolution.solvable ? `x ∈ {${quadSolution.solutions.join(', ')}}` : 'НЕТ РЕШЕНИЙ (невычет)'}
                    </div>
                    <ul className="mt-1.5 space-y-1 font-mono text-xs text-slate-800">
                      {quadSolution.formulaTrace.map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  </div>

                  {quadSolution.tonelliTrace && (
                    <div className="overflow-x-auto rounded border border-slate-200">
                      <table className="w-full text-left font-mono text-xs tabular-nums">
                        <thead className="bg-slate-50 text-slate-600">
                          <tr>
                            <th className="px-2.5 py-1.5">Шаг</th>
                            <th className="px-2.5 py-1.5">M</th>
                            <th className="px-2.5 py-1.5">c</th>
                            <th className="px-2.5 py-1.5">t</th>
                            <th className="px-2.5 py-1.5">R</th>
                            <th className="px-2.5 py-1.5">Пояснение</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {quadSolution.tonelliTrace.steps.map((st) => (
                            <tr key={st.step}>
                              <td className="px-2.5 py-1.5">{st.step}</td>
                              <td className="px-2.5 py-1.5">{st.M}</td>
                              <td className="px-2.5 py-1.5">{st.c}</td>
                              <td className="px-2.5 py-1.5">{st.t}</td>
                              <td className="px-2.5 py-1.5 font-semibold text-sky-700">{st.R}</td>
                              <td className="px-2.5 py-1.5 font-sans text-slate-600">{st.note}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Part 2: Jacobi step-by-step & Solvability trap */}
        <div className="lg:col-span-6 rounded-lg border border-slate-200 bg-white p-4 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                2. Символ Якоби (a / n) и разрешимость x² ≡ a (mod n)
              </h3>
              <p className="text-xs text-slate-500">
                Пошаговый закон взаимности + проверка реальной разрешимости сравнения.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div>
                <label htmlFor="jac-a" className="block text-[11px] font-medium text-slate-600">
                  Числитель a
                </label>
                <input
                  id="jac-a"
                  type="number"
                  value={jacA}
                  onChange={(e) => setJacA(Number(e.target.value))}
                  className="w-20 rounded border border-slate-300 px-2 py-1 font-mono text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="jac-n" className="block text-[11px] font-medium text-slate-600">
                  Нечётное n ≥ 3
                </label>
                <input
                  id="jac-n"
                  type="number"
                  value={jacN}
                  onChange={(e) => setJacN(Number(e.target.value))}
                  className="w-20 rounded border border-slate-300 px-2 py-1 font-mono text-sm tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setJacA(2);
                setJacN(15);
              }}
              className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
            >
              Ловушка (2/15) = +1
            </button>
            <button
              type="button"
              onClick={() => {
                setJacA(3);
                setJacN(35);
              }}
              className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
            >
              Ловушка (3/35) = +1
            </button>
            <button
              type="button"
              onClick={() => {
                setJacA(19);
                setJacN(35);
              }}
              className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
            >
              (19/35) шаги взаимности
            </button>
            <button
              type="button"
              onClick={() => {
                setJacA(2);
                setJacN(21);
              }}
              className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
            >
              (2/21)
            </button>
          </div>

          {!validJacN ? (
            <div className="rounded border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              Для символа Якоби введите нечётное целое n от 3 до 9999.
            </div>
          ) : (
            jacobiResult && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded border border-sky-200 bg-sky-50/60 p-3">
                    <div className="text-xs text-sky-900 font-semibold">Символ Якоби</div>
                    <div className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
                      ({jacA} / {safeJacN}) = {jacobiResult.value > 0 ? '+1' : jacobiResult.value}
                    </div>
                    <div className="mt-1 font-mono text-[11px] text-slate-600">
                      {jacobiResult.primeBreakdown
                        .map((b) => `(${jacA}/${b.p})${b.exp > 1 ? `^${b.exp}` : ''}=${b.legendre}`)
                        .join(' · ')}
                    </div>
                  </div>

                  <div
                    className={`rounded border p-3 ${
                      jacobiResult.congruenceSolvable
                        ? 'border-emerald-200 bg-emerald-50/60'
                        : jacobiResult.value === 1
                          ? 'border-amber-300 bg-amber-50/70'
                          : 'border-rose-200 bg-rose-50/60'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold">
                      {jacobiResult.congruenceSolvable ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                      ) : (
                        <AlertTriangle
                          className={`h-4 w-4 ${jacobiResult.value === 1 ? 'text-amber-700' : 'text-rose-700'}`}
                          aria-hidden="true"
                        />
                      )}
                      <span>x² ≡ {jacA} (mod {safeJacN})</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-800">
                      {jacobiResult.congruenceSolvable
                        ? `Разрешимо! Корни: {${jacobiResult.congruenceSolutions.slice(0, 8).join(', ')}${
                            jacobiResult.congruenceSolutions.length > 8 ? '...' : ''
                          }}`
                        : jacobiResult.value === 1
                          ? 'НЕ РАЗРЕШИМО, несмотря на Якоби = +1 (чётное число минусов в разложении)!'
                          : 'Не разрешимо (есть −1 среди символов Лежандра).'}
                    </p>
                  </div>
                </div>

                <div className="rounded border border-slate-200 bg-slate-50/70 p-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                    Цепочка вычисления
                  </div>
                  <ol className="space-y-1.5 text-xs">
                    {jacobiResult.steps.map((st, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="font-mono text-slate-400">{idx + 1}.</span>
                        <span className="font-mono font-semibold text-sky-800 shrink-0">
                          {st.sign < 0 ? '−' : '+'}({st.numerator}/{st.denominator})
                        </span>
                        <span className="text-slate-700">— {st.rule}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
