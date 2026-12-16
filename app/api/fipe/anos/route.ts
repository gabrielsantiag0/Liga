export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const brandId = searchParams.get('brandId');
    const modelId = searchParams.get('modelId');

    if (!brandId || !modelId) {
      return Response.json(
        { error: 'brandId e modelId são obrigatórios' },
        { status: 400 }
      );
    }

    console.log(
      `[FIPE API] Buscando anos para marca ${brandId}, modelo ${modelId}...`
    );

    const response = await fetch(
      `https://fipe.parallelum.com.br/api/v2/cars/brands/${brandId}/models/${modelId}/years`
    );

    if (!response.ok) {
      throw new Error(`FIPE API error: ${response.status}`);
    }

    const data = await response.json();
    const years = Array.isArray(data) ? data : data.years || [];

    console.log(`[FIPE API] ✅ ${years.length} anos encontrados`);

    return Response.json(years);
  } catch (error) {
    console.error('[FIPE API] ❌ Erro ao buscar anos:', error);
    return Response.json(
      { error: 'Erro ao buscar anos FIPE' },
      { status: 500 }
    );
  }
}
