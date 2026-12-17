'use client';

import { useEffect, useState, use } from 'react';
import { ChevronLeft, Download, Home, Check, ThumbsUp, ThumbsDown } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

interface ProposalData {
  numero: number;
  entrada: {
    marca: string;
    modelo: string;
    ano_modelo: number;
    uf: string;
    valor_fipe_centavos: number;
  };
  resultado: {
    categoria: string;
    taxa: number;
    planos: Array<{
      plano: string;
      selecionado?: boolean;
      qtd_servicos: number;
      mensalidade_original_centavos: number;
      mensalidade_final_centavos: number;
      adesao_original_centavos: number;
      adesao_final_centavos: number;
    }>;
  };
}

export default function ProposalPage({ params }: any) {
  const { uuid } = use(params);
  const [proposal, setProposal] = useState<ProposalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [respondendo, setRespondendo] = useState(false);
  const [jáRespondeu, setJáRespondeu] = useState(false);
  const [respostaCliente, setRespostaCliente] = useState<'aceita' | 'rejeita' | null>(null);

  useEffect(() => {
    if (!uuid) return;

    const carregarProposta = async () => {
      try {
        const res = await fetch(`/api/proposta/${uuid}`);
        const data = await res.json();

        if (data.success) {
          setProposal(data.proposta);

          // Verificar se já foi respondida
          const statusRes = await fetch(`/api/negociacoes/status/${uuid}`);
          const statusData = await statusRes.json();

          if (statusData.success && statusData.respondida) {
            setJáRespondeu(true);
            setRespostaCliente(statusData.resposta);
          }
        }
      } catch (err) {
        console.error('Erro ao carregar proposta:', err);
      } finally {
        setLoading(false);
      }
    };

    carregarProposta();
  }, [uuid]);

  const handleDownloadPDF = () => {
    window.print();
  };

  const handleResponder = async (resposta: 'aceita' | 'rejeita') => {
    if (respondendo || jáRespondeu) return;

    setRespondendo(true);
    try {
      const planoSelecionado = proposal?.resultado.planos.find(p => p.selecionado)?.plano;

      const res = await fetch('/api/negociacoes/responder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cotacao_id: uuid,
          resposta,
          plano_aceito: resposta === 'aceita' ? planoSelecionado : null,
          motivo_rejeicao: resposta === 'rejeita' ? 'Cliente rejeitou via proposta' : null
        })
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error);

      setJáRespondeu(true);
      setRespostaCliente(resposta);
      toast.success(data.message);

      // Rolar para o topo para ver a mensagem
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error('Erro:', error);
      toast.error('Erro ao processar sua resposta. Tente novamente!');
    } finally {
      setRespondendo(false);
    }
  };

  if (loading || !proposal) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-300 via-yellow-300 to-orange-200 flex items-center justify-center px-4">
        {loading ? (
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-orange-500/30 border-t-orange-500 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-800 font-semibold">Carregando proposta...</p>
          </div>
        ) : (
          <div className="text-center">
            <p className="text-gray-800 font-semibold mb-4">Proposta não encontrada</p>
            <Link href="/dashboard" className="text-orange-600 hover:text-orange-700 font-semibold">
              Voltar ao Dashboard
            </Link>
          </div>
        )}
      </div>
    );
  }

  // Se for cotação FORA DA TABELA, renderizar página especial
  if (proposal?.resultado?.status === 'fora_da_tabela') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-300 via-orange-300 to-orange-200">
        <div className="max-w-2xl mx-auto px-4 py-12">
          {/* Logo */}
          <div className="text-center mb-12">
            <img src="/logo-liga.svg" alt="LIGA" className="h-14 mx-auto mb-4" />
            <h1 className="text-4xl font-bold text-gray-900">Sua Solicitação! 🎉</h1>
          </div>

          {/* Card Principal */}
          <div className="bg-white rounded-2xl shadow-2xl p-8 mb-8 border-t-4 border-orange-500">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check size={32} className="text-orange-600" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Recebemos sua solicitação! 📋</h2>
              <p className="text-lg text-gray-700 mb-4">Obrigado por confiar em nós para encontrar a melhor solução</p>
            </div>

            {/* Dados do Veículo */}
            <div className="bg-gray-50 rounded-lg p-6 mb-8 border-l-4 border-orange-500">
              <h3 className="font-bold text-gray-900 mb-4 text-lg">🚗 Seu Veículo</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600 font-semibold">Marca</p>
                  <p className="text-lg font-bold text-gray-900">{proposal.entrada.marca}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 font-semibold">Modelo</p>
                  <p className="text-lg font-bold text-gray-900">{proposal.entrada.modelo}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 font-semibold">Ano</p>
                  <p className="text-lg font-bold text-orange-600">{proposal.entrada.ano_modelo}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 font-semibold">Estado</p>
                  <p className="text-lg font-bold text-gray-900">{proposal.entrada.uf}</p>
                </div>
              </div>
            </div>

            {/* Oferta Especial */}
            <div className="bg-gradient-to-r from-orange-50 to-yellow-50 rounded-lg p-6 mb-8 border-2 border-orange-200">
              <h3 className="font-bold text-gray-900 mb-3 text-lg">✨ Temos uma Oferta Especial!</h3>
              <p className="text-gray-700 mb-4">
                Embora este modelo não esteja na tabela padrão, temos soluções customizadas que atendem perfeitamente seus interesses em proteção veicular.
              </p>
              <p className="text-gray-700">
                Nosso time de especialistas está analisando a melhor proposta para você!
              </p>
            </div>

            {/* Opções de Resposta */}
            <div className="space-y-4">
              <p className="text-gray-700 font-semibold text-center mb-4">O que você deseja fazer?</p>

              <button
                onClick={async () => {
                  setRespondendo(true);
                  try {
                    const res = await fetch('/api/negociacoes/responder', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        cotacao_id: uuid,
                        resposta: 'aceita',
                        plano_aceito: null,
                      })
                    });
                    const data = await res.json();
                    if (!data.success) throw new Error(data.error);
                    setJáRespondeu(true);
                    setRespostaCliente('aceita');
                    toast.success('✅ Vamos enviar uma oferta especial!');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  } catch (error) {
                    console.error('Erro:', error);
                    toast.error('Erro ao processar sua resposta');
                  } finally {
                    setRespondendo(false);
                  }
                }}
                disabled={respondendo || jáRespondeu}
                className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold rounded-lg transition shadow-lg disabled:opacity-50 disabled:cursor-not-allowed text-lg"
              >
                <ThumbsUp size={24} />
                {respondendo ? 'Processando...' : 'Sim, envie uma oferta! ✅'}
              </button>

              <button
                onClick={async () => {
                  setRespondendo(true);
                  try {
                    const res = await fetch('/api/negociacoes/responder', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        cotacao_id: uuid,
                        resposta: 'rejeita',
                        plano_aceito: null,
                      })
                    });
                    const data = await res.json();
                    if (!data.success) throw new Error(data.error);
                    setJáRespondeu(true);
                    setRespostaCliente('rejeita');
                    toast.success('Ok! Vamos apenas aguardar seu contato');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  } catch (error) {
                    console.error('Erro:', error);
                    toast.error('Erro ao processar sua resposta');
                  } finally {
                    setRespondendo(false);
                  }
                }}
                disabled={respondendo || jáRespondeu}
                className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold rounded-lg transition shadow-lg disabled:opacity-50 disabled:cursor-not-allowed text-lg"
              >
                <ThumbsDown size={24} />
                {respondendo ? 'Processando...' : 'Vou aguardar contato ⏳'}
              </button>
            </div>

            {jáRespondeu && (
              <div className="mt-8 pt-8 border-t-2 border-gray-200">
                {respostaCliente === 'aceita' ? (
                  <div className="bg-green-50 rounded-lg p-6 text-center border-l-4 border-green-500">
                    <Check size={40} className="text-green-600 mx-auto mb-3" />
                    <h3 className="text-2xl font-bold text-green-800 mb-2">Obrigado! 🎉</h3>
                    <p className="text-green-700">Vamos enviar uma proposta especial em breve!</p>
                    <p className="text-green-600 text-sm mt-2">O vendedor entrará em contato com você em breve.</p>
                  </div>
                ) : (
                  <div className="bg-blue-50 rounded-lg p-6 text-center border-l-4 border-blue-500">
                    <Check size={40} className="text-blue-600 mx-auto mb-3" />
                    <h3 className="text-2xl font-bold text-blue-800 mb-2">Registrado! ✅</h3>
                    <p className="text-blue-700">Vamos aguardar seu contato</p>
                    <p className="text-blue-600 text-sm mt-2">Pode entrar em contato conosco quando precisar.</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="text-center">
            <Link href="/dashboard" className="inline-block px-6 py-3 bg-white text-orange-600 font-semibold rounded-lg shadow-md hover:shadow-lg transition">
              ← Voltar ao Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-300 via-yellow-300 to-orange-200">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-orange-200 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/historico" className="text-orange-600 hover:text-orange-700 p-1">
              <ChevronLeft size={24} />
            </Link>
            <h1 className="text-gray-900 font-bold text-lg">Proposta #{proposal.numero}</h1>
          </div>
          <div className="flex gap-2">
            <Link href="/dashboard" className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition">
              <Home size={20} />
            </Link>
            <button onClick={handleDownloadPDF} className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-semibold transition shadow-md">
              <Download size={18} />
              Baixar PDF
            </button>
          </div>
        </div>
      </div>

      {/* Conteúdo */}
      <div className="max-w-4xl mx-auto px-4 py-8" id="proposal-content">
        {/* Logo */}
        <div className="text-center mb-10">
          <img src="/logo-liga.svg" alt="LIGA" className="h-14 mx-auto mb-3" />
          <h1 className="text-3xl font-bold text-gray-900">Sua Cotação</h1>
          <p className="text-gray-700 mt-1">Proposta #{proposal.numero}</p>
        </div>

        {/* Dados Principais */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-orange-500">
            <h2 className="text-lg font-bold text-gray-900 mb-5">🚗 Veículo</h2>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500 uppercase tracking-wide font-semibold">Marca</p>
                <p className="text-lg font-bold text-gray-900">{proposal.entrada.marca}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 uppercase tracking-wide font-semibold">Modelo</p>
                <p className="text-lg font-bold text-gray-900">{proposal.entrada.modelo}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 uppercase tracking-wide font-semibold">Ano</p>
                <p className="text-lg font-bold text-orange-600">{proposal.entrada.ano_modelo}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500">
            <h2 className="text-lg font-bold text-gray-900 mb-5">📋 Informações</h2>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500 uppercase tracking-wide font-semibold">Estado</p>
                <p className="text-lg font-bold text-gray-900">{proposal.entrada.uf}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 uppercase tracking-wide font-semibold">Valor FIPE</p>
                <p className="text-lg font-bold text-green-600">
                  R$ {proposal.entrada.valor_fipe_centavos ? (proposal.entrada.valor_fipe_centavos / 100).toLocaleString('pt-BR', {minimumFractionDigits: 2}) : '0,00'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500 uppercase tracking-wide font-semibold">Categoria</p>
                <p className="text-lg font-bold text-blue-600 capitalize">{proposal.resultado.categoria}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Planos */}
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Planos Disponíveis</h2>
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {proposal.resultado.planos.map((plano, idx) => (
            <div key={idx} className={`rounded-xl shadow-lg p-6 border-t-4 transition ${plano.selecionado ? 'bg-green-50 border-green-500 ring-2 ring-green-300' : 'bg-white border-gray-200'}`}>
              {plano.selecionado && (
                <div className="inline-flex items-center gap-2 mb-4 px-3 py-1 bg-green-200 text-green-800 text-sm font-bold rounded-full">
                  <span>✓</span>
                  <span>SELECIONADO</span>
                </div>
              )}

              <h3 className="text-xl font-bold text-gray-900 capitalize mb-5">{plano.plano}</h3>

              <div className="mb-6 pb-6 border-b border-gray-200">
                <p className="text-sm text-gray-600 uppercase tracking-wide mb-3 font-semibold">Serviços Inclusos ({plano.qtd_servicos})</p>
                <ul className="space-y-2">
                  {['Reboque 24h', 'Assistência Médica', 'Guincho', 'Troca de Pneu', 'Chaveiro'].map((servico, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                      <Check size={16} className="text-green-600 mt-0.5 flex-shrink-0" />
                      <span>{servico}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 uppercase tracking-wide">Mensalidade</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">R$ {(plano.mensalidade_final_centavos / 100).toLocaleString('pt-BR', {minimumFractionDigits: 2})}</p>
                </div>

                <div className="bg-gray-100 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Taxa de Adesão</p>
                  <p className="text-lg font-bold text-gray-900">R$ {(plano.adesao_final_centavos / 100).toLocaleString('pt-BR', {minimumFractionDigits: 2})}</p>
                </div>
              </div>

              {plano.selecionado && (
                <div className="mt-6 pt-6 border-t-2 border-green-300 bg-green-100 rounded-lg p-4">
                  <p className="text-sm text-gray-700 mb-2">Total no 1º Mês:</p>
                  <p className="text-3xl font-bold text-green-700">R$ {((plano.mensalidade_final_centavos + plano.adesao_final_centavos) / 100).toLocaleString('pt-BR', {minimumFractionDigits: 2})}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Aceitar/Rejeitar Proposta */}
        {!jáRespondeu && (
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl shadow-lg p-8 border-2 border-blue-200 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">O que você acha dessa proposta? 🤔</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <button
                onClick={() => handleResponder('aceita')}
                disabled={respondendo}
                className="flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold rounded-lg transition shadow-lg disabled:opacity-50 disabled:cursor-not-allowed text-lg"
              >
                <ThumbsUp size={24} />
                {respondendo ? 'Processando...' : 'Aceitar Proposta ✅'}
              </button>
              <button
                onClick={() => handleResponder('rejeita')}
                disabled={respondendo}
                className="flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-bold rounded-lg transition shadow-lg disabled:opacity-50 disabled:cursor-not-allowed text-lg"
              >
                <ThumbsDown size={24} />
                {respondendo ? 'Processando...' : 'Rejeitar Proposta ❌'}
              </button>
            </div>
            <p className="text-gray-600 text-sm text-center mt-6">Sua resposta será enviada imediatamente ao vendedor</p>
          </div>
        )}

        {jáRespondeu && (
          respostaCliente === 'aceita' ? (
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl shadow-lg p-8 border-2 border-green-300 mb-8">
              <div className="text-center">
                <Check size={48} className="text-green-600 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-green-800 mb-2">Proposta Aceita! 🎉</h2>
                <p className="text-green-700 mb-3">Obrigado por confiar em nós!</p>
                <p className="text-green-600 font-semibold">O vendedor entrará em contato com você em breve para confirmar os detalhes.</p>
              </div>
            </div>
          ) : (
            <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-xl shadow-lg p-8 border-2 border-orange-300 mb-8">
              <div className="text-center">
                <Check size={48} className="text-orange-600 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-orange-800 mb-2">Proposta Rejeitada</h2>
                <p className="text-orange-700 mb-3">Obrigado pelo seu tempo!</p>
                <p className="text-orange-600 font-semibold">Se tiver dúvidas, entre em contato com nosso vendedor.</p>
              </div>
            </div>
          )
        )}

        {/* Contato */}
        <div className="bg-white rounded-xl shadow-lg p-8 text-center border-l-4 border-orange-500">
          <p className="text-gray-700 mb-4 text-lg">Gostaria de mais informações ou tem dúvidas?</p>
          <a href="https://wa.me/55xxxxx" className="inline-block px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition shadow-md">
            💬 Entrar em Contato
          </a>
        </div>
      </div>

      {/* Rodapé */}
      <div className="mt-12 py-6 text-center text-gray-700 text-sm">
        <p>© 2026 LIGA Quotation - Desenvolvido por Gabriel Santiago</p>
      </div>

      <style>{`
        @media print {
          .sticky, button, a[href*="wa.me"], a[href*="/dashboard"], a[href*="/historico"] { display: none !important; }
          body { background: white; }
          .bg-gradient-to-br { background: white !important; }
        }
      `}</style>
    </div>
  );
}
