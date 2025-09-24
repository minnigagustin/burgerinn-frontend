// src/api/useTurnos.ts
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export type TurnoRow = {
    id: string;
    numero: number;
    sucursalId: string;
    dispositivoId: string;
    aperturadoEn: string;
    cerradoEn?: string | null;
    fondoInicialCent: number;
    totalEfecEsperadoCent?: number | null;
    totalTarjEsperadoCent?: number | null;
    totalOtroEsperadoCent?: number | null;
    efectivoContadoCent?: number | null;
    tarjetaReportadaCent?: number | null;
    otrosReportadoCent?: number | null;
    difEfecCent?: number | null;
    difTarjCent?: number | null;
    difOtrosCent?: number | null;
    abiertoPor?: string | null;
    cerradoPor?: string | null;
};

export function useTurnos(params: { desde?: string; hasta?: string; sucursalId?: string; dispositivoId?: string; skip?: number; take?: number }) {
    return useQuery({
        queryKey: ["turnos", params],
        queryFn: async () => {
            const { data } = await api.get("/caja/turnos", { params });
            return data as { data: TurnoRow[]; total: number };
        },
    });
}
