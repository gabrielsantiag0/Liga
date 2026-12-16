'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { Loader, CheckCircle2, AlertTriangle, Mail } from 'lucide-react';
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
  const [sendingEmail, setSendingEmail] = useState(false);

  const handleSendEmail = async () => {
    if (!user || !formData) {
      toast.error('Dados incompletos');
      return;
    }

    setSendingEmail(true);
    try {
      // 1. Salvar cotação no histórico
      const saveRes = await fetch('/api/cotacoes/save-out-of-table', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id,
          entrada: {
            marca: formData.marca,
            modelo: formData.modelo,
            ano_modelo: formData.ano_modelo,
            uf: formData.uf,
            valor_fipe_centavos: formData.valor_fipe_centavos,
            tipo: 'carro',
          },
          resultado: {
            status: 'fora_da_tabela',
            motivo: resultado?.motivo || 'nao_coberto',
            regional: resultado?.regional || 'unknown',
          },
        }),
      });

      const saveData = await saveRes.json();
      if (!saveData.success) throw new Error(saveData.error);

      // 2. Enviar email ao vendedor
      const emailRes = await fetch('/api/email/out-of-table', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          solicitante_nome: user.user_metadata?.full_name || user.email,
          solicitante_email: user.email,
          veiculo_marca: formData.marca,
          veiculo_modelo: formData.modelo,
          veiculo_ano: formData.ano_modelo,
          veiculo_uf: formData.uf,
          valor_fipe_centavos: formData.valor_fipe_centavos,
          motivo: resultado?.motivo || 'nao_coberto',
        }),
      });

      const emailData = await emailRes.json();
      if (!emailData.success) throw new Error(emailData.error);

      toast.success('✅ Solicitação enviada! Vendedor será notificado.');

      // Limpar form após sucesso
      if (onSuccess) {
        setTimeout(() => onSuccess(), 500);
      }
    } catch (err) {
      console.error('[SEND-EMAIL] ❌ Erro:', err);
      toast.error('Erro ao processar solicitação');
    } finally {
      setSendingEmail(false);
    }
  };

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

        <button
          onClick={handleSendEmail}
          disabled={sendingEmail}
          className="w-full px-6 py-4 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold rounded-lg flex items-center justify-center gap-2 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {sendingEmail ? (
            <>
              <Loader className="w-5 h-5 animate-spin" />
              Enviando...
            </>
          ) : (
            <>
              <Mail className="w-5 h-5" />
              Solicitar Negociação Especial
            </>
          )}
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

      <button
        onClick={onSave}
        disabled={!selectedPlano || loading}
        className="w-full px-6 py-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        💾 Salvar Cotação
      </button>
    </div>
  );
}
