'use client';

import { useEffect, useState, use } from 'react';
import { ChevronLeft, Download, Home, Check } from 'lucide-react';
import Link from 'next/link';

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

  useEffect(() => {
    if (!uuid) return;

    const carregarProposta = async () => {
      try {
        const res = await fetch(`/api/proposta/${uuid}`);
        const data = await res.json();

        if (data.success) {
          setProposal(data.proposta);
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
