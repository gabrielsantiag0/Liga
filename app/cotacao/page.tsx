'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { supabase } from '@/lib/supabase/client';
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
      const response = await fetch('/api/cotacoes/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          user_id: user?.id,
          plano_selecionado: selectedPlano,
          resultado: result,
          valida_ate: result.valida_ate,
        }),
      });

      const data = await response.json();
      console.log('[SAVE] Resposta:', data);

      if (data.success && data.cotacao?.numero) {
        console.log('[EMAIL MODAL] Abrindo com #', data.cotacao.numero);
        setLastCotacaoNumero(data.cotacao.numero);
        setShowEmailModal(true);
        toast.success('Cotação salva com sucesso!');
      } else {
        console.log('[SAVE] Sem número retornado');
        toast.success(`Cotação com plano ${selectedPlano} salva com sucesso!`);
        setTimeout(() => {
          handleResetForm();
        }, 500);
      }
    } catch (err) {
      console.error('❌ Erro ao salvar:', err);
      toast.error('Erro ao salvar cotação');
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
              onSave={handleSavePlano}
              onContato={handleContatoVendedor}
              onSuccess={handleResetForm}
              loading={submitting}
            />
          </div>
        </div>
      </div>

      {/* Modal de Envio de Email */}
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
