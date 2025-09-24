// src/api/useKdsCambiarEstado.ts
"use client";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";

const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3001";

export function useKdsCambiarEstado() {
    return useMutation({
        mutationFn: async ({ id, estado }: { id: string; estado: "EN_COCINA" | "LISTO" | "ENTREGADO" | "CANCELADO" }) => {
            const { data } = await axios.patch(`${API}/ventas/pedidos/${id}/estado`, { estado });
            return data;
        },
    });
}
