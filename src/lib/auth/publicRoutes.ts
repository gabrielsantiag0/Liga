// Endpoints que NÃO precisam de autenticação
export const PUBLIC_API_ROUTES = [
  '/api/calculate', // Cálculo de cotação público
  '/api/fipe', // Busca FIPE pública
  '/api/proposta/', // Cliente visualiza proposta via UUID
  '/api/negociacoes/status/', // Cliente verifica status via UUID
  '/api/negociacoes/responder', // Cliente responde proposta via UUID
];

export function isPublicRoute(pathname: string): boolean {
  return PUBLIC_API_ROUTES.some(route => pathname.startsWith(route));
}
