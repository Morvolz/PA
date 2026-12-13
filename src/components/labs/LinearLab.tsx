import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import {
  solveLinearCongruence,
  solveLinearSystem,
  type CongruenceEquation,
} from '../../utils/numberTheory';

interface LinearLabProps {
  preset?: Record<string, number | string>;
}

export function LinearLab({ preset }: LinearLabProps) {
  const [subMode, setSubMode] = useState<'single' | 'system'>(
    preset?.mode === 'system' ? 'system' : 'single'
  );
  const [a, setA] = useState<number>(typeof preset?.a === 'number' ? preset.a : 7);
  const [b, setB] = useState<number>(typeof preset?.b === 'number' ? preset.b : 16);
  const [m, setM] = useState<number>(typeof preset?.m === 'number' ? preset.m : 18);

  const [equations, setEquations] = useState<CongruenceEquation[]>([
    { a: 1, b: 2, m: 3 },
    { a: 1, b: 3, m: 5 },
    { a: 1, b: 2, m: 7 },
  ]);

  useEffect(() => {
    if (!preset) return;
    if (preset.mode === 'system') {
      setSubMode('system');
    } else if (typeof preset.a === 'number' && typeof preset.b === 'number' && typeof preset.m === 'number') {
      setSubMode('single');
      setA(preset.a);
      setB(preset.b);
      setM(preset.m);
    }
  }, [preset]);

  const safeM = Number.isFinite(m) && m >= 1 ? Math.min(10000, Math.trunc(m)) : 18;
  const safeA = Number.isFinite(a) ? Math.trunc(a) : 0;
  const safeB = Number.isFinite(b) ? Math.trunc(b) : 0;
  const singleResult = solveLinearCongruence(safeA, safeB, safeM);
  const systemResult = solveLinearSystem(equations);

  const updateEq = (idx: number, field: keyof CongruenceEquation, value: number) => {
    setEquations((prev) =>
      prev.map((eq, i) => (i === idx ? { ...eq, [field]: Number.isFinite(value) ? Math.trunc(value) : 1 } : eq))
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Линейные сравнения и системы (Вопросы 2, 3, 4)
          </h2>
          <p className="text-sm text-slate-600">
            Сравните решение расширенным алгоритмом Евклида, методом «смекалочки» и КТО для систем.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubMode('single')}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              subMode === 'single'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Одно сравнение ax ≡ b (mod m)
          </button>
          <button
            type="button"
            onClick={() => setSubMode('system')}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              subMode === 'system'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Система сравнений (КТО)
          </button>
        </div>
      </div>

      {subMode === 'single' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-4 rounded-lg border border-slate-200 bg-slate-50/70 p-4">
            <h3 className="text-sm font-semibold text-slate-900">Параметры сравнения</h3>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="lin-a" className="block text-xs font-medium text-slate-600">
                  a
                </label>
                <input
                  id="lin-a"
                  type="number"
                  value={a}
                  onChange={(e) => setA(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="lin-b" className="block text-xs font-medium text-slate-600">
                  b
                </label>
                <input
                  id="lin-b"
                  type="number"
                  value={b}
                  onChange={(e) => setB(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="lin-m" className="block text-xs font-medium text-slate-600">
                  mod m
                </label>
                <input
                  id="lin-m"
                  type="number"
                  min={1}
                  max={10000}
                  value={m}
                  onChange={(e) => setM(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="rounded-md border border-slate-200 bg-white px-3 py-2.5 font-mono text-base font-semibold text-slate-900 text-center tabular-nums">
              {safeA}x ≡ {safeB} (mod {safeM})
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-medium text-slate-500">Примеры из учебника и зачёта:</div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setA(5);
                    setB(8);
                    setM(12);
                  }}
                  className="rounded border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs text-slate-700 hover:bg-slate-100"
                >
                  5x ≡ 8 (12)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setA(7);
                    setB(16);
                    setM(18);
                  }}
                  className="rounded border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs text-slate-700 hover:bg-slate-100"
                >
                  7x ≡ 16 (18)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setA(6);
                    setB(9);
                    setM(15);
                  }}
                  className="rounded border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs text-slate-700 hover:bg-slate-100"
                >
                  6x ≡ 9 (15) · d=3
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setA(6);
                    setB(10);
                    setM(15);
                  }}
                  className="rounded border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs text-slate-700 hover:bg-slate-100"
                >
                  6x ≡ 10 (15) · 0 реш.
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-4">
            <div
              className={`rounded-lg border p-4 ${
                singleResult.solvable
                  ? 'border-emerald-200 bg-emerald-50/60'
                  : 'border-rose-200 bg-rose-50/60'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-bold">
                {singleResult.solvable ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    <span className="text-emerald-950">
                      РАЗРЕШИМО · d = НОД({safeA}, {safeM}) = {singleResult.d} | {safeB} · Число решений: {singleResult.solutions.length}
                    </span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-4 w-4 text-rose-700" aria-hidden="true" />
                    <span className="text-rose-950">
                      НЕТ РЕШЕНИЙ · d = НОД({safeA}, {safeM}) = {singleResult.d} не делит {safeB}
                    </span>
                  </>
                )}
              </div>
              {singleResult.solvable && (
                <div className="mt-2 font-mono text-sm text-slate-900 tabular-nums">
                  {singleResult.solutions.length <= 24 ? (
                    <>
                      x ∈ &#123;{singleResult.solutions.join(', ')}&#125; (mod {safeM})
                    </>
                  ) : (
                    <>
                      x ≡ {singleResult.reduced?.x0} + {singleResult.reduced?.m1}·t (mod {safeM}), t = 0..{singleResult.d - 1}
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-white p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-sky-800">
                  Способ 1 · «Смекалочкой»
                </h4>
                <ol className="mt-2.5 space-y-2 text-sm text-slate-700">
                  {singleResult.cleverSteps.map((step, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="font-mono text-xs text-slate-400">{i + 1}.</span>
                      <span className="font-mono text-xs leading-relaxed text-slate-800">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Способ 2 · Расширенный алгоритм Евклида
                </h4>
                {singleResult.euclidSteps.length > 0 ? (
                  <div className="mt-2.5 space-y-2">
                    <div className="text-xs font-mono text-slate-700 bg-slate-50 rounded border border-slate-200 px-2.5 py-1.5">
                      {safeA}·({singleResult.euclidCoeff.alpha}) + {safeM}·({singleResult.euclidCoeff.beta}) = {singleResult.d}
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left font-mono text-xs tabular-nums">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-500">
                            <th className="py-1 pr-2">a</th>
                            <th className="py-1 pr-2">b</th>
                            <th className="py-1 pr-2">q</th>
                            <th className="py-1 pr-2">r</th>
                            <th className="py-1 pr-2">α</th>
                            <th className="py-1">β</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {singleResult.euclidSteps.map((row, idx) => (
                            <tr key={idx}>
                              <td className="py-1 pr-2">{row.a}</td>
                              <td className="py-1 pr-2">{row.b}</td>
                              <td className="py-1 pr-2 text-slate-500">{row.q}</td>
                              <td className="py-1 pr-2 text-slate-500">{row.r}</td>
                              <td className="py-1 pr-2 font-semibold text-sky-700">{row.x}</td>
                              <td className="py-1 text-slate-600">{row.y}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-slate-500">Вырожденный случай (a ≡ 0).</p>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4 rounded-lg border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">Уравнения системы</h3>
              {equations.length < 5 && (
                <button
                  type="button"
                  onClick={() => setEquations((prev) => [...prev, { a: 1, b: 1, m: 11 }])}
                  className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Добавить
                </button>
              )}
            </div>

            <div className="space-y-2.5">
              {equations.map((eq, idx) => (
                <div key={idx} className="flex items-center gap-2 rounded-md border border-slate-200 bg-white p-2">
                  <input
                    type="number"
                    aria-label={`Коэффициент a${idx + 1}`}
                    value={eq.a}
                    onChange={(e) => updateEq(idx, 'a', Number(e.target.value))}
                    className="w-16 rounded border border-slate-200 px-2 py-1 font-mono text-sm tabular-nums"
                  />
                  <span className="font-mono text-xs text-slate-500">x ≡</span>
                  <input
                    type="number"
                    aria-label={`Остаток b${idx + 1}`}
                    value={eq.b}
                    onChange={(e) => updateEq(idx, 'b', Number(e.target.value))}
                    className="w-16 rounded border border-slate-200 px-2 py-1 font-mono text-sm tabular-nums"
                  />
                  <span className="font-mono text-xs text-slate-500">(mod</span>
                  <input
                    type="number"
                    min={1}
                    aria-label={`Модуль m${idx + 1}`}
                    value={eq.m}
                    onChange={(e) => updateEq(idx, 'm', Number(e.target.value))}
                    className="w-16 rounded border border-slate-200 px-2 py-1 font-mono text-sm tabular-nums"
                  />
                  <span className="font-mono text-xs text-slate-500">)</span>
                  {equations.length > 2 && (
                    <button
                      type="button"
                      aria-label={`Удалить уравнение ${idx + 1}`}
                      onClick={() => setEquations((prev) => prev.filter((_, i) => i !== idx))}
                      className="ml-auto rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="text-xs font-medium text-slate-500">Готовые сценарии:</div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setEquations([
                      { a: 1, b: 2, m: 3 },
                      { a: 1, b: 3, m: 5 },
                      { a: 1, b: 2, m: 7 },
                    ])
                  }
                  className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
                >
                  Классика КТО (3, 5, 7)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEquations([
                      { a: 1, b: 3, m: 4 },
                      { a: 1, b: 5, m: 6 },
                    ])
                  }
                  className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
                >
                  Совместная НОК(4,6)=12
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEquations([
                      { a: 1, b: 1, m: 4 },
                      { a: 1, b: 2, m: 2 },
                    ])
                  }
                  className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
                >
                  Противоречие (0 реш.)
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div
              className={`rounded-lg border p-4 ${
                systemResult.solvable
                  ? 'border-emerald-200 bg-emerald-50/60'
                  : 'border-rose-200 bg-rose-50/60'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-bold">
                {systemResult.solvable ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    <span className="text-emerald-950">
                      ЕДИНСТВЕННОЕ РЕШЕНИЕ ПО МОДУЛЮ НОК = {systemResult.modulus}
                    </span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-4 w-4 text-rose-700" aria-hidden="true" />
                    <span className="text-rose-950">СИСТЕМА НЕСОВМЕСТНА (0 РЕШЕНИЙ)</span>
                  </>
                )}
              </div>
              <p className="mt-2 font-mono text-sm text-slate-900">
                {systemResult.solvable
                  ? `x ≡ ${systemResult.solution} (mod ${systemResult.modulus})`
                  : systemResult.errorReason}
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Пошаговое сведение и проверка согласованности
              </h4>
              <ol className="mt-3 space-y-2">
                {systemResult.steps.map((st, idx) => (
                  <li
                    key={idx}
                    className={`rounded border px-3 py-2 font-mono text-xs ${
                      st.contradiction
                        ? 'border-rose-200 bg-rose-50 text-rose-900'
                        : 'border-slate-200 bg-slate-50 text-slate-800'
                    }`}
                  >
                    {st.description}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
