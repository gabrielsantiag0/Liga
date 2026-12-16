export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const brandId = searchParams.get('brandId');

    if (!brandId) {
      return Response.json(
        { error: 'brandId é obrigatório' },
        { status: 400 }
      );
    }

    console.log(`[FIPE API] Buscando modelos para marca ${brandId}...`);

    const response = await fetch(
      `https://fipe.parallelum.com.br/api/v2/cars/brands/${brandId}/models`
    );

    if (!response.ok) {
      throw new Error(`FIPE API error: ${response.status}`);
    }

    const data = await response.json();
    const models = Array.isArray(data) ? data : data.models || [];

    console.log(`[FIPE API] ✅ ${models.length} modelos encontrados`);

    return Response.json(models);
  } catch (error) {
    console.error('[FIPE API] ❌ Erro ao buscar modelos:', error);
    return Response.json(
      { error: 'Erro ao buscar modelos FIPE' },
      { status: 500 }
    );
  }
}
