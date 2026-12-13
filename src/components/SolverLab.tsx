import type { LabTabId } from '../data/questions';
import { LinearLab } from './labs/LinearLab';
import { ResiduesLab } from './labs/ResiduesLab';
import { QuadraticLab } from './labs/QuadraticLab';
import { OrdersLab } from './labs/OrdersLab';
import { PolyDlogLab } from './labs/PolyDlogLab';
import { CryptoLab } from './labs/CryptoLab';
import { CodingLab } from './labs/CodingLab';
import { AlgebraLab } from './labs/AlgebraLab';

interface SolverLabProps {
  activeTab: LabTabId;
  onSelectTab: (tab: LabTabId) => void;
  preset?: Record<string, number | string>;
}

const LAB_TABS: { id: LabTabId; label: string }[] = [
  { id: 'linear', label: 'Линейные и КТО' },
  { id: 'residues', label: 'Системы вычетов и φ(m)' },
  { id: 'quadratic', label: 'КВ, Якоби, Тонелли–Шенкс' },
  { id: 'orders', label: 'ПК и показатели («№1 из КР»)' },
  { id: 'poly_dlog', label: 'Полиномы и дискретный логарифм' },
  { id: 'crypto', label: 'RSA, ЭЦП и Диффи–Хеллман' },
  { id: 'coding', label: 'Линейные и циклические коды' },
  { id: 'algebra', label: 'Группы, кольца и поля GF(pⁿ)' },
];

export function SolverLab({ activeTab, onSelectTab, preset }: SolverLabProps) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
      <div className="mb-5 flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4">
        {LAB_TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-sky-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
        {activeTab === 'linear' && <LinearLab preset={preset} />}
        {activeTab === 'residues' && <ResiduesLab preset={preset} />}
        {activeTab === 'quadratic' && <QuadraticLab preset={preset} />}
        {activeTab === 'orders' && <OrdersLab preset={preset} />}
        {activeTab === 'poly_dlog' && <PolyDlogLab preset={preset} />}
        {activeTab === 'crypto' && <CryptoLab preset={preset} />}
        {activeTab === 'coding' && <CodingLab preset={preset} />}
        {activeTab === 'algebra' && <AlgebraLab preset={preset} />}
      </div>
    </div>
  );
}
