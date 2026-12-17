'use client';

import { useState, useEffect } from 'react';
import { Save, AlertCircle, CheckCircle, Info, X } from 'lucide-react';
import toast from 'react-hot-toast';

const formatReal = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

interface Configuracao {
  taxaParticipacao: number;
  adesaoPadrao: number;
  validadeCotacao: number;
  taxaMinima: number;
  taxaMaxima: number;
  limiteValorFipe: number;
}

interface ConfiguracoesSectionProps {
  taxa_participacao: number;
  adesao_padrao: number;
  validade_dias: number;
  onTaxaChange: (taxa: number) => void;
  onAdesaoChange: (adesao: number) => void;
  onValidadeChange: (validade: number) => void;
  onSave: () => Promise<void>;
}

const configDefault: Configuracao = {
  taxaParticipacao: 7,
  adesaoPadrao: 249.99,
  validadeCotacao: 7,
  taxaMinima: 5,
  taxaMaxima: 15,
  limiteValorFipe: 300000,
};

const tooltips = {
  taxaParticipacao: 'Percentual de participação sobre o valor FIPE da cotação',
  adesaoPadrao: 'Valor padrão de adesão para todos os planos',
  validadeCotacao: 'Quantos dias uma cotação é válida antes de expirar',
  taxaMinima: 'Taxa mínima de participação permitida (piso)',
  taxaMaxima: 'Taxa máxima de participação permitida (teto)',
  limiteValorFipe: 'Valor máximo de FIPE para cotação automática',
};

export default function ConfiguracoesSection({ taxa_participacao, adesao_padrao, validade_dias, onTaxaChange, onAdesaoChange, onValidadeChange, onSave }: ConfiguracoesSectionProps) {
  const [config, setConfig] = useState<Configuracao>(configDefault);
  const [changed, setChanged] = useState(false);
  const [showSimular, setShowSimular] = useState(false);
  const [valorSimular, setValorSimular] = useState(100000);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    carregarConfiguracoes();
  }, []);

  const carregarConfiguracoes = async () => {
    try {
      const res = await fetch('/api/admin/configuracoes', { method: 'GET' });
      const data = await res.json();
      if (data.success && data.configuracoes) {
        setConfig(data.configuracoes);
      }
    } catch (err) {
      console.error('Erro ao carregar configurações:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (key: keyof Configuracao, value: number) => {
    setConfig(prev => ({ ...prev, [key]: value }));
    setChanged(true);
  };

  const handleSalvar = async () => {
    try {
      if (config.taxaMinima > config.taxaMaxima) {
        toast.error('Taxa mínima não pode ser maior que a máxima');
        return;
      }
      if (config.taxaParticipacao < config.taxaMinima || config.taxaParticipacao > config.taxaMaxima) {
        toast.error('Taxa deve estar entre o mínimo e máximo');
        return;
      }

      const res = await fetch('/api/admin/configuracoes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });

      const data = await res.json();
      if (data.success) {
        toast.success('✅ Configurações salvas com sucesso!');
        setChanged(false);
        if (onSalvar) onSalvar(config);
      } else {
        toast.error(data.error || 'Erro ao salvar');
      }
    } catch (err: any) {
      toast.error('Erro ao salvar configurações');
      console.error('Erro:', err);
    }
  };

  const simularCotacao = () => {
    const participacao = (valorSimular * config.taxaParticipacao) / 100;
    setShowSimular(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <span className="text-3xl">⚙️</span>
        <div>
          <h2 className="text-2xl font-bold text-white">Configurações do Sistema</h2>
          <p className="text-gray-400">Gerencie os parâmetros globais da plataforma</p>
        </div>
      </div>

      {/* Status */}
      <div className="bg-gradient-to-r from-green-500/10 to-green-400/10 border border-green-500/30 rounded-lg p-4 flex items-center gap-3">
        <CheckCircle size={24} className="text-green-400" />
        <div>
          <p className="text-sm font-semibold text-green-400">✓ Sistema Ativo</p>
          <p className="text-xs text-gray-300">Todas as cotações estão funcionando normalmente</p>
        </div>
      </div>

      {/* Configurações Principais */}
      <div className="bg-slate-800 border border-slate-600 rounded-lg p-6">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          📊 Configurações Principais
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Taxa de Participação */}
          <div className="bg-slate-700 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <label className="text-sm font-semibold text-white">Taxa de Participação (%)</label>
              <div className="group relative">
                <Info size={16} className="text-gray-400 cursor-help" />
                <div className="invisible group-hover:visible absolute z-10 w-48 bg-slate-900 text-gray-300 text-xs rounded p-2 bottom-full mb-2 left-0 border border-slate-600">
                  {tooltips.taxaParticipacao}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0.1"
                max="100"
                step="0.1"
                value={config.taxaParticipacao}
                onChange={(e) => handleChange('taxaParticipacao', parseFloat(e.target.value))}
                className="flex-1 bg-slate-600 text-white p-2 rounded border border-slate-500"
              />
              <span className="text-orange-400 font-bold text-lg">{config.taxaParticipacao}%</span>
            </div>
            <p className="text-xs text-gray-400 mt-2">Intervalo permitido: {config.taxaMinima}% - {config.taxaMaxima}%</p>
          </div>

          {/* Adesão Padrão */}
          <div className="bg-slate-700 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <label className="text-sm font-semibold text-white">Adesão Padrão (R$)</label>
              <div className="group relative">
                <Info size={16} className="text-gray-400 cursor-help" />
                <div className="invisible group-hover:visible absolute z-10 w-48 bg-slate-900 text-gray-300 text-xs rounded p-2 bottom-full mb-2 left-0 border border-slate-600">
                  {tooltips.adesaoPadrao}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={config.adesaoPadrao}
                onChange={(e) => handleChange('adesaoPadrao', parseFloat(e.target.value))}
                className="flex-1 bg-slate-600 text-white p-2 rounded border border-slate-500"
              />
              <span className="text-green-400 font-bold">{formatReal(config.adesaoPadrao)}</span>
            </div>
          </div>

          {/* Validade */}
          <div className="bg-slate-700 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <label className="text-sm font-semibold text-white">Validade da Cotação (dias)</label>
              <div className="group relative">
                <Info size={16} className="text-gray-400 cursor-help" />
                <div className="invisible group-hover:visible absolute z-10 w-48 bg-slate-900 text-gray-300 text-xs rounded p-2 bottom-full mb-2 left-0 border border-slate-600">
                  {tooltips.validadeCotacao}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                max="365"
                step="1"
                value={config.validadeCotacao}
                onChange={(e) => handleChange('validadeCotacao', parseInt(e.target.value))}
                className="flex-1 bg-slate-600 text-white p-2 rounded border border-slate-500"
              />
              <span className="text-blue-400 font-bold">{config.validadeCotacao} dias</span>
            </div>
          </div>

          {/* Limite Valor FIPE */}
          <div className="bg-slate-700 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <label className="text-sm font-semibold text-white">Limite Valor FIPE (R$)</label>
              <div className="group relative">
                <Info size={16} className="text-gray-400 cursor-help" />
                <div className="invisible group-hover:visible absolute z-10 w-48 bg-slate-900 text-gray-300 text-xs rounded p-2 bottom-full mb-2 left-0 border border-slate-600">
                  {tooltips.limiteValorFipe}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="10000"
                step="10000"
                value={config.limiteValorFipe}
                onChange={(e) => handleChange('limiteValorFipe', parseInt(e.target.value))}
                className="flex-1 bg-slate-600 text-white p-2 rounded border border-slate-500"
              />
              <span className="text-purple-400 font-bold text-sm">{formatReal(config.limiteValorFipe)}</span>
            </div>
          </div>
        </div>

        {/* Limites de Taxa */}
        <div className="mt-6 bg-slate-700 p-4 rounded-lg">
          <h4 className="text-sm font-bold text-white mb-4">🎯 Limites de Taxa</h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-300 block mb-2">Taxa Mínima (%)</label>
              <input
                type="number"
                min="0.1"
                step="0.1"
                value={config.taxaMinima}
                onChange={(e) => handleChange('taxaMinima', parseFloat(e.target.value))}
                className="w-full bg-slate-600 text-white p-2 rounded border border-slate-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-300 block mb-2">Taxa Máxima (%)</label>
              <input
                type="number"
                min="0.1"
                step="0.1"
                value={config.taxaMaxima}
                onChange={(e) => handleChange('taxaMaxima', parseFloat(e.target.value))}
                className="w-full bg-slate-600 text-white p-2 rounded border border-slate-500"
              />
            </div>
          </div>
        </div>

        {/* Avisos */}
        {config.taxaParticipacao < config.taxaMinima && (
          <div className="mt-4 bg-red-500/10 border border-red-500/30 rounded p-3 flex gap-2">
            <AlertCircle size={18} className="text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-400">⚠️ Taxa de participação abaixo do mínimo ({config.taxaMinima}%)</p>
          </div>
        )}

        {config.taxaParticipacao > config.taxaMaxima && (
          <div className="mt-4 bg-red-500/10 border border-red-500/30 rounded p-3 flex gap-2">
            <AlertCircle size={18} className="text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-400">⚠️ Taxa de participação acima do máximo ({config.taxaMaxima}%)</p>
          </div>
        )}
      </div>

      {/* Simulador */}
      <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 space-y-3">
        <div>
          <p className="text-sm font-semibold text-blue-400">💡 Simulador de Participação</p>
          <p className="text-xs text-gray-300">Veja como a taxa atual afeta uma cotação</p>
        </div>
        <div className="flex gap-3 items-end">
          <div className="flex-1">
            <label className="text-xs text-gray-400 block mb-1">Valor FIPE para simular</label>
            <div className="flex gap-2">
              <input
                type="number"
                min="10000"
                step="10000"
                value={valorSimular || ''}
                onChange={(e) => {
                  const val = e.target.value ? parseInt(e.target.value) : 0;
                  setValorSimular(val);
                }}
                placeholder="Ex: 150000"
                className="bg-slate-700 text-white p-2 rounded border border-slate-600 flex-1"
              />
              <div className="bg-slate-700 text-blue-300 p-2 rounded border border-slate-600 font-semibold whitespace-nowrap">
                {valorSimular > 0 ? formatReal(valorSimular) : 'R$ 0,00'}
              </div>
            </div>
          </div>
          <button
            onClick={simularCotacao}
            disabled={valorSimular <= 0}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded font-medium text-sm"
          >
            Simular
          </button>
        </div>
      </div>

      {/* Resultado da Simulação */}
      {showSimular && (
        <div className="bg-gradient-to-br from-blue-500/20 to-blue-400/10 border border-blue-500/50 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white">📊 Resultado da Simulação</h3>
            <button onClick={() => setShowSimular(false)} className="text-gray-400 hover:text-white">
              <X size={20} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-800 p-3 rounded">
              <p className="text-xs text-gray-400 mb-1">Valor FIPE</p>
              <p className="text-xl font-bold text-white">{formatReal(valorSimular)}</p>
            </div>
            <div className="bg-slate-800 p-3 rounded">
              <p className="text-xs text-gray-400 mb-1">Taxa Aplicada</p>
              <p className="text-xl font-bold text-orange-400">{config.taxaParticipacao}%</p>
            </div>
          </div>

          <div className="bg-blue-900/30 border border-blue-500/50 p-4 rounded-lg">
            <p className="text-xs text-gray-300 mb-2">Valor de Participação</p>
            <p className="text-3xl font-bold text-blue-300">{formatReal((valorSimular * config.taxaParticipacao) / 100)}</p>
            <p className="text-xs text-gray-400 mt-1">+ Adesão {formatReal(config.adesaoPadrao)} = Total {formatReal(((valorSimular * config.taxaParticipacao) / 100) + config.adesaoPadrao)}</p>
          </div>
        </div>
      )}

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg p-4">
          <p className="text-xs text-orange-100 uppercase font-semibold mb-1">Taxa Atual</p>
          <p className="text-3xl font-bold text-white">{config.taxaParticipacao}%</p>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg p-4">
          <p className="text-xs text-green-100 uppercase font-semibold mb-1">Adesão Padrão</p>
          <p className="text-2xl font-bold text-white">{formatReal(config.adesaoPadrao)}</p>
        </div>
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-4">
          <p className="text-xs text-blue-100 uppercase font-semibold mb-1">Validade</p>
          <p className="text-3xl font-bold text-white">{config.validadeCotacao} dias</p>
        </div>
      </div>

      {/* Botão Salvar */}
      <button
        onClick={handleSalvar}
        disabled={!changed}
        className="w-full flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-500 text-white py-3 rounded-lg font-semibold transition"
      >
        <Save size={20} />
        {changed ? 'Salvar Configurações' : 'Nenhuma alteração'}
      </button>
    </div>
  );
}
