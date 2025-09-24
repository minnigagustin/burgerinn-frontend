// src/api/useTurnoDetalle.ts
import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function useTurnoDetalle(id?: string) {
    return useQuery({
        enabled: !!id,
        queryKey: ["turno-detalle", id],
        queryFn: async () => {
            const { data } = await api.get(`/caja/turno/${id}`);
            return data as {
                turno: {
                    id: string; numero: number; sucursalId: string; dispositivoId: string;
                    aperturadoEn: string; cerradoEn?: string | null; fondoInicialCent: number;
                    abiertoPor?: string | null; cerradoPor?: string | null; notasApertura?: string | null; notasCierre?: string | null;
                };
                totales: {
                    pagos: { efectivoCent: number; tarjetaCent: number; otroCent: number; totalCent: number };
                    movimientos: { ingresosCent: number; egresosCent: number; netoCent: number };
                    esperado: { efectivoCent: number; tarjetaCent: number; otroCent: number; totalCent: number };
                    reportado: { efectivoCent: number; tarjetaCent: number; otroCent: number; totalCent: number };
                    diferencia: { efectivoCent: number; tarjetaCent: number; otroCent: number; totalCent: number };
                };
                pagos: Array<{ id: string; metodo: "EFECTIVO" | "TARJETA" | "OTRO"; montoCent: number; creadoEn: string; pedidoId?: string | null }>;
                movimientos: Array<{ id: string; tipo: "INGRESO" | "EGRESO"; motivo?: string | null; montoCent: number; creadoEn: string; pedidoId?: string | null; pagoId?: string | null }>;
            };
        },
    });
}

export function useImprimirCierre() {
    return useMutation({
        mutationFn: async (id: string) => {
            const { data } = await api.post(`/caja/turno/${id}/print`, {});
            return data;
        },
    });
}
