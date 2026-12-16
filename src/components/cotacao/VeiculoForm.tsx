'use client';

import { useEffect, useState } from 'react';
import { Loader, Car } from 'lucide-react';
import SearchInput from './SearchInput';

interface VeiculoFormProps {
  onCalculate: (data: any) => void;
  submitting: boolean;
}

interface Option {
  code: string;
  name: string;
}

export default function VeiculoForm({ onCalculate, submitting }: VeiculoFormProps) {
  const [marcas, setMarcas] = useState<Option[]>([]);
  const [modelos, setModelos] = useState<Option[]>([]);
  const [anos, setAnos] = useState<Option[]>([]);
  const [brandId, setBrandId] = useState('');
  const [brandName, setBrandName] = useState('');
  const [modelId, setModelId] = useState('');
  const [modelName, setModelName] = useState('');
  const [yearId, setYearId] = useState('');
  const [yearName, setYearName] = useState('');
  const [uf, setUf] = useState('SP');
  const [valorFipe, setValorFipe] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadMarcas = async () => {
      try {
        const res = await fetch('/api/fipe/marcas');
        const data = await res.json();
        setMarcas(data);
        console.log('✅ Marcas carregadas:', data.length);
      } catch (err) {
        console.error('❌ Erro ao carregar marcas:', err);
      }
    };
    loadMarcas();
  }, []);

  useEffect(() => {
    if (!brandId) {
      setModelos([]);
      return;
    }
    const loadModelos = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/fipe/modelos?brandId=${brandId}`);
        const data = await res.json();
        setModelos(data);
      } catch (err) {
        console.error('❌ Erro ao carregar modelos:', err);
      } finally {
        setLoading(false);
      }
    };
    loadModelos();
  }, [brandId]);

  useEffect(() => {
    if (!brandId || !modelId) {
      setAnos([]);
      return;
    }
    const loadAnos = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/fipe/anos?brandId=${brandId}&modelId=${modelId}`);
        const data = await res.json();
        setAnos(data);
      } catch (err) {
        console.error('❌ Erro ao carregar anos:', err);
      } finally {
        setLoading(false);
      }
    };
    loadAnos();
  }, [brandId, modelId]);

  useEffect(() => {
    if (!brandId || !modelId || !yearId) {
      setValorFipe(0);
      return;
    }
    const loadFipe = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/fipe/valor?brandId=${brandId}&modelId=${modelId}&yearId=${yearId}`);
        const data = await res.json();
        setValorFipe((data.valor || 0) * 100);
      } catch (err) {
        console.error('❌ Erro ao carregar FIPE:', err);
      } finally {
        setLoading(false);
      }
    };
    loadFipe();
  }, [brandId, modelId, yearId]);

  const handleCalculate = () => {
    if (!brandId || !modelId || !yearId || valorFipe === 0) {
      alert('Preencha todos os campos!');
      return;
    }
    const anoNumero = parseInt(yearName.split(' ')[0]);
    onCalculate({
      data: new Date().toISOString().split('T')[0],
      uf,
      tipo: 'carro',
      marca: brandName,
      modelo: modelName,
      ano_modelo: anoNumero,
      valor_fipe_centavos: Math.round(valorFipe),
      base: `${uf}-01`,
    });
  };

  const isComplete = brandId && modelId && yearId && valorFipe > 0;

  return (
    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-7 border border-slate-700/50 shadow-2xl">
      <div className="flex items-center gap-3 mb-7">
        <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center shadow-lg">
          <Car className="w-6 h-6 text-white" />
        </div>
        <h2 className="text-white text-2xl font-bold">Dados do Veículo</h2>
      </div>

      <div className="space-y-5">
        <SearchInput label="Marca" options={marcas} value={brandId} onChange={(code, name) => { setBrandId(code); setBrandName(name); setModelId(''); setModelName(''); setYearId(''); setYearName(''); setValorFipe(0); }} />

        <SearchInput label="Modelo" options={modelos} value={modelId} onChange={(code, name) => { setModelId(code); setModelName(name); setYearId(''); setYearName(''); setValorFipe(0); }} disabled={!brandId} />

        <SearchInput label="Ano" options={anos} value={yearId} onChange={(code, name) => { setYearId(code); setYearName(name); }} disabled={!modelId} />

        <div>
          <label className="text-slate-300 block mb-2 text-sm font-semibold">Estado (UF)</label>
          <select value={uf} onChange={(e) => setUf(e.target.value)} className="w-full bg-slate-700 text-white p-3 rounded-lg border border-slate-600">
            <option>SP</option><option>RJ</option><option>MG</option><option>BA</option><option>SC</option><option>PR</option><option>RS</option>
          </select>
        </div>

        <div>
          <label className="text-slate-300 block mb-2 text-sm font-semibold">Valor FIPE</label>
          <input type="text" value={valorFipe > 0 ? `R$ ${(valorFipe / 100).toLocaleString('pt-BR')}` : 'R$ 0,00'} readOnly className="w-full bg-slate-700 text-white p-3 rounded-lg border border-slate-600 font-bold" />
        </div>

        <button onClick={handleCalculate} disabled={submitting || !isComplete} className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 ${isComplete && !submitting ? 'bg-orange-400 hover:bg-orange-500 text-white' : 'bg-slate-700 text-slate-400 opacity-50'}`}>
          {submitting ? <Loader className="w-5 h-5 animate-spin" /> : <span>⚡</span>}
          {submitting ? 'Calculando...' : 'Calcular Cotação'}
        </button>
      </div>
    </div>
  );
}
