'use client';

import { supabase } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';

export default function TestePage() {
  const [status, setStatus] = useState<string>('Carregando...');

  useEffect(() => {
    console.log('[TEST PAGE] Iniciando teste Supabase...');

    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        console.error('[TEST PAGE] Erro:', error.message);
        setStatus(`❌ Erro: ${error.message}`);
      } else {
        const hasSession = data.session ? '✅ Usuário logado' : '⚠️ Sem sessão';
        console.log('[TEST PAGE] Resultado:', hasSession);
        setStatus(hasSession);
      }
    }).catch(err => {
      console.error('[TEST PAGE] Erro de conexão:', err);
      setStatus(`❌ Erro de conexão: ${err.message}`);
    });
  }, []);

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold">🧪 Teste Supabase</h1>
      <p className="mt-4 text-xl">Status: <strong>{status}</strong></p>
      <p className="mt-6 text-sm text-gray-600">Abra o Console (F12) para ver os logs de conexão</p>
    </div>
  );
}
