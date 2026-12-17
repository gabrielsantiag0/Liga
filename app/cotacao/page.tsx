'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { supabase } from '@/lib/supabase/client';
import { fetchWithAuth } from '@/lib/api/client';
import { useRouter } from 'next/navigation';
import { useRequireAuth } from '@/hooks/useAuth';
import Image from 'next/image';
import PageHeader from '@/components/layout/PageHeader';
import VeiculoForm from '@/components/cotacao/VeiculoForm';
import ResultadoSection from '@/components/cotacao/ResultadoSection';
import EnviarPropostaModal from '@/components/email/EnviarPropostaModal';

interface QuotationResult {
  status: string;
  regional: string;
  tabela: string;
  categoria: string;
  faixa: number[];
  participacao: { tipo: string; bps: number; valor_centavos: number };
  cobra_rastreador: boolean;
  adesao_final_centavos: number;
  planos: Array<{
    plano: string;
    selecionado: boolean;
    mensalidade_original_centavos: number;
    adesao_original_centavos: number;
  }>;
}

export default function CotacaoPage() {
  const { user: authUser, loading: authLoading } = useRequireAuth(['admin', 'vendedor']);
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<QuotationResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [selectedPlano, setSelectedPlano] = useState<string | null>(null);
  const [formData, setFormData] = useState<any>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [lastCotacaoNumero, setLastCotacaoNumero] = useState<number | null>(null);
  const [showPostSaveModal, setShowPostSaveModal] = useState(false);
  const [lastSavedData, setLastSavedData] = useState<any>(null);

  useEffect(() => {
    const checkAuth = async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        setUser(data.session.user);
      } else {
        router.push('/login');
      }
      setLoading(false);
    };
    checkAuth();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  const handleCalculate = async (data: any) => {
    setFormData(data);
    setSubmitting(true);
    setSelectedPlano(null);
    
    try {
      const res = await fetch('/api/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      
      const result = await res.json();
      setResult(result);
    } catch (err) {
      console.error('❌ Erro:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSavePlano = async () => {
    if (!selectedPlano || !result || !formData) return;

    try {
      const response = await fetchWithAuth('/api/cotacoes/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          user_id: user?.id,
          plano_selecionado: selectedPlano,
          resultado: result,
          valida_ate: (result && 'valida_ate' in result) ? (result as any).valida_ate : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        }),
      });

      const data = await response.json();
      console.log('[SAVE] Resposta:', data);

      if (data.success) {
        setLastSavedData(data.cotacao);
        setShowPostSaveModal(true);
        toast.success('Cotação salva com sucesso!');
      } else {
        toast.error('Erro ao salvar cotação');
      }
    } catch (err) {
      console.error('❌ Erro ao salvar:', err);
      toast.error('Erro ao salvar cotação');
    }
  };

  const handleSaveOutOfTable = async () => {
    if (!result || !formData) return;

    try {
      const response = await fetch('/api/cotacoes/save-out-of-table', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user?.id,
          cliente_email: formData.cliente_email,
          cliente_celular: formData.cliente_celular,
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
            motivo: (result && 'motivo' in result) ? (result as any).motivo : 'nao_coberto',
            regional: (result && 'regional' in result) ? (result as any).regional : 'unknown',
          },
        }),
      });

      const data = await response.json();
      console.log('[SAVE-OUT-OF-TABLE] Resposta:', data);

      if (data.success) {
        setLastSavedData({ numero: data.numero, id: data.cotacao_id, cliente_email: formData.cliente_email });
        setShowPostSaveModal(true);
        toast.success('Solicitação salva com sucesso!');
      } else {
        toast.error('Erro ao salvar solicitação');
      }
    } catch (err) {
      console.error('❌ Erro ao salvar:', err);
      toast.error('Erro ao salvar solicitação');
    }
  };

  const handleContatoVendedor = async () => {
    if (!formData) return;

    const mensagem = `
👤 SOLICITANTE
Email: ${user?.email}
Data da Solicitação: ${new Date().toLocaleDateString('pt-BR')}

⚠️ MOTIVO DA SOLICITAÇÃO
Veículo fora da tabela de cobertura

📋 DADOS DO VEÍCULO
Marca: ${formData.marca}
Modelo: ${formData.modelo}
Ano: ${formData.ano_modelo}
Estado: ${formData.uf}
Valor FIPE: R$ ${(formData.valor_fipe_centavos / 100).toLocaleString('pt-BR')}

🔗 Solicitar negociação especial com gerente
    `;

    toast.success('Mensagem preparada! Envie ao seu gerente');
  };

  const handleResetForm = () => {
    setFormData({
      marca: '',
      modelo: '',
      ano_modelo: 0,
      uf: 'SP',
      valor_fipe_centavos: 0,
    });
    setResult(null);
    setSelectedPlano(null);
  };

  if (loading) return <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800" />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      <PageHeader title="Nova Cotação" userEmail={user?.email} />

      {/* CONTENT */}
      <div className="py-8 px-4">
        <div className="mx-auto max-w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <VeiculoForm onCalculate={handleCalculate} submitting={submitting} />
            
            <ResultadoSection
              resultado={result}
              formData={formData}
              user={user}
              selectedPlano={selectedPlano}
              onPlanoSelect={setSelectedPlano}
              onSave={result?.status === 'ok' ? handleSavePlano : handleSaveOutOfTable}
              onContato={handleContatoVendedor}
              onSuccess={handleResetForm}
              loading={submitting}
            />
          </div>
        </div>
      </div>

      {/* Modal Pós-Save: Enviar Email? */}
      {showPostSaveModal && lastSavedData && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-800 rounded-xl p-6 max-w-md w-full mx-4 border border-slate-700">
            <h3 className="text-xl font-bold text-white mb-4">Deseja enviar email?</h3>

            <div className="bg-slate-700/50 rounded-lg p-3 mb-6 border border-slate-600">
              <p className="text-sm text-slate-300 mb-2">📧 Email:</p>
              <p className="text-white font-medium">{formData?.cliente_email}</p>
            </div>

            <p className="text-slate-300 mb-6">
              {result?.status === 'ok'
                ? '✉️ Enviar proposta para este cliente?'
                : '✉️ Notificar cliente que a solicitação foi feita?'}
            </p>
            <p className="text-xs text-slate-400">
              {result?.status === 'ok'
                ? '(Proposta com detalhes dos planos)'
                : '(Cliente receberá confirmação da solicitação)'}
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowPostSaveModal(false);
                  handleResetForm();
                }}
                className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition font-medium"
              >
                Não, depois
              </button>
              <button
                onClick={async () => {
                  const isFora = result?.status !== 'ok';
                  const tipo = isFora ? 'fora' : 'coberta';

                  try {
                    if (tipo === 'fora') {
                      // Para fora da tabela: enviar notificação ao CLIENTE
                      const emailRes = await fetch('/api/email/send-proposta', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          proposta_id: lastSavedData.id,
                          email_destinatario: formData.cliente_email,
                          tipo_email: 'out-of-table-notification',
                        }),
                      });
                      const emailData = await emailRes.json();
                      if (!emailData.success) throw new Error(emailData.error);
                      toast.success('✅ Notificação enviada ao cliente!');
                    } else {
                      // Para coberto: enviar proposta ao cliente
                      const emailRes = await fetch('/api/email/send-proposta', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          proposta_id: lastSavedData.id,
                          email_destinatario: formData.cliente_email,
                        }),
                      });
                      const emailData = await emailRes.json();
                      if (!emailData.success) throw new Error(emailData.error);
                      toast.success('✅ Proposta enviada ao cliente!');
                    }
                  } catch (err) {
                    console.error('❌ Erro:', err);
                    toast.error('Erro ao enviar email');
                  }

                  setShowPostSaveModal(false);
                  handleResetForm();
                }}
                className="flex-1 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition font-medium"
              >
                ✉️ Enviar Email
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Envio de Email (legado) */}
      {lastCotacaoNumero && (
        <EnviarPropostaModal
          isOpen={showEmailModal}
          onClose={() => {
            setShowEmailModal(false);
            handleResetForm();
          }}
          cotacaoNumero={lastCotacaoNumero}
          marca={formData?.marca || 'Veículo'}
          onSuccess={() => {
            setShowEmailModal(false);
            handleResetForm();
          }}
        />
      )}
    </div>
  );
}
