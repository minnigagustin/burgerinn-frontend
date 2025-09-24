import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export type TurnoActual = {
    turno: {
        id: string;
        numero: number;
        sucursalId: string;
        dispositivoId: string;
        aperturadoEn: string;
        fondoInicialCent: number;
        abiertoPor?: string | null;
    };
    totales: {
        efectivoPagos: number;
        tarjetaPagos: number;
        otrosPagos: number;
        ingresos: number;
        egresos: number;
        esperado: { efectivo: number; tarjeta: number; otros: number };
    };
};

/** Devuelve `null` si 404 (no hay turno abierto) */
export function useTurnoActual(sucursalId: string, dispositivoId: string) {
    return useQuery<TurnoActual | null>({
        queryKey: ["turno", "actual", sucursalId, dispositivoId],
        queryFn: async () => {
            try {
                const { data } = await api.get("/caja/turno/actual", {
                    params: { sucursalId, dispositivoId },
                });
                return data as TurnoActual;
            } catch (e: any) {
                if (e?.response?.status === 404) return null;
                throw e;
            }
        },
    });
}
