'use client';

interface ProposalHeaderProps {
  proposta: any;
}

const formatReal = (centavos: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(centavos / 100);
};

export default function ProposalHeader({ proposta }: ProposalHeaderProps) {
  return (
    <div className="space-y-6">
      {/* Logo & Header */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border border-orange-500/30 rounded-xl p-8 backdrop-blur">
        <div className="flex items-start justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-orange-500 rounded-lg flex items-center justify-center shadow-lg shadow-orange-500/50">
              <svg className="w-10 h-10 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">LIGA</h1>
              <p className="text-orange-400 font-semibold">Proteção Veicular</p>
            </div>
          </div>

          <div className="text-right bg-slate-800/50 backdrop-blur rounded-lg p-4 border border-slate-700">
            <p className="text-xs text-gray-400 uppercase tracking-widest">Proposta Nº</p>
            <p className="font-mono font-bold text-2xl text-orange-400 mt-1">
              {proposta.id.substring(0, 8).toUpperCase()}
            </p>
            <p className="text-xs text-gray-400 mt-3">Gerada em {new Date(proposta.created_at).toLocaleDateString('pt-BR')}</p>
          </div>
        </div>

        {/* Vehicle Info */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <div className="bg-slate-800/50 backdrop-blur rounded-lg p-4 border border-slate-700/50 hover:border-orange-500/50 transition">
            <p className="text-xs text-gray-400 uppercase tracking-widest mb-2">Veículo</p>
            <p className="font-bold text-white text-lg">{proposta.marca || proposta.entrada?.marca}</p>
            <p className="text-sm text-gray-300">{proposta.modelo || proposta.entrada?.modelo}</p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur rounded-lg p-4 border border-slate-700/50 hover:border-orange-500/50 transition">
            <p className="text-xs text-gray-400 uppercase tracking-widest mb-2">Ano</p>
            <p className="font-bold text-white text-lg">{proposta.ano_modelo || proposta.entrada?.ano_modelo}</p>
            <p className="text-sm text-gray-300">Modelo</p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur rounded-lg p-4 border border-slate-700/50 hover:border-orange-500/50 transition">
            <p className="text-xs text-gray-400 uppercase tracking-widest mb-2">Estado</p>
            <p className="font-bold text-white text-lg">{proposta.uf || proposta.entrada?.uf}</p>
            <p className="text-sm text-gray-300">Localização</p>
          </div>

          <div className="bg-gradient-to-br from-orange-500/20 to-orange-600/10 rounded-lg p-4 border border-orange-500/30 hover:border-orange-500/60 transition">
            <p className="text-xs text-orange-400 uppercase tracking-widest mb-2">Valor FIPE</p>
            <p className="font-bold text-orange-400 text-lg">
              {(proposta.valor_fipe_centavos || proposta.entrada?.valor_fipe_centavos) ? formatReal(proposta.valor_fipe_centavos || proposta.entrada?.valor_fipe_centavos) : 'R$ -'}
            </p>
            <p className="text-sm text-orange-300">Tabela</p>
          </div>
        </div>
      </div>

      {/* Status Badge */}
      <div className="flex items-center justify-center bg-green-500/10 border border-green-500/30 rounded-lg py-3">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-green-400 font-semibold">✓ Proposta Ativa e Válida</span>
        </div>
      </div>
    </div>
  );
}
