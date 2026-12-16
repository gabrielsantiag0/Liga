'use client';

import { useState } from 'react';
import { Plus, Edit2, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import ModalNovoPlano from './ModalNovoPlano';
import ModalEditarPlano from './ModalEditarPlano';
import { getServicosByPlano } from '@/lib/planos-servicos';

interface Plano {
  id: string;
  nome: string;
  qtdServicos: number;
  mensalidade: number;
  adesao: number;
}

interface PlanosSectionProps {
  onNovoPlano?: (plano: Plano) => void;
  onEditarPlano?: (plano: Plano) => void;
  onDeletarPlano?: (id: string) => void;
}

const planosDefault: Plano[] = [
  {
    id: '1',
    nome: 'Essencial',
    qtdServicos: 19,
    mensalidade: 199.90,
    adesao: 249.99,
  },
  {
    id: '2',
    nome: 'Principal',
    qtdServicos: 21,
    mensalidade: 299.90,
    adesao: 249.99,
  },
];

export default function PlanosSection({
  onNovoPlano,
  onEditarPlano,
  onDeletarPlano
}: PlanosSectionProps) {
  const [planos, setPlanos] = useState<Plano[]>(planosDefault);
  const [showNovoPlano, setShowNovoPlano] = useState(false);
  const [showEditarPlano, setShowEditarPlano] = useState(false);
  const [planoSelecionado, setPlanoSelecionado] = useState<Plano | null>(null);
  const [expandido, setExpandido] = useState<string | null>(null);

  const handleCriar = (novoPlano: Omit<Plano, 'id'>) => {
    const plano: Plano = {
      ...novoPlano,
      id: Date.now().toString(),
    };
    setPlanos([...planos, plano]);
    if (onNovoPlano) onNovoPlano(plano);
  };

  const handleEditar = (plano: Plano) => {
    setPlanoSelecionado(plano);
    setShowEditarPlano(true);
  };

  const handleSalvar = (planoAtualizado: Plano) => {
    setPlanos(prev => prev.map(p => p.id === planoAtualizado.id ? planoAtualizado : p));
    if (onEditarPlano) onEditarPlano(planoAtualizado);
  };

  const handleDeletar = (id: string) => {
    setPlanos(prev => prev.filter(p => p.id !== id));
    if (onDeletarPlano) onDeletarPlano(id);
  };

  return (
    <div>
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl">📋</span>
          <div>
            <h2 className="text-2xl font-bold text-white">Planos de Seguro</h2>
            <p className="text-gray-400">Gerenciar planos e benefícios</p>
          </div>
        </div>

        <button
          onClick={() => setShowNovoPlano(true)}
          className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-medium"
        >
          <Plus size={20} />
          Novo Plano
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {planos.map((plano) => (
          <div key={plano.id} className="bg-slate-700 border border-slate-600 rounded-lg p-4">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="text-lg font-bold text-white">{plano.nome}</h3>
                <p className="text-sm text-gray-400">{plano.qtdServicos} serviços</p>
              </div>
              <span className="bg-blue-500/20 text-blue-400 text-xs px-2 py-1 rounded">
                Ativo
              </span>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex justify-between">
                <span className="text-gray-300">Mensalidade:</span>
                <span className="text-orange-400 font-semibold">R$ {plano.mensalidade.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-300">Adesão:</span>
                <span className="text-green-400 font-semibold">R$ {plano.adesao.toFixed(2)}</span>
              </div>
            </div>

            {expandido === plano.id && (
              <div className="mb-4 bg-slate-800 p-3 rounded">
                <p className="text-sm font-semibold text-white mb-2">📋 Serviços Inclusos:</p>
                <ul className="text-xs text-gray-300 space-y-1 max-h-48 overflow-y-auto">
                  {getServicosByPlano(plano.nome.toLowerCase() as 'essencial' | 'principal').servicos.map((servico, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-green-400 mt-0.5">✓</span>
                      <span>{servico}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <button
              onClick={() => setExpandido(expandido === plano.id ? null : plano.id)}
              className="w-full mb-3 flex items-center justify-center gap-2 bg-slate-600 hover:bg-slate-500 text-gray-300 text-sm py-2 rounded transition"
            >
              {expandido === plano.id ? (
                <>
                  <ChevronUp size={16} />
                  Ocultar Serviços
                </>
              ) : (
                <>
                  <ChevronDown size={16} />
                  Ver {plano.qtdServicos} Serviços
                </>
              )}
            </button>

            <div className="flex gap-2">
              <button
                onClick={() => handleEditar(plano)}
                className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded"
              >
                <Edit2 size={16} />
                Editar
              </button>
              <button
                onClick={() => handleDeletar(plano.id)}
                className="flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white py-2 rounded"
              >
                <Trash2 size={16} />
                Deletar
              </button>
            </div>
          </div>
        ))}
      </div>

      <ModalNovoPlano 
        isOpen={showNovoPlano}
        onClose={() => setShowNovoPlano(false)}
        onCriar={handleCriar}
      />

      <ModalEditarPlano 
        isOpen={showEditarPlano}
        onClose={() => setShowEditarPlano(false)}
        onSalvar={handleSalvar}
        plano={planoSelecionado || undefined}
      />
    </div>
  );
}
