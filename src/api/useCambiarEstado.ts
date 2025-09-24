// src/api/useCambiarEstado.ts
import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function useCambiarEstado() {
    return useMutation({
        mutationFn: async ({ id, estado, notas }: { id: string; estado: "EN_COCINA" | "LISTO" | "ENTREGADO" | "CANCELADO"; notas?: string }) => {
            const { data } = await api.patch(`/ventas/pedidos/${id}/estado`, { estado, notas });
            return data;
        },
    });
}
