import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";

export type AccionMod = "AGREGAR" | "QUITAR" | "MENOS" | "EXTRA";

export type CrearPedidoItem = {
    productoId: string;
    cantidad: number;
    varianteId?: string;
    personalizaciones?: {
        opcionId?: string;
        ingredienteId?: string;
        accion: AccionMod;          // 👈 REQUERIDO por el backend
        deltaPrecioCent?: number;
        deltaCantidad?: number | null;
        unidad?: "UNIDAD" | "GRAMO" | "ML" | null;
        etiqueta?: string;          // opcional; el backend no la usa
    }[];
    notas?: string;
};

export type CrearPedidoInput = {
    sucursalId: string;
    dispositivoId: string;
    nombreCliente?: string;
    notas?: string;            // ej.: "Para llevar"
    paraLlevar?: boolean;      // 👈 NUEVO
    descuentoCent?: number;
    items: CrearPedidoItem[];
};

export function useCrearPedido() {
    return useMutation({
        mutationFn: async (body: CrearPedidoInput) => {
            // IMPORTANTE: no mandamos pagos aquí, así luego los vinculamos al turno en /pagos
            const { data } = await api.post("/ventas/pedidos", body);
            return data; // devuelve el pedido creado (incluye id y numero)
        },
    });
}
