import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

type AbrirTurnoInput = {
    sucursalId: string;
    dispositivoId: string;
    fondoInicialCent: number;
    abiertoPor?: string;
    notasApertura?: string;
};

export function useAbrirTurno(sucursalId: string, dispositivoId: string) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (body: AbrirTurnoInput) => {
            const { data } = await api.post("/caja/turno/abrir", body);
            return data;
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["turno", "actual", sucursalId, dispositivoId] });
        },
    });
}
