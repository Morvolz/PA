import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import {
  diffieHellmanCompute,
  modPowBig,
  rsaAnalyze,
  rsaSignatureAnalyze,
} from '../../utils/cryptoCoding';

interface CryptoLabProps {
  preset?: Record<string, number | string>;
}

type CryptoMode = 'rsa' | 'rsa_sign' | 'dh';

export function CryptoLab({ preset }: CryptoLabProps) {
  const [mode, setMode] = useState<CryptoMode>(
    preset?.mode === 'rsa_sign' || preset?.mode === 'dh' ? preset.mode : 'rsa'
  );

  // RSA state
  const [p, setP] = useState<number>(typeof preset?.p === 'number' ? preset.p : 7);
  const [q, setQ] = useState<number>(typeof preset?.q === 'number' ? preset.q : 11);
  const [e, setE] = useState<number>(typeof preset?.e === 'number' ? preset.e : 13);
  const [x, setX] = useState<number>(typeof preset?.x === 'number' ? preset.x : 9);
  const [oracleS, setOracleS] = useState<number>(2);

  // RSA Signature state (default: textbook p. 94 example N_A=1133 < N_B=1919)
  const [pA, setPA] = useState<number>(11);
  const [qA, setQA] = useState<number>(103);
  const [eA, setEA] = useState<number>(7);
  const [pB, setPB] = useState<number>(19);
  const [qB, setQB] = useState<number>(101);
  const [eB, setEB] = useState<number>(7);
  const [signX, setSignX] = useState<number>(8);

  // DH state
  const [dhP, setDhP] = useState<number>(23);
  const [dhG, setDhG] = useState<number>(5);
  const [dhA, setDhA] = useState<number>(6);
  const [dhB, setDhB] = useState<number>(15);
  const [mitmAp, setMitmAp] = useState<number>(7);
  const [mitmBp, setMitmBp] = useState<number>(9);

  useEffect(() => {
    if (!preset) return;
    if (preset.mode === 'rsa' || preset.mode === 'rsa_sign' || preset.mode === 'dh') {
      setMode(preset.mode);
    }
    if (typeof preset.p === 'number') setP(preset.p);
    if (typeof preset.q === 'number') setQ(preset.q);
    if (typeof preset.e === 'number') setE(preset.e);
    if (typeof preset.x === 'number') setX(preset.x);
  }, [preset]);

  const rsaRes = rsaAnalyze(p, q, e, x);
  const sigRes = rsaSignatureAnalyze(pA, qA, eA, pB, qB, eB, signX);
  const dhRes = diffieHellmanCompute(dhP, dhG, dhA, dhB, mitmAp, mitmBp);

  const safeS = Number.isFinite(oracleS) ? Math.max(1, Math.trunc(oracleS)) : 2;
  const oracleCipher = rsaRes.valid
    ? (rsaRes.y * modPowBig(safeS, rsaRes.e, rsaRes.N)) % rsaRes.N
    : 0;
  const oracleDecrypted = rsaRes.valid ? modPowBig(oracleCipher, rsaRes.d, rsaRes.N) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Криптография: RSA, ЭЦП с разными модулями и Диффи–Хеллман (Вопросы 20–28)
          </h2>
          <p className="text-sm text-slate-600">
            Проверьте шифрование, сбой (x, N) &gt; 1, атаку повторного шифрования, порядок модулей в ЭЦП и MITM.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode('rsa')}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              mode === 'rsa'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            RSA + Повтор + (x, N) &gt; 1
          </button>
          <button
            type="button"
            onClick={() => setMode('rsa_sign')}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              mode === 'rsa_sign'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            ЭЦП на RSA (N_A vs N_B)
          </button>
          <button
            type="button"
            onClick={() => setMode('dh')}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              mode === 'dh'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Диффи–Хеллман и MITM
          </button>
        </div>
      </div>

      {mode === 'rsa' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div>
              <label htmlFor="rsa-p" className="block text-xs font-medium text-slate-600">
                Простое p
              </label>
              <input
                id="rsa-p"
                type="number"
                value={p}
                onChange={(ev) => setP(Number(ev.target.value))}
                className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="rsa-q" className="block text-xs font-medium text-slate-600">
                Простое q
              </label>
              <input
                id="rsa-q"
                type="number"
                value={q}
                onChange={(ev) => setQ(Number(ev.target.value))}
                className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="rsa-e" className="block text-xs font-medium text-slate-600">
                Открытое e
              </label>
              <input
                id="rsa-e"
                type="number"
                value={e}
                onChange={(ev) => setE(Number(ev.target.value))}
                className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="rsa-x" className="block text-xs font-medium text-slate-600">
                Сообщение x
              </label>
              <input
                id="rsa-x"
                type="number"
                value={x}
                onChange={(ev) => setX(Number(ev.target.value))}
                className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="rsa-s" className="block text-xs font-medium text-slate-600">
                Множитель s (Билет 28)
              </label>
              <input
                id="rsa-s"
                type="number"
                min={1}
                value={oracleS}
                onChange={(ev) => setOracleS(Number(ev.target.value))}
                className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setP(7);
                setQ(11);
                setE(13);
                setX(9);
              }}
              className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
            >
              Повторное шифрование (p=7, q=11, e=13, x=9)
            </button>
            <button
              type="button"
              onClick={() => {
                setP(11);
                setQ(13);
                setE(7);
                setX(22);
              }}
              className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
            >
              (x, N) &gt; 1: p=11, q=13, e=7, x=22
            </button>
          </div>

          {!rsaRes.valid ? (
            <div className="rounded-md border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
              {rsaRes.error}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="lg:col-span-6 space-y-4">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Параметры, шифрование и расшифрование
                  </div>
                  <div className="grid grid-cols-2 gap-2 font-mono text-sm text-slate-900 tabular-nums">
                    <div>N = p·q = {rsaRes.N}</div>
                    <div>φ(N) = {rsaRes.phi}</div>
                    <div>λ(N) = НОК = {rsaRes.lambda}</div>
                    <div>d = e⁻¹ mod φ = {rsaRes.d}</div>
                    <div className="col-span-2 font-semibold text-sky-800">
                      Шифртекст: y = {rsaRes.x}^{rsaRes.e} mod {rsaRes.N} = {rsaRes.y}
                    </div>
                    <div className="col-span-2 font-semibold text-emerald-800">
                      Расшифровка: {rsaRes.y}^{rsaRes.d} mod {rsaRes.N} = {rsaRes.decrypted}{' '}
                      {rsaRes.decryptionMatches ? '✓' : '✕'}
                    </div>
                  </div>
                </div>

                {rsaRes.nonCoprimeFactor !== null && (
                  <div className="rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 space-y-1">
                    <div className="flex items-center gap-1.5 font-bold">
                      <ShieldAlert className="h-4 w-4 text-amber-700" aria-hidden="true" />
                      <span>Билет 24: НОД(x, N) = {rsaRes.nonCoprimeFactor} &gt; 1!</span>
                    </div>
                    <p>
                      Расшифрование ВСЁ РАВНО сработало ({rsaRes.decrypted} == {rsaRes.x}) по КТО + МТФ! Но шифртекст y ={' '}
                      {rsaRes.y} тоже кратен {rsaRes.nonCoprimeFactor}: враг берёт НОД({rsaRes.y}, {rsaRes.N}) ={' '}
                      <span className="font-mono font-bold">{rsaRes.nonCoprimeFactor}</span> и мгновенно взламывает N!
                    </p>
                  </div>
                )}

                <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-1.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Билет 28: мультипликативность (y · s^e)^d ≡ s·x (mod N)
                  </div>
                  <div className="font-mono text-xs sm:text-sm text-slate-800">
                    Подмена с s = {safeS}: y′ = ({rsaRes.y} · {safeS}^{rsaRes.e}) mod {rsaRes.N} = {oracleCipher}
                  </div>
                  <div className="font-mono text-xs sm:text-sm text-sky-900 font-semibold">
                    Расшифровка оракулом: (y′)^{rsaRes.d} mod {rsaRes.N} = {oracleDecrypted} (чётность:{' '}
                    {oracleDecrypted % 2 === 0 ? 'ЧЁТ (0)' : 'НЕЧЁТ (1)'}, ожидается ({safeS}·{rsaRes.x} mod {rsaRes.N} ={' '}
                    {(safeS * rsaRes.x) % rsaRes.N}))
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 rounded-lg border border-slate-200 bg-white p-4 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Билет 27: атака повторного шифрования (без ключа d!)
                </div>
                <p className="text-xs text-slate-600">
                  Многократно шифруем y₁ = {rsaRes.y} открытой экспонентой e = {rsaRes.e} по mod {rsaRes.N}:
                </p>
                <div className="max-h-56 overflow-y-auto flex flex-wrap gap-1.5 font-mono text-xs tabular-nums">
                  {rsaRes.repeatedSteps.slice(0, 60).map((st) => {
                    const isRecovered = st.step === (rsaRes.repeatedCycleM ?? -1) - 1;
                    const isMatch = st.step === rsaRes.repeatedCycleM;
                    return (
                      <span
                        key={st.step}
                        className={`rounded border px-2 py-1 ${
                          isRecovered
                            ? 'border-emerald-500 bg-emerald-50 font-bold text-emerald-900'
                            : isMatch
                              ? 'border-sky-400 bg-sky-50 font-bold text-sky-900'
                              : 'border-slate-200 bg-slate-50 text-slate-700'
                        }`}
                      >
                        y_{st.step} = {st.value}
                      </span>
                    );
                  })}
                </div>
                {rsaRes.repeatedCycleFound ? (
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      На шаге m = {rsaRes.repeatedCycleM} снова получили y₁ = {rsaRes.y}! Значит x = y_
                      {rsaRes.repeatedCycleM! - 1} = {rsaRes.repeatedRecoveredX}.
                    </span>
                  </div>
                ) : (
                  <p className="text-xs text-slate-600">
                    За первые 2000 шагов цикл ещё не замкнулся — длина цикла больше 2000.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {mode === 'rsa_sign' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-7">
            <div>
              <label htmlFor="sig-pa" className="block text-xs font-medium text-slate-600">
                p_A
              </label>
              <input
                id="sig-pa"
                type="number"
                value={pA}
                onChange={(ev) => setPA(Number(ev.target.value))}
                className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5 font-mono text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="sig-qa" className="block text-xs font-medium text-slate-600">
                q_A
              </label>
              <input
                id="sig-qa"
                type="number"
                value={qA}
                onChange={(ev) => setQA(Number(ev.target.value))}
                className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5 font-mono text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="sig-ea" className="block text-xs font-medium text-slate-600">
                e_A
              </label>
              <input
                id="sig-ea"
                type="number"
                value={eA}
                onChange={(ev) => setEA(Number(ev.target.value))}
                className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5 font-mono text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="sig-pb" className="block text-xs font-medium text-slate-600">
                p_B
              </label>
              <input
                id="sig-pb"
                type="number"
                value={pB}
                onChange={(ev) => setPB(Number(ev.target.value))}
                className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5 font-mono text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="sig-qb" className="block text-xs font-medium text-slate-600">
                q_B
              </label>
              <input
                id="sig-qb"
                type="number"
                value={qB}
                onChange={(ev) => setQB(Number(ev.target.value))}
                className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5 font-mono text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="sig-eb" className="block text-xs font-medium text-slate-600">
                e_B
              </label>
              <input
                id="sig-eb"
                type="number"
                value={eB}
                onChange={(ev) => setEB(Number(ev.target.value))}
                className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5 font-mono text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="sig-x" className="block text-xs font-medium text-slate-600">
                Сообщение P
              </label>
              <input
                id="sig-x"
                type="number"
                value={signX}
                onChange={(ev) => setSignX(Number(ev.target.value))}
                className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5 font-mono text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setPA(11);
                setQA(103);
                setEA(7);
                setPB(19);
                setQB(101);
                setEB(7);
                setSignX(8);
              }}
              className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
            >
              Пример учебника (с. 94): N_A = 1133 &lt; N_B = 1919
            </button>
            <button
              type="button"
              onClick={() => {
                setPA(19);
                setQA(101);
                setEA(7);
                setPB(11);
                setQB(103);
                setEB(7);
                setSignX(8);
              }}
              className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
            >
              Обратный случай: N_A = 1919 &gt; N_B = 1133
            </button>
          </div>

          {!sigRes.valid || !sigRes.data ? (
            <div className="rounded-md border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
              {sigRes.error}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded border border-slate-200 bg-slate-50 px-4 py-2.5 font-mono text-xs sm:text-sm text-slate-800">
                N_A = {sigRes.data.NA} (d_A = {sigRes.data.dA}) &nbsp;|&nbsp; N_B = {sigRes.data.NB} (d_B ={' '}
                {sigRes.data.dB}) &nbsp;|&nbsp; P = {sigRes.data.x} &nbsp;|&nbsp;{' '}
                <span className="font-bold">
                  {sigRes.data.NA <= sigRes.data.NB ? 'N_A ≤ N_B' : 'N_A > N_B'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div
                  className={`rounded-lg border p-4 space-y-2 ${
                    sigRes.data.outerSignValid
                      ? 'border-emerald-200 bg-emerald-50/50'
                      : 'border-rose-300 bg-rose-50/70'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                    {sigRes.data.outerSignValid ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-rose-700" aria-hidden="true" />
                    )}
                    <span>Порядок 1: сначала шифр f_B(P), потом подпись f_A⁻¹(...)</span>
                  </div>
                  <div className="font-mono text-xs text-slate-800 space-y-1">
                    <div>1) x = f_B(P) = {sigRes.data.fBx} (mod {sigRes.data.NB})</div>
                    <div>2) y = f_A⁻¹(x) = {sigRes.data.outerSignValue} (mod {sigRes.data.NA})</div>
                    <div>3) Проверка f_A(y) = {sigRes.data.outerSignVerified}</div>
                  </div>
                  <p className="text-xs font-semibold text-slate-800">
                    {sigRes.data.outerSignValid
                      ? 'Проверка прошла ✓ (т.к. f_B(P) < N_A).'
                      : `СБОЙ ✕! Проверка вернула ${sigRes.data.outerSignVerified} ≠ ${sigRes.data.fBx}, т.к. число ${sigRes.data.fBx} обрезалось по меньшему модулю N_A = ${sigRes.data.NA}!`}
                  </p>
                </div>

                <div
                  className={`rounded-lg border p-4 space-y-2 ${
                    sigRes.data.safeOrderValid
                      ? 'border-emerald-200 bg-emerald-50/50'
                      : 'border-rose-300 bg-rose-50/70'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    <span>Порядок 2: сначала подпись f_A⁻¹(P), потом шифр f_B(...)</span>
                  </div>
                  <div className="font-mono text-xs text-slate-800 space-y-1">
                    <div>1) S = f_A⁻¹(P) = {sigRes.data.fAinvX} (mod {sigRes.data.NA})</div>
                    <div>2) C = f_B(S) = {sigRes.data.outerEncValue} (mod {sigRes.data.NB})</div>
                    <div>3) Расшифр: f_B⁻¹(C) = {sigRes.data.decryptedInner} → проверка f_A = {sigRes.data.recoveredFromSafeOrder}</div>
                  </div>
                  <p className="text-xs font-semibold text-emerald-900">
                    {sigRes.data.safeOrderValid
                      ? `УСПЕХ ✓! Исходное P = ${sigRes.data.recoveredFromSafeOrder} полностью восстановлено.`
                      : 'Не совпало (из-за N_A > N_B).'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {mode === 'dh' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
            <div>
              <label htmlFor="dh-p" className="block text-xs font-medium text-slate-600">
                Простое p
              </label>
              <input
                id="dh-p"
                type="number"
                value={dhP}
                onChange={(ev) => setDhP(Number(ev.target.value))}
                className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="dh-g" className="block text-xs font-medium text-slate-600">
                Основание g
              </label>
              <input
                id="dh-g"
                type="number"
                value={dhG}
                onChange={(ev) => setDhG(Number(ev.target.value))}
                className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="dh-a" className="block text-xs font-medium text-slate-600">
                Секрет Алисы a
              </label>
              <input
                id="dh-a"
                type="number"
                min={1}
                value={dhA}
                onChange={(ev) => setDhA(Number(ev.target.value))}
                className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="dh-b" className="block text-xs font-medium text-slate-600">
                Секрет Боба b
              </label>
              <input
                id="dh-b"
                type="number"
                min={1}
                value={dhB}
                onChange={(ev) => setDhB(Number(ev.target.value))}
                className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="dh-ap" className="block text-xs font-medium text-slate-600">
                MITM a′ (Бобу)
              </label>
              <input
                id="dh-ap"
                type="number"
                min={1}
                value={mitmAp}
                onChange={(ev) => setMitmAp(Number(ev.target.value))}
                className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="dh-bp" className="block text-xs font-medium text-slate-600">
                MITM b′ (Алисе)
              </label>
              <input
                id="dh-bp"
                type="number"
                min={1}
                value={mitmBp}
                onChange={(ev) => setMitmBp(Number(ev.target.value))}
                className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-sm tabular-nums"
              />
            </div>
          </div>

          {!dhRes.valid ? (
            <div className="rounded-md border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
              {dhRes.error}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
                <div className="flex items-center gap-1.5 text-sm font-bold text-emerald-950">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  <span>Честный обмен Диффи–Хеллмана</span>
                </div>
                <div className="font-mono text-xs sm:text-sm text-slate-800 space-y-1">
                  <div>Алиса шлёт A = {dhRes.g}^{dhRes.a} mod {dhRes.p} = {dhRes.A}</div>
                  <div>Боб шлёт B = {dhRes.g}^{dhRes.b} mod {dhRes.p} = {dhRes.B}</div>
                  <div className="pt-1 font-bold text-emerald-900">
                    Ключ Алисы: B^{dhRes.a} mod {dhRes.p} = {dhRes.sharedByA}
                  </div>
                  <div className="font-bold text-emerald-900">
                    Ключ Боба: A^{dhRes.b} mod {dhRes.p} = {dhRes.sharedByB}
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-amber-300 bg-amber-50/70 p-4 space-y-2">
                <div className="flex items-center gap-1.5 text-sm font-bold text-amber-950">
                  <ShieldAlert className="h-4 w-4 text-amber-700" aria-hidden="true" />
                  <span>Атака «Человек посередине» (без ЭЦП!)</span>
                </div>
                <div className="font-mono text-xs sm:text-sm text-amber-950 space-y-1">
                  <div>Ева подменяет A → Бобу: g^{dhRes.mitm.aPrime} = {dhRes.mitm.fakeAtoB}</div>
                  <div>Ева подменяет B → Алисе: g^{dhRes.mitm.bPrime} = {dhRes.mitm.fakeBtoA}</div>
                  <div className="pt-1 font-bold">
                    Общий ключ Алиса ↔ Ева: {dhRes.mitm.keyWithA}
                  </div>
                  <div className="font-bold">
                    Общий ключ Ева ↔ Боб: {dhRes.mitm.keyWithB}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
