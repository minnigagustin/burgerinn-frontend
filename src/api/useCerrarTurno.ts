import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

type ArqueoJson = Record<string, number>; // ej { "1000":2, "500":3, "monedas":340 }

type CerrarTurnoInput = {
    sucursalId: string;
    dispositivoId: string;
    efectivoContadoCent: number;
    tarjetaReportadaCent: number;
    otrosReportadoCent: number;
    arqueoJson?: ArqueoJson;
    cerradoPor?: string;
    notasCierre?: string;
};

export function useCerrarTurno(sucursalId: string, dispositivoId: string) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (body: CerrarTurnoInput) => {
            const { data } = await api.post("/caja/turno/cerrar", body);
            return data;
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["turno", "actual", sucursalId, dispositivoId] });
        },
    });
}
