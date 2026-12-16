'use client';

import { useState, useEffect } from 'react';
import { X, Copy } from 'lucide-react';
import { getServicosByPlano } from '@/lib/planos-servicos';
import toast from 'react-hot-toast';

interface Plano {
  id: string;
  nome: string;
  qtdServicos: number;
  mensalidade: number;
  adesao: number;
  descricao?: string;
}

interface ModalEditarPlanoProps {
  isOpen: boolean;
  onClose: () => void;
  onSalvar: (plano: Plano) => void;
  plano?: Plano;
}

export default function ModalEditarPlano({ isOpen, onClose, onSalvar, plano }: ModalEditarPlanoProps) {
  const [nome, setNome] = useState('');
  const [qtdServicos, setQtdServicos] = useState('');
  const [mensalidade, setMensalidade] = useState('');
  const [adesao, setAdesao] = useState('');
  const [descricao, setDescricao] = useState('');

  useEffect(() => {
    if (plano) {
      setNome(plano.nome);
      setQtdServicos(plano.qtdServicos.toString());
      setMensalidade(plano.mensalidade.toString());
      setAdesao(plano.adesao.toString());
      setDescricao(plano.descricao || '');
    }
  }, [plano]);

  if (!isOpen) return null;

  const handleCarregarServicos = () => {
    try {
      const planoNormalizado = nome.toLowerCase() as 'essencial' | 'principal';
      const servicos = getServicosByPlano(planoNormalizado);
      const textoServicos = servicos.servicos.map((s, i) => `${i + 1}. ${s}`).join('\n');
      setDescricao(textoServicos);
      toast.success(`✅ ${servicos.nome}: ${servicos.qtdServicos} serviços carregados!`);
    } catch (err) {
      toast.error('Erro ao carregar serviços');
    }
  };

  const handleSalvar = () => {
    if (plano && nome && qtdServicos && mensalidade && adesao) {
      onSalvar({
        ...plano,
        nome,
        qtdServicos: parseInt(qtdServicos),
        mensalidade: parseFloat(mensalidade),
        adesao: parseFloat(adesao),
        descricao,
      });
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        className="bg-slate-800 rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">Editar Plano</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Nome do Plano</label>
            <input 
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="w-full bg-slate-700 text-white p-2 rounded border border-slate-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Qtd de Serviços</label>
            <input 
              type="number"
              value={qtdServicos}
              onChange={(e) => setQtdServicos(e.target.value)}
              className="w-full bg-slate-700 text-white p-2 rounded border border-slate-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Mensalidade (R$)</label>
            <input 
              type="number"
              step="0.01"
              value={mensalidade}
              onChange={(e) => setMensalidade(e.target.value)}
              className="w-full bg-slate-700 text-white p-2 rounded border border-slate-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Adesão (R$)</label>
            <input
              type="number"
              step="0.01"
              value={adesao}
              onChange={(e) => setAdesao(e.target.value)}
              className="w-full bg-slate-700 text-white p-2 rounded border border-slate-600"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-300">📋 Descrição dos Serviços</label>
              <button
                type="button"
                onClick={handleCarregarServicos}
                className="flex items-center gap-1 text-xs bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded"
              >
                <Copy size={14} />
                Carregar Serviços
              </button>
            </div>
            <textarea
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="ex: O plano mais completo com reboque até 150km..."
              rows={5}
              className="w-full bg-slate-700 text-white p-2 rounded border border-slate-600 resize-none"
            />
            <p className="text-xs text-gray-400 mt-1">💡 Clique em "Carregar Serviços" para inserir a lista padrão</p>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button 
            onClick={onClose}
            className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2 rounded"
          >
            Cancelar
          </button>
          <button 
            onClick={handleSalvar}
            className="flex-1 bg-orange-500 hover:bg-orange-600 text-white py-2 rounded font-medium"
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
}
