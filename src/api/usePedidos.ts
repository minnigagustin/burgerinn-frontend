// src/api/usePedidos.ts
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export type PedidoKDS = {
    id: string;
    numero: number;
    nombreCliente?: string | null;
    creadoEn?: string;
    items?: Array<{
        id: string;
        cantidad: number;
        producto?: { nombre: string; categoria?: { imprimeEnCocina: boolean } };
        variante?: { nombre?: string };
        personaliza?: Array<{ id: string; opcion?: { etiqueta: string } }>;
    }>;
};

export function usePedidos(estado: "EN_COCINA" | "LISTO") {
    return useQuery({
        queryKey: ["pedidos", estado],
        queryFn: async () => {
            const { data } = await api.get("/ventas/pedidos", { params: { estado, take: 200 } });
            return (data?.data ?? []) as PedidoKDS[];
        },
        refetchInterval: 15000, // fallback si se corta socket
    });
}
