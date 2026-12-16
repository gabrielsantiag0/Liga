import { Check } from 'lucide-react';

interface Plano {
  plano: string;
  mensalidade_final_centavos: number;
  adesao_final_centavos: number;
}

interface PlanoCardProps {
  plano: Plano;
  selected: boolean;
  onClick: () => void;
}

export default function PlanoCard({ plano, selected, onClick }: PlanoCardProps) {
  const mensalidade = (plano.mensalidade_final_centavos / 100).toFixed(2);
  const adesao = (plano.adesao_final_centavos / 100).toFixed(2);

  const planoLabel = plano.plano.charAt(0).toUpperCase() + plano.plano.slice(1);

  return (
    <button
      onClick={onClick}
      className={`w-full p-6 rounded-lg border-2 transition-all cursor-pointer ${
        selected
          ? 'border-orange-400 bg-orange-400/10 ring-2 ring-orange-400'
          : 'border-slate-600 bg-slate-800/50 hover:border-orange-300'
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="text-left flex-1">
          <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
            {planoLabel}
            {selected && <Check className="w-5 h-5 text-orange-400" />}
          </h3>

          <div className="space-y-2">
            <div>
              <p className="text-xs text-orange-300 uppercase font-semibold mb-1">Mensalidade</p>
              <p className="text-2xl font-bold text-white">
                R$ {mensalidade.replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.')}
              </p>
            </div>

            <div>
              <p className="text-xs text-purple-300 uppercase font-semibold mb-1">Adesão</p>
              <p className="text-lg font-bold text-purple-300">
                R$ {adesao.replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.')}
              </p>
            </div>
          </div>
        </div>

        {/* Checkbox visual */}
        <div className="ml-4">
          <div className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-all ${
            selected
              ? 'border-orange-400 bg-orange-400'
              : 'border-slate-500'
          }`}>
            {selected && <Check className="w-4 h-4 text-white" />}
          </div>
        </div>
      </div>
    </button>
  );
}
