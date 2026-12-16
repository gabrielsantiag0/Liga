'use client';

import { useState } from 'react';
import { Plus, Edit2 } from 'lucide-react';
import ModalNovaTabela from './ModalNovaTabela';
import ModalEditarTabela from './ModalEditarTabela';

interface Tabela {
  nome: string;
  id: string;
  vicenteDesde: string;
  vicenteAte?: string;
}

interface TabelasPrecoSectionProps {
  onNovaTabela?: (regional: string, vicenteDesde: string) => void;
  onEditarTabela?: (regional: string, vicenteAte: string) => void;
}

const regionaisDefault: Tabela[] = [
  { nome: 'Sudeste', id: 'sudeste-2026-09-30', vicenteDesde: '29/09/2026' },
  { nome: 'Sul', id: 'sul-2026-09-30', vicenteDesde: '29/09/2026' },
  { nome: 'Nordeste', id: 'nordeste-2026-09-30', vicenteDesde: '29/09/2026' },
  { nome: 'Centro-Oeste', id: 'centro-oeste-2026-09-30', vicenteDesde: '29/09/2026' },
  { nome: 'Norte', id: 'norte-2026-09-30', vicenteDesde: '29/09/2026' },
];

export default function TabelasPrecoSection({
  onNovaTabela,
  onEditarTabela
}: TabelasPrecoSectionProps) {
  const [tabelas, setTabelas] = useState<Tabela[]>(regionaisDefault);
  const [showNovaTabela, setShowNovaTabela] = useState(false);
  const [showEditarTabela, setShowEditarTabela] = useState(false);
  const [tabelaSelecionada, setTabelaSelecionada] = useState<Tabela | null>(null);

  const handleCriar = (regional: string, vicenteDesde: string) => {
    if (onNovaTabela) {
      onNovaTabela(regional, vicenteDesde);
    }
  };

  const handleEditar = (tabela: Tabela) => {
    setTabelaSelecionada(tabela);
    setShowEditarTabela(true);
  };

  const handleSalvar = (regional: string, vicenteAte: string) => {
    if (onEditarTabela) {
      onEditarTabela(regional, vicenteAte);
    }
    setTabelas(prev =>
      prev.map(t => t.nome === regional ? { ...t, vicenteAte } : t)
    );
  };

  return (
    <div>
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl">📊</span>
          <div>
            <h2 className="text-2xl font-bold text-white">Tabelas de Preço</h2>
            <p className="text-gray-400">Gerenciar preços, regionais e períodos de validade</p>
          </div>
        </div>

        <button
          onClick={() => setShowNovaTabela(true)}
          className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-medium"
        >
          <Plus size={20} />
          Nova Tabela de Preço
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tabelas.map((tabela) => (
          <div key={tabela.id} className="bg-slate-700 border border-slate-600 rounded-lg p-4">
            <div className="flex justify-between items-start mb-3">
              <h3 className="text-lg font-bold text-white">{tabela.nome}</h3>
              <span className="bg-green-500/20 text-green-400 text-xs px-2 py-1 rounded">
                Ativa
              </span>
            </div>

            <p className="text-xs text-gray-400 mb-2">ID: {tabela.id}</p>

            <div className="mb-4">
              <p className="text-xs text-gray-400">Vigente desde:</p>
              <p className="text-white font-semibold">{tabela.vicenteDesde}</p>
              {tabela.vicenteAte && (
                <>
                  <p className="text-xs text-gray-400 mt-2">Vigente até:</p>
                  <p className="text-orange-400 font-semibold">{tabela.vicenteAte}</p>
                </>
              )}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => handleEditar(tabela)}
                className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded"
              >
                <Edit2 size={16} />
                Editar
              </button>
              <button className="flex-1 bg-slate-600 hover:bg-slate-500 text-white py-2 rounded">
                Ver
              </button>
            </div>
          </div>
        ))}
      </div>

      <ModalNovaTabela 
        isOpen={showNovaTabela}
        onClose={() => setShowNovaTabela(false)}
        onCriar={handleCriar}
      />

      <ModalEditarTabela 
        isOpen={showEditarTabela}
        onClose={() => setShowEditarTabela(false)}
        onSalvar={handleSalvar}
        regional={tabelaSelecionada?.nome}
        vicenteDesde={tabelaSelecionada?.vicenteDesde}
      />
    </div>
  );
}
