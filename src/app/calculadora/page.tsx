'use client';

import { useState } from 'react';

export default function Calculadora() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  const handleCalculate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    const formData = new FormData(e.currentTarget);
    const input = {
      data: formData.get('data'),
      base: formData.get('base'),
      uf: formData.get('uf'),
      tipo: formData.get('tipo'),
      marca: formData.get('marca'),
      modelo: formData.get('modelo'),
      ano_modelo: parseInt(formData.get('ano_modelo') as string),
      valor_fipe_centavos: parseInt(formData.get('valor_fipe') as string) * 100,
      plano: formData.get('plano'),
      cupom_pct: formData.get('cupom_pct') ? parseInt(formData.get('cupom_pct') as string) : undefined,
    };

    try {
      const res = await fetch('/api/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.mensagem || 'Erro ao calcular');
        return;
      }

      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-purple-700 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow-2xl p-8">
          <h1 className="text-4xl font-bold mb-2 text-gray-800">🚗 Calculadora de Cotação</h1>
          <p className="text-gray-600 mb-8">Sistema de Proteção Veicular LIGA</p>

          <form onSubmit={handleCalculate} className="grid grid-cols-2 gap-6 mb-8">
            {/* Dados da Cotação */}
            <div className="col-span-2">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Dados da Cotação</h2>
            </div>

            <input type="date" name="data" defaultValue="2026-12-14" required className="border p-3 rounded" />
            <input type="text" name="base" placeholder="Base (ex: SP-01)" required className="border p-3 rounded" />
            <input type="text" name="uf" placeholder="UF (ex: SP)" required className="border p-3 rounded" />

            <select name="tipo" required className="border p-3 rounded">
              <option value="">Tipo de Veículo</option>
              <option value="carro">Carro</option>
              <option value="moto">Moto</option>
              <option value="caminhao">Caminhão</option>
            </select>

            {/* Dados do Veículo */}
            <div className="col-span-2 mt-4">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Dados do Veículo</h2>
            </div>

            <input type="text" name="marca" placeholder="Marca (ex: Hyundai)" required className="border p-3 rounded" />
            <input type="text" name="modelo" placeholder="Modelo (ex: Creta Attitude 1.6)" required className="border p-3 rounded" />
            <input type="number" name="ano_modelo" placeholder="Ano do Modelo" required className="border p-3 rounded" />
            <input type="number" name="valor_fipe" placeholder="Valor FIPE (R$)" step="0.01" required className="border p-3 rounded" />

            {/* Ajustes */}
            <div className="col-span-2 mt-4">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Ajustes (Opcional)</h2>
            </div>

            <select name="plano" className="border p-3 rounded">
              <option value="">Plano (opcional)</option>
              <option value="Essencial">Essencial</option>
              <option value="Principal">Principal</option>
              <option value="Motocicleta">Motocicleta</option>
            </select>

            <select name="cupom_pct" className="border p-3 rounded">
              <option value="">Cupom (opcional)</option>
              <option value="5">5%</option>
              <option value="10">10%</option>
              <option value="15">15%</option>
            </select>

            <button
              type="submit"
              disabled={loading}
              className="col-span-2 bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
            >
              {loading ? '⏳ Calculando...' : '🚀 Calcular Cotação'}
            </button>
          </form>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded mb-6">
              <strong>❌ Erro:</strong> {error}
            </div>
          )}

          {result && (
            <div className="bg-green-50 border border-green-200 p-6 rounded">
              <h2 className="text-2xl font-bold text-green-800 mb-4">✅ Resultado da Cotação</h2>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-gray-600">Status</p>
                  <p className="text-2xl font-bold text-green-600">{result.status}</p>
                </div>
                <div>
                  <p className="text-gray-600">Regional</p>
                  <p className="text-2xl font-bold">{result.regional}</p>
                </div>
              </div>

              {result.planos && result.planos.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-xl font-bold mb-4">Planos Disponíveis</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {result.planos.map((plano: any) => (
                      <div key={plano.plano} className="border border-gray-300 p-4 rounded">
                        <h4 className="font-bold text-lg mb-2">{plano.plano}</h4>
                        <div className="space-y-2 text-sm">
                          <p>💰 Mensalidade: <strong>R$ {(plano.mensalidade_final_centavos / 100).toFixed(2)}</strong></p>
                          <p>🔑 Adesão: <strong>R$ {(plano.adesao_original_centavos / 100).toFixed(2)}</strong></p>
                          <p>📊 Participação: <strong>R$ {(result.participacao?.valor_centavos / 100).toFixed(2)}</strong></p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.motivo && (
                <div className="bg-yellow-50 border border-yellow-200 p-4 rounded">
                  <p className="text-yellow-800"><strong>⚠️ Motivo:</strong> {result.motivo}</p>
                </div>
              )}

              <details className="mt-6 p-4 bg-gray-100 rounded">
                <summary className="cursor-pointer font-bold">📋 JSON Completo</summary>
                <pre className="mt-4 overflow-auto text-xs">{JSON.stringify(result, null, 2)}</pre>
              </details>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
