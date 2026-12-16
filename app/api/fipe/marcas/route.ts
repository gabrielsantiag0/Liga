export async function GET() {
  try {
    console.log('[FIPE API] Buscando marcas...');

    const response = await fetch('https://fipe.parallelum.com.br/api/v2/cars/brands');

    if (!response.ok) {
      throw new Error(`FIPE API error: ${response.status}`);
    }

    const data = await response.json();
    const brands = Array.isArray(data) ? data : data.brands || [];

    console.log(`[FIPE API] ✅ ${brands.length} marcas encontradas`);

    return Response.json(brands);
  } catch (error) {
    console.error('[FIPE API] ❌ Erro ao buscar marcas:', error);
    return Response.json([], { status: 500 });
  }
}
