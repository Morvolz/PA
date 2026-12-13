import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import {
  analyzeCosets,
  analyzeFiniteFieldElement,
  analyzeQuotientRingFp,
  formatGaussian,
  formatPolyMod,
  gaussianDivide,
  parsePolyInput,
} from '../../utils/algebraStructures';

interface AlgebraLabProps {
  preset?: Record<string, number | string>;
}

type AlgebraSubTab = 'quotient' | 'finite_field' | 'gaussian' | 'cosets';
type CosetMode = 'z_n' | 'z_n_star' | 's3_nonnormal' | 's3_normal';

function safeParsePoly(raw: string, p: number): { ok: true; coeffs: number[] } | { ok: false; error: string } {
  try {
    if (!Number.isInteger(p) || p < 2) {
      return { ok: false, error: 'Основание p должно быть целым простым числом ≥ 2.' };
    }
    return { ok: true, coeffs: parsePolyInput(raw, p) };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Ошибка разбора многочлена.' };
  }
}

export function AlgebraLab({ preset }: AlgebraLabProps) {
  const [subTab, setSubTab] = useState<AlgebraSubTab>('quotient');

  // 1. Quotient ring Z_p[x]/(f)
  const [qrP, setQrP] = useState<number>(19);
  const [qrModStr, setQrModStr] = useState<string>('x^2 + 2x - 5');

  // 2. Finite field F_{p^n} & primitive root
  const [ffP, setFfP] = useState<number>(2);
  const [ffModStr, setFfModStr] = useState<string>('x^2 + x + 1');
  const [ffCandStr, setFfCandStr] = useState<string>('x');

  // 3. Gaussian integers Z[i]
  const [gARe, setGARe] = useState<number>(12);
  const [gAIm, setGAIm] = useState<number>(1);
  const [gBRe, setGBRe] = useState<number>(1);
  const [gBIm, setGBIm] = useState<number>(-2);

  // 4. Subgroups & Cosets
  const [cosetMode, setCosetMode] = useState<CosetMode>('s3_nonnormal');
  const [cosetN, setCosetN] = useState<number>(12);
  const [cosetGen, setCosetGen] = useState<number>(4);

  useEffect(() => {
    if (!preset) return;
    if (
      preset.subTab === 'quotient' ||
      preset.subTab === 'finite_field' ||
      preset.subTab === 'gaussian' ||
      preset.subTab === 'cosets'
    ) {
      setSubTab(preset.subTab);
    }
    if (typeof preset.p === 'number') setQrP(preset.p);
    if (typeof preset.modStr === 'string') setQrModStr(preset.modStr);
    if (typeof preset.ffP === 'number') setFfP(preset.ffP);
    if (typeof preset.ffMod === 'string') setFfModStr(preset.ffMod);
    if (typeof preset.ffCand === 'string') setFfCandStr(preset.ffCand);
    if (typeof preset.gARe === 'number') setGARe(preset.gARe);
    if (typeof preset.gAIm === 'number') setGAIm(preset.gAIm);
    if (typeof preset.gBRe === 'number') setGBRe(preset.gBRe);
    if (typeof preset.gBIm === 'number') setGBIm(preset.gBIm);
    if (
      preset.cosetMode === 'z_n' ||
      preset.cosetMode === 'z_n_star' ||
      preset.cosetMode === 's3_nonnormal' ||
      preset.cosetMode === 's3_normal'
    ) {
      setCosetMode(preset.cosetMode);
    }
    if (typeof preset.n === 'number') setCosetN(preset.n);
    if (typeof preset.gen === 'number') setCosetGen(preset.gen);
  }, [preset]);

  // Computations
  const parsedQrMod = safeParsePoly(qrModStr, qrP);
  const qrAnalysis = parsedQrMod.ok
    ? analyzeQuotientRingFp(qrP, parsedQrMod.coeffs)
    : { valid: false as const, error: parsedQrMod.error };

  const parsedFfMod = safeParsePoly(ffModStr, ffP);
  const parsedFfCand = safeParsePoly(ffCandStr, ffP);
  const ffAnalysis =
    parsedFfMod.ok && parsedFfCand.ok
      ? analyzeFiniteFieldElement(ffP, parsedFfMod.coeffs, parsedFfCand.coeffs)
      : {
          valid: false as const,
          error: !parsedFfMod.ok ? parsedFfMod.error : !parsedFfCand.ok ? parsedFfCand.error : 'Ошибка',
        };

  const gaussRes = gaussianDivide(gARe, gAIm, gBRe, gBIm);
  const cosetRes = analyzeCosets(cosetMode, cosetN, cosetGen);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Группы, кольца, гауссовы числа ℤ[i] и конечные поля 𝔽<sub>pⁿ</sub>
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Интерактивные решатели к билетам 33–65: факторкольца, идемпотенты, таблицы 𝔽₄, ПК в 𝔽₂₇ и деление в ℤ[i].
          </p>
        </div>
      </div>

      {/* Sub-mode switcher */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'quotient' as const, label: 'Факторкольца и идемпотенты' },
          { id: 'finite_field' as const, label: 'Конечные поля GF(pⁿ) и ПК' },
          { id: 'gaussian' as const, label: 'Гауссовы числа ℤ[i]' },
          { id: 'cosets' as const, label: 'Подгруппы и смежные классы' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSubTab(item.id)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              subTab === item.id
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* ==================== 1. QUOTIENT RINGS & IDEMPOTENTS ==================== */}
      {subTab === 'quotient' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'ℤ₁₉[x]/(x²+2x−5) · Q39/Q54', p: 19, mod: 'x^2 + 2x - 5' },
              { label: 'ℤ₇[x]/(x²+2x−1) · Q40', p: 7, mod: 'x^2 + 2x - 1' },
              { label: 'ℤ₇[x]/(x²−1) · Q40', p: 7, mod: 'x^2 - 1' },
              { label: 'ℤ₇[x]/(x²+1) · Q40 (Поле 𝔽₄₉)', p: 7, mod: 'x^2 + 1' },
              { label: 'ℤ₁₁[x]/(x²+2x−5) · Q40', p: 11, mod: 'x^2 + 2x - 5' },
              { label: 'ℤ₁₉[x]/(x³+2x²−5x) · Q40', p: 19, mod: 'x^3 + 2x^2 - 5x' },
            ].map((pr) => (
              <button
                key={pr.label}
                type="button"
                onClick={() => {
                  setQrP(pr.p);
                  setQrModStr(pr.mod);
                }}
                className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-sky-50 hover:border-sky-300"
              >
                {pr.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="qr-p" className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Простое основание p (2..47)
              </label>
              <input
                id="qr-p"
                type="number"
                min={2}
                max={47}
                value={qrP}
                onChange={(e) => setQrP(Number(e.target.value))}
                className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="qr-mod" className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Многочлен f(x) (напр. x^2 + 2x - 5)
              </label>
              <input
                id="qr-mod"
                type="text"
                value={qrModStr}
                onChange={(e) => setQrModStr(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          {!qrAnalysis.valid ? (
            <div className="rounded-md border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
              {qrAnalysis.error}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                  <div className="text-xs font-semibold uppercase text-slate-500">Число элементов</div>
                  <div className="mt-1 font-mono text-2xl font-bold text-slate-900">
                    {qrAnalysis.elementCount}
                  </div>
                  <div className="mt-1 text-xs text-slate-600">
                    {qrAnalysis.p}^{qrAnalysis.degree} многочленов степени &lt; {qrAnalysis.degree}
                  </div>
                </div>

                <div
                  className={`rounded-md border p-4 sm:col-span-2 ${
                    qrAnalysis.isField
                      ? 'border-emerald-200 bg-emerald-50/70'
                      : 'border-amber-200 bg-amber-50/70'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide">
                    {qrAnalysis.isField ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                        <span className="text-emerald-800">Поле и область целостности</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="h-4 w-4 text-amber-700" aria-hidden="true" />
                        <span className="text-amber-900">Не поле (есть делители нуля)</span>
                      </>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-slate-900">{qrAnalysis.structureLabel}</p>
                  <p className="mt-1 text-xs text-slate-700 font-mono">
                    f(x) ≡ {qrAnalysis.factors.map((fac) => `(${formatPolyMod(fac)})`).join(' · ')} (mod {qrAnalysis.p})
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-md border border-slate-200 bg-white p-4 space-y-2">
                  <h3 className="text-sm font-bold text-slate-900">Корни и делители нуля</h3>
                  <p className="text-sm text-slate-700">
                    Корни f(x) в ℤ<sub>{qrAnalysis.p}</sub>:{' '}
                    <span className="font-mono font-semibold">
                      {qrAnalysis.rootsInFp.length > 0 ? (
                        `{${qrAnalysis.rootsInFp.join(', ')}}`
                      ) : (
                        <>
                          нет корней в ℤ<sub>p</sub>
                        </>
                      )}
                    </span>
                  </p>
                  {qrAnalysis.zeroDivisorsExample ? (
                    <p className="rounded bg-slate-50 p-2.5 font-mono text-xs text-slate-800">
                      Делители нуля: ({formatPolyMod(qrAnalysis.zeroDivisorsExample[0])}) · (
                      {formatPolyMod(qrAnalysis.zeroDivisorsExample[1])}) ≡ 0 (mod f(x))
                    </p>
                  ) : (
                    <p className="text-xs text-emerald-800">Делителей нуля нет — многочлен неприводим.</p>
                  )}
                </div>

                <div className="rounded-md border border-slate-200 bg-white p-4 space-y-2">
                  <h3 className="text-sm font-bold text-slate-900">Нетривиальные идемпотенты (e² ≡ e, e ≠ 0, 1)</h3>
                  {qrAnalysis.nontrivialIdempotents.length > 0 ? (
                    <div className="space-y-1.5">
                      {qrAnalysis.nontrivialIdempotents.map((idem, idx) => (
                        <div key={idx} className="rounded bg-sky-50 px-3 py-1.5 font-mono text-sm font-semibold text-sky-900">
                          e<sub>{idx + 1}</sub>(x) = {formatPolyMod(idem)}
                        </div>
                      ))}
                      <p className="text-xs text-slate-600">
                        По Теореме 3.7 каждый идемпотент задаёт прямое слагаемое в разложении кольца.
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-600">
                      Нетривиальных идемпотентов нет (только 0 и 1 — кольцо либо поле, либо содержит кратный множитель).
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== 2. FINITE FIELDS F_{p^n} & PRIMITIVE ROOTS ==================== */}
      {subTab === 'finite_field' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {[
              { label: '𝔽₄ = ℤ₂[x]/(x²+x+1), g = x · Q64', p: 2, mod: 'x^2 + x + 1', cand: 'x' },
              { label: '𝔽₉ = ℤ₃[x]/(x²+1), g = x + 1 (ПК) · Q65', p: 3, mod: 'x^2 + 1', cand: 'x + 1' },
              { label: '𝔽₉ = ℤ₃[x]/(x²+1), g = x (ловушка) · Q65', p: 3, mod: 'x^2 + 1', cand: 'x' },
              { label: '𝔽₂₇/(x³+2x+1), g = x + 1 (с. 70, ПК)', p: 3, mod: 'x^3 + 2x + 1', cand: 'x + 1' },
              { label: '𝔽₂₇/(x³+2x²+1), g = x + 1 (с. 70, ord=13)', p: 3, mod: 'x^3 + 2x^2 + 1', cand: 'x + 1' },
            ].map((pr) => (
              <button
                key={pr.label}
                type="button"
                onClick={() => {
                  setFfP(pr.p);
                  setFfModStr(pr.mod);
                  setFfCandStr(pr.cand);
                }}
                className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-sky-50 hover:border-sky-300"
              >
                {pr.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <label htmlFor="ff-p" className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Простое p
              </label>
              <input
                id="ff-p"
                type="number"
                min={2}
                max={47}
                value={ffP}
                onChange={(e) => setFfP(Number(e.target.value))}
                className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="ff-mod" className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Неприводимый модуль f(x)
              </label>
              <input
                id="ff-mod"
                type="text"
                value={ffModStr}
                onChange={(e) => setFfModStr(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="ff-cand" className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Кандидат g(x)
              </label>
              <input
                id="ff-cand"
                type="text"
                value={ffCandStr}
                onChange={(e) => setFfCandStr(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          {!ffAnalysis.valid ? (
            <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              {ffAnalysis.error}
            </div>
          ) : (
            <div className="space-y-5">
              <div
                className={`rounded-md border p-4 ${
                  ffAnalysis.isPrimitiveRoot
                    ? 'border-emerald-200 bg-emerald-50/70'
                    : 'border-amber-200 bg-amber-50/70'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-bold text-slate-900">
                    Поле 𝔽<sub>{ffAnalysis.q}</sub> · |𝔽*| = {ffAnalysis.groupOrder} · g(x) ={' '}
                    <span className="font-mono">{formatPolyMod(ffAnalysis.candidate)}</span>
                  </div>
                  <span
                    className={`rounded px-2.5 py-1 text-xs font-bold ${
                      ffAnalysis.isPrimitiveRoot
                        ? 'bg-emerald-600 text-white'
                        : 'bg-amber-600 text-white'
                    }`}
                  >
                    {ffAnalysis.isPrimitiveRoot
                      ? `Первообразный корень (ord = ${ffAnalysis.multiplicativeOrder})`
                      : `Не ПК (ord = ${ffAnalysis.multiplicativeOrder} из ${ffAnalysis.groupOrder})`}
                  </span>
                </div>

                <div className="mt-3 overflow-x-auto">
                  <table className="min-w-full text-left text-xs font-mono">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-1.5 pr-4">Простой делитель r | {ffAnalysis.groupOrder}</th>
                        <th className="py-1.5 pr-4">Степень (q − 1)/r</th>
                        <th className="py-1.5 pr-4">g^((q−1)/r) mod f(x)</th>
                        <th className="py-1.5">Тест (≠ 1?)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ffAnalysis.checks.map((chk) => (
                        <tr key={chk.primeDivisor} className="border-b border-slate-100">
                          <td className="py-1.5 pr-4">{chk.primeDivisor}</td>
                          <td className="py-1.5 pr-4">{chk.exponent}</td>
                          <td className="py-1.5 pr-4 font-semibold">{formatPolyMod(chk.result)}</td>
                          <td className="py-1.5">
                            {chk.isOne ? (
                              <span className="text-rose-700 font-semibold">Равно 1 (срыв)</span>
                            ) : (
                              <span className="text-emerald-700 font-semibold">≠ 1 (ок)</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {ffAnalysis.smallFieldTable && (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <div className="rounded-md border border-slate-200 bg-white p-4 overflow-x-auto">
                    <h3 className="mb-2 text-sm font-bold text-slate-900">
                      Таблица сложения (+) в 𝔽<sub>{ffAnalysis.q}</sub>
                    </h3>
                    <table className="w-full text-center font-mono text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-100">
                          <th className="border border-slate-200 p-1.5">+</th>
                          {ffAnalysis.smallFieldTable.elements.map((el, i) => (
                            <th key={i} className="border border-slate-200 p-1.5">
                              {formatPolyMod(el)}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {ffAnalysis.smallFieldTable.addTable.map((row, rIdx) => (
                          <tr key={rIdx}>
                            <th className="border border-slate-200 bg-slate-50 p-1.5">
                              {formatPolyMod(ffAnalysis.smallFieldTable!.elements[rIdx])}
                            </th>
                            {row.map((valIdx, cIdx) => (
                              <td key={cIdx} className="border border-slate-200 p-1.5">
                                {formatPolyMod(ffAnalysis.smallFieldTable!.elements[valIdx])}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="rounded-md border border-slate-200 bg-white p-4 overflow-x-auto">
                    <h3 className="mb-2 text-sm font-bold text-slate-900">
                      Таблица умножения (·) в 𝔽<sub>{ffAnalysis.q}</sub>
                    </h3>
                    <table className="w-full text-center font-mono text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-100">
                          <th className="border border-slate-200 p-1.5">·</th>
                          {ffAnalysis.smallFieldTable.elements.map((el, i) => (
                            <th key={i} className="border border-slate-200 p-1.5">
                              {formatPolyMod(el)}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {ffAnalysis.smallFieldTable.mulTable.map((row, rIdx) => (
                          <tr key={rIdx}>
                            <th className="border border-slate-200 bg-slate-50 p-1.5">
                              {formatPolyMod(ffAnalysis.smallFieldTable!.elements[rIdx])}
                            </th>
                            {row.map((valIdx, cIdx) => (
                              <td key={cIdx} className="border border-slate-200 p-1.5">
                                {formatPolyMod(ffAnalysis.smallFieldTable!.elements[valIdx])}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ==================== 3. GAUSSIAN INTEGERS Z[i] ==================== */}
      {subTab === 'gaussian' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {[
              { label: '(12 + i) / (1 − 2i) · Q46 (делится нацело)', aRe: 12, aIm: 1, bRe: 1, bIm: -2 },
              { label: '(2 + i) / (1 + i) · Q52 (4 разных остатка!)', aRe: 2, aIm: 1, bRe: 1, bIm: 1 },
              { label: '(2 + i) / (2 − i) · Q53 (норма 5, не делится)', aRe: 2, aIm: 1, bRe: 2, bIm: -1 },
            ].map((pr) => (
              <button
                key={pr.label}
                type="button"
                onClick={() => {
                  setGARe(pr.aRe);
                  setGAIm(pr.aIm);
                  setGBRe(pr.bRe);
                  setGBIm(pr.bIm);
                }}
                className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-sky-50 hover:border-sky-300"
              >
                {pr.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <label htmlFor="g-are" className="block text-xs font-semibold text-slate-600">Re(a)</label>
              <input
                id="g-are"
                type="number"
                value={gARe}
                onChange={(e) => setGARe(Number(e.target.value))}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label htmlFor="g-aim" className="block text-xs font-semibold text-slate-600">Im(a)</label>
              <input
                id="g-aim"
                type="number"
                value={gAIm}
                onChange={(e) => setGAIm(Number(e.target.value))}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label htmlFor="g-bre" className="block text-xs font-semibold text-slate-600">Re(b)</label>
              <input
                id="g-bre"
                type="number"
                value={gBRe}
                onChange={(e) => setGBRe(Number(e.target.value))}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label htmlFor="g-bim" className="block text-xs font-semibold text-slate-600">Im(b)</label>
              <input
                id="g-bim"
                type="number"
                value={gBIm}
                onChange={(e) => setGBIm(Number(e.target.value))}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
          </div>

          {!gaussRes.valid ? (
            <div className="rounded-md border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
              {gaussRes.error}
            </div>
          ) : (
            <div className="space-y-4">
              <div
                className={`rounded-md border p-4 ${
                  gaussRes.divisible ? 'border-emerald-200 bg-emerald-50/70' : 'border-slate-200 bg-slate-50'
                }`}
              >
                <div className="text-sm font-bold text-slate-900">
                  a = {formatGaussian(gaussRes.a.re, gaussRes.a.im)} (ν(a) = {gaussRes.normA}),{' '}
                  b = {formatGaussian(gaussRes.b.re, gaussRes.b.im)} (ν(b) = {gaussRes.normB})
                </div>
                <p className="mt-1 font-mono text-sm text-slate-800">
                  Точное частное в ℂ: a / b = {gaussRes.exactQuotientRe.toFixed(4).replace(/\.?0+$/, '')}{' '}
                  {gaussRes.exactQuotientIm >= 0 ? '+' : '−'}{' '}
                  {Math.abs(gaussRes.exactQuotientIm).toFixed(4).replace(/\.?0+$/, '')}i
                </p>
                <p className="mt-1.5 text-sm font-semibold text-slate-900">
                  {gaussRes.divisible
                    ? `ДЕЛИТСЯ НАЦЕЛО: (${formatGaussian(gaussRes.a.re, gaussRes.a.im)}) = (${formatGaussian(
                        gaussRes.b.re,
                        gaussRes.b.im
                      )}) · (${formatGaussian(gaussRes.exactQuotientRe, gaussRes.exactQuotientIm)})`
                    : 'НЕ делится нацело в ℤ[i] (частное не целое гауссово число).'}
                </p>
              </div>

              <div className="rounded-md border border-slate-200 bg-white p-4">
                <h3 className="text-sm font-bold text-slate-900 mb-2">
                  Все допустимые деления с остатком (ν(r) &lt; ν(b) = {gaussRes.normB})
                </h3>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {gaussRes.candidates.map((cand, idx) => (
                    <div key={idx} className="rounded border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-800">
                      ({formatGaussian(gaussRes.a.re, gaussRes.a.im)}) = (
                      {formatGaussian(gaussRes.b.re, gaussRes.b.im)}) · ({formatGaussian(cand.q.re, cand.q.im)}) + (
                      {formatGaussian(cand.r.re, cand.r.im)}) · [ν(r) = {cand.normR}]
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== 4. SUBGROUPS & COSETS ==================== */}
      {subTab === 'cosets' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 's3_nonnormal' as const, label: 'S₃: H = {e, (12)} (не норм.)' },
              { id: 's3_normal' as const, label: 'S₃: A₃ = {e, (123), (132)} (норм.)' },
              { id: 'z_n' as const, label: '(ℤₙ, +) циклическая подгруппа' },
              { id: 'z_n_star' as const, label: '(ℤₙ*, ·) мультипликативная' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setCosetMode(m.id)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  cosetMode === m.id
                    ? 'border-sky-600 bg-sky-50 text-sky-900 font-semibold'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {(cosetMode === 'z_n' || cosetMode === 'z_n_star') && (
            <div className="grid grid-cols-2 gap-4 sm:max-w-md">
              <div>
                <label htmlFor="coset-n" className="block text-xs font-semibold text-slate-600">
                  Модуль n (2..24)
                </label>
                <input
                  id="coset-n"
                  type="number"
                  min={2}
                  max={24}
                  value={cosetN}
                  onChange={(e) => setCosetN(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label htmlFor="coset-gen" className="block text-xs font-semibold text-slate-600">
                  Образующая подгруппы H = ⟨g⟩
                </label>
                <input
                  id="coset-gen"
                  type="number"
                  value={cosetGen}
                  onChange={(e) => setCosetGen(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm"
                />
              </div>
            </div>
          )}

          <div className="rounded-md border border-slate-200 bg-slate-50 p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold text-slate-900">
                Группа: {cosetRes.groupName} · |G| = {cosetRes.groupOrder}
              </div>
              <span
                className={`rounded px-2.5 py-0.5 text-xs font-bold ${
                  cosetRes.isNormal ? 'bg-emerald-600 text-white' : 'bg-amber-600 text-white'
                }`}
              >
                {cosetRes.isNormal ? 'Нормальная подгруппа (gH = Hg)' : 'НЕ нормальная подгруппа (gH ≠ Hg)'}
              </span>
            </div>
            <p className="font-mono text-xs text-slate-800">
              Подгруппа {cosetRes.subgroupName} = {'{'}
              {cosetRes.subgroupElements.join(', ')}
              {'}'} · |H| = {cosetRes.subgroupElements.length} · Индекс [G : H] = {cosetRes.index}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-md border border-slate-200 bg-white p-4">
              <h3 className="mb-2 text-sm font-bold text-slate-900">Левые смежные классы (gH)</h3>
              <ul className="space-y-1.5 font-mono text-xs text-slate-800">
                {cosetRes.leftCosets.map((c, idx) => (
                  <li key={idx} className="rounded bg-slate-50 px-3 py-1.5">
                    {c.rep}·H = {'{'}
                    {c.elements.join(', ')}
                    {'}'}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-md border border-slate-200 bg-white p-4">
              <h3 className="mb-2 text-sm font-bold text-slate-900">Правые смежные классы (Hg)</h3>
              <ul className="space-y-1.5 font-mono text-xs text-slate-800">
                {cosetRes.rightCosets.map((c, idx) => (
                  <li key={idx} className="rounded bg-slate-50 px-3 py-1.5">
                    H·{c.rep} = {'{'}
                    {c.elements.join(', ')}
                    {'}'}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
