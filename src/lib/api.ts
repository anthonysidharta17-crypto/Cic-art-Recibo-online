// Ponto único de ligação com a API. O endereço vem de VITE_API_URL.
export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3333').replace(/\/+$/, '');

export const rotas = {
  saude: '/health',
  login: '/auth/login',
  sair: '/auth/logout',
  eu: '/auth/me',
  empresa: '/company',
  usuarios: '/users',
  usuario: (id: string) => `/users/${id}`,
  vinculo: (id: string, unidadeId: string) => `/users/${id}/units/${unidadeId}`,
  unidades: '/units',
  unidade: (id: string) => `/units/${id}`,
  veiculos: (unidadeId: string) => `/units/${unidadeId}/vehicles`,
  produtos: '/products',
  produto: (id: string) => `/products/${id}`,
  recibos: '/receipts',
  meusRecibos: '/receipts/mine',
  recibosDaUnidade: (unidadeId: string) => `/units/${unidadeId}/receipts`,
  statusDoRecibo: (id: string) => `/receipts/${id}/status`,
  pedidos: '/shortages',
  pedido: (id: string) => `/shortages/${id}`,
  pedidosDaUnidade: (unidadeId: string) => `/units/${unidadeId}/shortages`,
  estoque: (unidadeId: string) => `/stock/${unidadeId}`,
  movimentar: '/stock/movements',
  movimentacoes: (unidadeId: string) => `/units/${unidadeId}/movements`,
};

export const urlDaApi = (caminho: string) => `${API_URL}${caminho}`;
