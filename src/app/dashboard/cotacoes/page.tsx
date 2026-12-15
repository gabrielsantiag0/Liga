'use client';

export default function CotacoesPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Cotações</h1>

      <div className="bg-white rounded-lg shadow p-8 text-center">
        <p className="text-gray-600">Nenhuma cotação registrada ainda</p>
        <p className="text-gray-400 text-sm mt-2">
          As cotações realizadas aparecerão aqui
        </p>
      </div>
    </div>
  );
}
