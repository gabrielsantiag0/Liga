'use client';

import { Check, Star } from 'lucide-react';

interface Plano {
  plano: string;
  mensalidade_original_centavos: number;
  adesao_original_centavos: number;
}

interface PlanoSelectorProps {
  planos: Plano[];
  selectedPlano: string | null;
  onSelect: (plano: string) => void;
}

export default function PlanoSelector({ planos, selectedPlano, onSelect }: PlanoSelectorProps) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        <p className="text-white font-bold text-xl">🎁 Escolha seu Plano</p>
        {selectedPlano && (
          <span className="px-3 py-1 bg-orange-500 text-white text-xs font-semibold rounded-full animate-pulse">
            ✓ Selecionado
          </span>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {planos.map((plano) => {
          const isSelected = selectedPlano === plano.plano;
          return (
            <button
              key={plano.plano}
              onClick={() => onSelect(plano.plano)}
              className={`relative p-6 rounded-2xl border-2 text-left transition-all duration-300 overflow-hidden group cursor-pointer ${
                isSelected
                  ? 'border-orange-400 bg-gradient-to-br from-orange-900/60 to-orange-800/40 shadow-2xl shadow-orange-500/50 scale-105'
                  : 'border-slate-600 bg-gradient-to-br from-slate-700/40 to-slate-800/40 hover:border-orange-400/50 hover:shadow-lg hover:shadow-orange-500/20'
              }`}
            >
              {/* Glow effect para selecionado */}
              {isSelected && (
                <div className="absolute inset-0 opacity-30 blur-2xl bg-orange-500 -z-10 group-hover:opacity-50 transition"></div>
              )}

              {/* Badge de seleção */}
              {isSelected && (
                <div className="absolute top-3 right-3">
                  <div className="relative">
                    <div className="absolute inset-0 bg-orange-500 rounded-full animate-ping opacity-75"></div>
                    <div className="relative w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center shadow-lg">
                      <Check className="w-5 h-5 text-white font-bold" />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <p className={`font-bold text-xl capitalize transition-colors ${
                      isSelected ? 'text-orange-300' : 'text-white'
                    }`}>
                      {plano.plano}
                    </p>
                    {plano.plano === 'principal' && (
                      <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                    )}
                  </div>

                  <div className={`mb-3 p-3 rounded-lg transition-colors ${
                    isSelected
                      ? 'bg-orange-500/30 border border-orange-400/50'
                      : 'bg-slate-700/50'
                  }`}>
                    <p className="text-orange-400 font-bold text-lg">
                      R$ {(plano.mensalidade_original_centavos / 100).toLocaleString('pt-BR')}/mês
                    </p>
                    <p className="text-slate-300 text-xs mt-1">
                      Adesão: R$ {(plano.adesao_original_centavos / 100).toLocaleString('pt-BR')}
                    </p>
                  </div>
                </div>
              </div>

              {/* Hover indicator */}
              {!isSelected && (
                <div className="text-slate-400 text-xs mt-2 group-hover:text-orange-400 transition">
                  Clique para selecionar →
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
