'use client';

export default function FunilPage() {
  const stages = [
    { label: 'Novo Lead', count: 0 },
    { label: 'Cotação', count: 0 },
    { label: 'Em Negociação', count: 0 },
    { label: 'Venda', count: 0 },
    { label: 'Perdida', count: 0 },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Funil de Negociação</h1>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {stages.map((stage) => (
          <div
            key={stage.label}
            className="flex-shrink-0 w-64 bg-white rounded-lg shadow p-6"
          >
            <h3 className="font-semibold text-gray-900 mb-4">{stage.label}</h3>
            <div className="text-3xl font-bold text-blue-600 mb-4">{stage.count}</div>
            <div className="border-2 border-dashed border-gray-300 rounded h-32 flex items-center justify-center text-gray-500 text-sm">
              Nenhuma negociação
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Resumo do Funil</h2>
        <p className="text-gray-600">Total: 0 negociações</p>
      </div>
    </div>
  );
}
