import { create } from "zustand";
import { persist } from "zustand/middleware";

type ConfigState = {
    sucursalId: string;
    dispositivoId: string;
    usuarioCaja?: string;
    setIds: (sucursalId: string, dispositivoId: string) => void;
    setUsuario: (nombre?: string) => void;
};

export const useConfig = create<ConfigState>()(
    persist(
        (set) => ({
            sucursalId: process.env.NEXT_PUBLIC_SUCURSAL_ID || "demo-sucursal",
            dispositivoId: process.env.NEXT_PUBLIC_DEVICE_ID || "demo-caja",
            usuarioCaja: undefined,
            setIds: (sucursalId, dispositivoId) => set({ sucursalId, dispositivoId }),
            setUsuario: (usuarioCaja) => set({ usuarioCaja }),
        }),
        { name: "pos-config" },
    ),
);
