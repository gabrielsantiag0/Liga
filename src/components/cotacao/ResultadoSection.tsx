'use client';

import { useState } from 'react';
import { Loader, CheckCircle2, AlertTriangle } from 'lucide-react';
import PlanoSelector from './PlanoSelector';

interface Resultado {
  status: string;
  planos: Array<{
    plano: string;
    mensalidade_original_centavos: number;
    adesao_original_centavos: number;
  }>;
  motivo?: string;
}

interface ResultadoSectionProps {
  resultado: Resultado | null;
  formData: any;
  user: any;
  selectedPlano: string | null;
  onPlanoSelect: (plano: string) => void;
  onSave: () => void;
  onContato: () => void;
  onSuccess?: () => void;
  loading: boolean;
}

export default function ResultadoSection({
  resultado,
  formData,
  user,
  selectedPlano,
  onPlanoSelect,
  onSave,
  onContato,
  onSuccess,
  loading,
}: ResultadoSectionProps) {
  const [clienteEmail, setClienteEmail] = useState(formData?.cliente_email || '');
  const [clienteTelefone, setClienteTelefone] = useState(formData?.cliente_telefone || '');

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-7 border border-slate-700/50 shadow-2xl h-96 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader className="w-12 h-12 text-orange-400 animate-spin" />
          <p className="text-slate-400 text-lg">Calculando cotação...</p>
        </div>
      </div>
    );
  }

  if (!resultado || !formData) {
    return (
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-7 border border-slate-700/50 shadow-2xl h-96 flex items-center justify-center">
        <p className="text-slate-400 text-center text-lg">
          Preencha o formulário e clique em<br /><span className="text-orange-400 font-semibold">"Calcular Cotação"</span>
        </p>
      </div>
    );
  }

  if (resultado.status !== 'ok') {
    return (
      <div className="bg-gradient-to-br from-amber-900/30 to-amber-950/30 rounded-xl p-7 border border-amber-700/50 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <AlertTriangle className="w-6 h-6 text-amber-400" />
          <h3 className="text-xl font-bold text-amber-300">Veículo Fora da Tabela</h3>
        </div>

        <div className="bg-white/5 rounded-lg p-5 mb-6 border border-amber-500/20">
          <p className="text-amber-200 mb-2">
            {resultado.motivo === 'acima_do_teto'
              ? '💰 O valor FIPE deste veículo está acima do limite de cobertura'
              : '🚗 Este modelo não está incluído em nossos planos de cobertura'}
          </p>
          <p className="text-sm text-amber-300/70">
            Mas não se preocupe! Você pode solicitar uma análise gerencial para possível negociação especial.
          </p>
        </div>

        <div className="bg-white/5 rounded-lg p-4 mb-4 border border-amber-500/20">
          <div className="mb-3">
            <label className="text-amber-200 block mb-2 text-sm font-semibold">📧 Email do Cliente *</label>
            <input
              type="email"
              value={clienteEmail}
              onChange={(e) => setClienteEmail(e.target.value)}
              placeholder="cliente@example.com"
              className="w-full bg-slate-700 text-white p-3 rounded-lg border border-slate-600"
            />
          </div>
          <div>
            <label className="text-amber-200 block mb-2 text-sm font-semibold">📱 Telefone do Cliente</label>
            <input
              type="tel"
              value={clienteTelefone}
              onChange={(e) => setClienteTelefone(e.target.value)}
              placeholder="(11) 99999-9999"
              className="w-full bg-slate-700 text-white p-3 rounded-lg border border-slate-600"
            />
          </div>
        </div>

        <button
          onClick={() => {
            if (!clienteEmail) {
              alert('Preencha o email do cliente!');
              return;
            }
            formData.cliente_email = clienteEmail;
            formData.cliente_telefone = clienteTelefone;
            onSave();
          }}
          className="w-full px-6 py-4 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          💾 Solicitar Negociação Especial
        </button>

        <p className="text-xs text-slate-400 text-center mt-4">
          Seus dados serão enviados ao time de vendas para análise
        </p>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-emerald-900/30 to-emerald-950/30 rounded-xl p-7 border border-emerald-700/50 shadow-2xl">
      <div className="flex items-center gap-3 mb-6">
        <CheckCircle2 className="w-6 h-6 text-emerald-400" />
        <h3 className="text-xl font-bold text-emerald-300">✓ Veículo Coberto!</h3>
      </div>

      <div className="mb-6">
        <p className="text-slate-300 mb-4 font-semibold">Escolha seu plano:</p>
        <PlanoSelector
          planos={resultado.planos}
          selectedPlano={selectedPlano}
          onSelect={onPlanoSelect}
        />
      </div>

      <div className="bg-white/5 rounded-lg p-4 mb-4 border border-emerald-500/20">
        <div className="mb-3">
          <label className="text-emerald-200 block mb-2 text-sm font-semibold">📧 Email do Cliente *</label>
          <input
            type="email"
            value={clienteEmail}
            onChange={(e) => setClienteEmail(e.target.value)}
            placeholder="cliente@example.com"
            className="w-full bg-slate-700 text-white p-3 rounded-lg border border-slate-600"
          />
        </div>
        <div>
          <label className="text-emerald-200 block mb-2 text-sm font-semibold">📱 Telefone do Cliente</label>
          <input
            type="tel"
            value={clienteTelefone}
            onChange={(e) => setClienteTelefone(e.target.value)}
            placeholder="(11) 99999-9999"
            className="w-full bg-slate-700 text-white p-3 rounded-lg border border-slate-600"
          />
        </div>
      </div>

      <button
        onClick={() => {
          if (!clienteEmail) {
            alert('Preencha o email do cliente!');
            return;
          }
          formData.cliente_email = clienteEmail;
          formData.cliente_telefone = clienteTelefone;
          onSave();
        }}
        disabled={!selectedPlano || loading}
        className="w-full px-6 py-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        💾 Salvar Cotação
      </button>
    </div>
  );
}
