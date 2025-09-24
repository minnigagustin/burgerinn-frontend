// src/api/useKdsPedidos.ts
"use client";
import useSWR from "swr";
import axios from "axios";

const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3001";

export type KdsOrder = {
    id: string;
    numero: number;
    estado: "EN_COCINA" | "LISTO" | "ENTREGADO" | "ABIERTO" | "CANCELADO";
    nombreCliente?: string | null;
    creadoEn?: string;
};

const fetcher = (url: string) => axios.get(url).then(r => r.data?.data ?? []);

export function useKdsPedidos() {
    const { data: cocina, mutate: refCocina, isLoading: loadingCocina } = useSWR<KdsOrder[]>(
        `${API}/ventas/pedidos?estado=EN_COCINA&take=200`,
        fetcher,
        { refreshInterval: 0 }
    );
    const { data: listos, mutate: refListos, isLoading: loadingListos } = useSWR<KdsOrder[]>(
        `${API}/ventas/pedidos?estado=LISTO&take=200`,
        fetcher,
        { refreshInterval: 0 }
    );

    return {
        cocina: cocina ?? [],
        listos: listos ?? [],
        loading: loadingCocina || loadingListos,
        refreshAll: () => Promise.all([refCocina(), refListos()]),
    };
}
