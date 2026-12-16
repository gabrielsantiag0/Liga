'use client';

import { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';

export default function ValidadeBadge() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    carregarContagem();
    // Atualizar a cada 5 minutos
    const interval = setInterval(carregarContagem, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const carregarContagem = async () => {
    try {
      const res = await fetch('/api/cotacoes/vencendo');
      const data = await res.json();
      setCount(data.cotacoes?.length || 0);
    } catch (err) {
      console.error('[BADGE] Erro:', err);
    }
  };

  if (count === 0) return null;

  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-orange-50 border border-orange-200 rounded-lg">
      <AlertCircle className="w-4 h-4 text-orange-600" />
      <span className="text-sm font-semibold text-orange-700">{count} vencendo</span>
    </div>
  );
}
