'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { calculateQuote } from '@/lib/cotacao/calculator';
import { QuoteInput } from '@/lib/cotacao/types';

const ESTADOS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA',
  'MT', 'MS', 'MG', 'PA', 'PB', 'PE', 'PI', 'RJ', 'RN', 'RS',
  'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
];

export default function NovaNegociacaoPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [quote, setQuote] = useState<any>(null);

  // Cliente
  const [cliente, setCliente] = useState({
    nome: '',
    email: '',
    telefone: '',
  });

  // Veículo
  const [veiculo, setVeiculo] = useState({
    marca: '',
    modelo: '',
    ano: new Date().getFullYear(),
    placa: '',
    uf: 'SP',
    valor_fipe: '',
  });

  const handleQuoteClick = async () => {
    if (!veiculo.marca || !veiculo.modelo || !veiculo.valor_fipe) {
      alert('Preencha todos os campos do veículo');
      return;
    }

    setLoading(true);

    try {
      const input: QuoteInput = {
        data: new Date().toISOString().split('T')[0],
        base: 'ligados-internos',
        uf: veiculo.uf,
        tipo: 'carro',
        marca: veiculo.marca,
        modelo: veiculo.modelo,
        ano_modelo: veiculo.ano,
        valor_fipe_centavos: parseInt(veiculo.valor_fipe) * 100,
      };

      const result = await calculateQuote(input);
      setQuote(result);
      setStep(3);
    } catch (err) {
      alert('Erro ao calcular cotação');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Nova Negociação</h1>

      {/* Progress */}
      <div className="flex gap-4 mb-8">
        <div
          className={`flex-1 h-2 rounded ${
            step >= 1 ? 'bg-blue-600' : 'bg-gray-300'
          }`}
        ></div>
        <div
          className={`flex-1 h-2 rounded ${
            step >= 2 ? 'bg-blue-600' : 'bg-gray-300'
          }`}
        ></div>
        <div
          className={`flex-1 h-2 rounded ${
            step >= 3 ? 'bg-blue-600' : 'bg-gray-300'
          }`}
        ></div>
      </div>

      {/* Step 1: Cliente */}
      {step === 1 && (
        <div className="bg-white rounded-lg shadow p-8 max-w-2xl">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">1. Dados do Cliente</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nome Completo
              </label>
              <input
                type="text"
                value={cliente.nome}
                onChange={(e) => setCliente({ ...cliente, nome: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="João Silva"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                E-mail
              </label>
              <input
                type="email"
                value={cliente.email}
                onChange={(e) => setCliente({ ...cliente, email: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="joao@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Telefone/WhatsApp
              </label>
              <input
                type="tel"
                value={cliente.telefone}
                onChange={(e) => setCliente({ ...cliente, telefone: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="(11) 99999-9999"
              />
            </div>

            <button
              onClick={() => setStep(2)}
              className="w-full bg-blue-600 text-white font-semibold py-2 rounded-lg hover:bg-blue-700 transition mt-6"
            >
              Próximo →
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Veículo */}
      {step === 2 && (
        <div className="bg-white rounded-lg shadow p-8 max-w-2xl">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">2. Dados do Veículo</h2>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Marca
                </label>
                <input
                  type="text"
                  value={veiculo.marca}
                  onChange={(e) => setVeiculo({ ...veiculo, marca: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Hyundai"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Modelo
                </label>
                <input
                  type="text"
                  value={veiculo.modelo}
                  onChange={(e) => setVeiculo({ ...veiculo, modelo: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Creta Attitude 1.6"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ano
                </label>
                <input
                  type="number"
                  value={veiculo.ano}
                  onChange={(e) => setVeiculo({ ...veiculo, ano: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  min="1990"
                  max="2025"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Placa
                </label>
                <input
                  type="text"
                  value={veiculo.placa}
                  onChange={(e) => setVeiculo({ ...veiculo, placa: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="ABC-1234"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Estado (UF)
                </label>
                <select
                  value={veiculo.uf}
                  onChange={(e) => setVeiculo({ ...veiculo, uf: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  {ESTADOS.map((uf) => (
                    <option key={uf} value={uf}>
                      {uf}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Valor FIPE (R$)
                </label>
                <input
                  type="number"
                  value={veiculo.valor_fipe}
                  onChange={(e) => setVeiculo({ ...veiculo, valor_fipe: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="77829"
                  step="1000"
                />
              </div>
            </div>

            <div className="flex gap-4 mt-6">
              <button
                onClick={() => setStep(1)}
                className="flex-1 bg-gray-300 text-gray-800 font-semibold py-2 rounded-lg hover:bg-gray-400 transition"
              >
                ← Voltar
              </button>

              <button
                onClick={handleQuoteClick}
                disabled={loading}
                className="flex-1 bg-blue-600 text-white font-semibold py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
              >
                {loading ? 'Calculando...' : 'Calcular Cotação →'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Resultado */}
      {step === 3 && quote && (
        <div className="bg-white rounded-lg shadow p-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">3. Resultado da Cotação</h2>

          {quote.status === 'ok' ? (
            <div>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                <p className="text-green-800 font-semibold">✓ Cotação disponível!</p>
                <p className="text-green-700 text-sm mt-1">Veículo: {veiculo.marca} {veiculo.modelo}</p>
              </div>

              <div className="grid grid-cols-2 gap-6 mb-6">
                {quote.planos?.map((plano: any) => (
                  <div key={plano.plano} className="border border-gray-200 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2 capitalize">
                      {plano.plano}
                    </h3>
                    <div className="text-3xl font-bold text-blue-600 mb-2">
                      R$ {(plano.mensalidade_final_centavos / 100).toFixed(2)}
                      <span className="text-sm text-gray-600">/mês</span>
                    </div>
                    <p className="text-gray-600 text-sm">
                      Adesão: R$ {(plano.adesao_final_centavos / 100).toFixed(2)}
                    </p>
                    <p className="text-gray-600 text-sm mt-2">
                      Serviços: {plano.qtd_servicos}
                    </p>
                  </div>
                ))}
              </div>

              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <p className="text-gray-700 text-sm">
                  <strong>Participação em evento:</strong> R$ {(quote.participacao?.valor_centavos / 100).toFixed(2)}
                </p>
                <p className="text-gray-700 text-sm mt-1">
                  <strong>Válida até:</strong> {new Date(quote.valida_ate).toLocaleDateString('pt-BR')}
                </p>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => setStep(2)}
                  className="flex-1 bg-gray-300 text-gray-800 font-semibold py-2 rounded-lg hover:bg-gray-400 transition"
                >
                  ← Voltar
                </button>

                <button
                  onClick={() => {
                    // Aqui salvaria e redirecionaria para proposta
                    alert('Cotação salva! Próximo: proposta e negociação');
                  }}
                  className="flex-1 bg-green-600 text-white font-semibold py-2 rounded-lg hover:bg-green-700 transition"
                >
                  Gerar Proposta →
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-800 font-semibold">✗ Cotação não disponível</p>
              <p className="text-red-700 text-sm mt-1">Motivo: {quote.motivo}</p>
              <button
                onClick={() => setStep(2)}
                className="mt-4 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
              >
                Tentar outro veículo
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
