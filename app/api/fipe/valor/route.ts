export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const brandId = searchParams.get('brandId');
    const modelId = searchParams.get('modelId');
    const yearId = searchParams.get('yearId');

    if (!brandId || !modelId || !yearId) {
      return Response.json(
        { error: 'brandId, modelId e yearId são obrigatórios' },
        { status: 400 }
      );
    }

    console.log(
      `[FIPE API] Buscando valor para marca ${brandId}, modelo ${modelId}, ano ${yearId}...`
    );

    const url = `https://fipe.parallelum.com.br/api/v2/cars/brands/${brandId}/models/${modelId}/years/${yearId}`;
    console.log(`[FIPE API] URL: ${url}`);

    const response = await fetch(url);

    console.log(`[FIPE API] Status: ${response.status}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.log(`[FIPE API] Error response: ${errorText}`);
      throw new Error(`FIPE API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    console.log(`[FIPE API] Response data:`, JSON.stringify(data));

    if (!data || !data.price) {
      console.log(`[FIPE API] Invalid data structure`, data);
      throw new Error('Valor FIPE não encontrado');
    }

    console.log(
      `[FIPE API] ✅ Valor encontrado: ${data.price} (${data.referenceMonth})`
    );

    const valorLimpo = parseFloat(
      data.price.replace('R$', '').replace(/\./g, '').replace(',', '.')
    );

    return Response.json({
      marca: data.brand,
      modelo: data.model,
      ano: data.modelYear,
      valor: valorLimpo,
      referenceMes: data.referenceMonth,
      fuelType: data.fuel
    });
  } catch (error) {
    console.error('[FIPE API] ❌ Erro ao buscar valor:', error);
    return Response.json(
      { error: 'Erro ao buscar valor FIPE' },
      { status: 500 }
    );
  }
}
