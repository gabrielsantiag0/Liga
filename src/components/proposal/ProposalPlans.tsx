'use client';

import { Check } from 'lucide-react';

interface ProposalPlansProps {
  proposta: any;
}

const formatReal = (centavos: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(centavos / 100);
};

export default function ProposalPlans({ proposta }: ProposalPlansProps) {
  const resultado = proposta.resultado;

  if (!resultado.planos || resultado.planos.length === 0) {
    return (
      <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-6">
        <p className="text-red-400 text-center">❌ Nenhum plano disponível para este veículo</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">📋 Planos Disponíveis</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {resultado.planos.map((plano: any, idx: number) => (
          <div
            key={idx}
            className={`rounded-lg border-2 p-6 transition ${
              plano.selecionado
                ? 'bg-white border-orange-500 shadow-lg'
                : 'bg-white border-yellow-200 hover:border-orange-400 shadow-md'
            }`}
          >
            {plano.selecionado && (
              <div className="flex items-center gap-2 mb-4 pb-4 border-b border-orange-200">
                <Check size={20} className="text-orange-500" />
                <span className="text-orange-600 font-bold">SELECIONADO</span>
              </div>
            )}

            <h3 className="text-xl font-bold text-gray-800 capitalize mb-2">
              {plano.plano === 'essencial' ? '🛡️ Essencial' : '⭐ Principal'}
            </h3>

            <p className="text-gray-600 text-sm mb-4">
              {plano.plano === 'essencial'
                ? 'Cobertura básica com 19 serviços'
                : 'Cobertura completa com 21 serviços'}
            </p>

            <div className="space-y-3 mb-6">
              <div className="bg-yellow-50 rounded p-3 border border-yellow-200">
                <p className="text-gray-600 text-xs mb-1">Mensalidade</p>
                <p className="text-gray-900 font-bold text-lg">
                  {formatReal(plano.mensalidade_final_centavos)}
                </p>
                <p className="text-gray-500 text-xs mt-1">
                  {plano.adicionais_centavos > 0 && `+ ${formatReal(plano.adicionais_centavos)} em adicionais`}
                </p>
              </div>

              <div className="bg-yellow-50 rounded p-3 border border-yellow-200">
                <p className="text-gray-600 text-xs mb-1">Adesão (primeira vez)</p>
                <p className="text-gray-900 font-bold text-lg">
                  {formatReal(plano.adesao_final_centavos)}
                </p>
              </div>

              <div className="bg-green-50 border-2 border-green-300 rounded p-3">
                <p className="text-green-700 text-xs mb-1 font-semibold">Total do 1º Mês</p>
                <p className="text-green-700 font-bold text-lg">
                  {formatReal(plano.mensalidade_final_centavos + plano.adesao_final_centavos)}
                </p>
              </div>
            </div>

            {/* Serviços */}
            <div className="mb-4 p-3 bg-gray-50 rounded border border-gray-200">
              <p className="text-xs font-semibold text-gray-700 mb-2 uppercase">Serviços Inclusos</p>
              <ul className="text-xs text-gray-600 space-y-1">
                {plano.plano === 'essencial' ? (
                  <>
                    <li>✓ Reboque até 100 km</li>
                    <li>✓ Guincho simples</li>
                    <li>✓ Assistência 24h</li>
                    <li>✓ Cobertura em via</li>
                    <li>✓ Combustível emergência</li>
                    <li>✓ Abertura de porta</li>
                    <li>✓ Primeiros socorros</li>
                    <li>✓ Troca de pneu</li>
                    <li>✓ Desembaçador</li>
                    <li>✓ Bateria</li>
                    <li>✓ Correia</li>
                    <li>✓ Óleo</li>
                    <li>✓ Velas</li>
                    <li>✓ Fusível</li>
                    <li>✓ Lâmpadas</li>
                    <li>✓ Mangueiras</li>
                    <li>✓ +4 serviços</li>
                  </>
                ) : (
                  <>
                    <li>✓ Reboque até 150 km</li>
                    <li>✓ Guincho recuperação</li>
                    <li>✓ Assistência VIP 24h</li>
                    <li>✓ Aluguel carro substituto</li>
                    <li>✓ Serviços exclusivos</li>
                    <li>✓ Cobertura completa</li>
                    <li>✓ Combustível emergência</li>
                    <li>✓ Abertura de porta</li>
                    <li>✓ Primeiros socorros</li>
                    <li>✓ Troca de pneu</li>
                    <li>✓ Desembaçador</li>
                    <li>✓ Bateria</li>
                    <li>✓ Correia</li>
                    <li>✓ Óleo</li>
                    <li>✓ Velas</li>
                    <li>✓ Fusível</li>
                    <li>✓ Lâmpadas</li>
                    <li>✓ +4 serviços</li>
                  </>
                )}
              </ul>
            </div>

            {!plano.selecionado && (
              <div className="w-full py-3 rounded-lg font-bold bg-gray-100 text-gray-500 text-center cursor-not-allowed opacity-50">
                Plano não selecionado
              </div>
            )}
            {plano.selecionado && (
              <button
                disabled
                className="w-full py-2 rounded-lg font-bold bg-green-500 text-white opacity-75 cursor-default"
              >
                ✓ Plano Escolhido para você
              </button>
            )}
          </div>
        ))}
      </div>

      {resultado.participacao && (
        <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-6">
          <h3 className="text-gray-800 font-bold mb-3">ℹ️ Informações da Cotação</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-gray-600">Valor FIPE</p>
              <p className="text-gray-900 font-bold">
                {proposta.valor_fipe_centavos ? formatReal(proposta.valor_fipe_centavos) : 'R$ -'}
              </p>
            </div>
            <div>
              <p className="text-gray-600">Taxa Aplicada</p>
              <p className="text-gray-900 font-bold">{resultado.participacao.bps / 100}%</p>
            </div>
            <div>
              <p className="text-gray-600">Regional</p>
              <p className="text-gray-900 font-bold capitalize">{resultado.regional}</p>
            </div>
            <div>
              <p className="text-gray-600">Tabela</p>
              <p className="text-gray-900 font-bold text-xs">{resultado.tabela}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
