import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export type AgregarPagosInput = {
    pedidoId: string;
    pagos: { metodo: "EFECTIVO" | "TARJETA" | "OTRO"; montoCent: number }[];
};

export function useAgregarPagos(sucursalId?: string, dispositivoId?: string) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async ({ pedidoId, pagos }: AgregarPagosInput) => {
            const { data } = await api.post(`/ventas/pedidos/${pedidoId}/pagos`, { pagos });
            return data;
        },
        onSuccess: () => {
            if (sucursalId && dispositivoId) {
                qc.invalidateQueries({ queryKey: ["turno", "actual", sucursalId, dispositivoId] });
            }
        },
    });
}