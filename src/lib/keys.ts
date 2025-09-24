// src/lib/keys.ts
export const qk = {
    catalogo: ['catalogo', 'productos'] as const,
    pedidos: (estado?: string) => ['pedidos', { estado }] as const,
    turnoActual: (sucursalId: string, dispositivoId: string) =>
        ['turno', 'actual', { sucursalId, dispositivoId }] as const,
};
