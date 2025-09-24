"use client";

import { useEffect, useMemo, useState } from "react";
import { io, Socket } from "socket.io-client";

let singleton: Socket | null = null;

export function useSocket() {
    const [connected, setConnected] = useState(false);

    const socket = useMemo(() => {
        if (typeof window === "undefined") return null;
        if (singleton) return singleton;

        const url = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3001";
        const path = process.env.NEXT_PUBLIC_SOCKET_PATH || "/socket.io";

        // Si tu backend usa rooms por sucursal, podés pasar query aquí.
        singleton = io(url, {
            path,
            transports: ["websocket"],
            autoConnect: true,
        });

        return singleton;
    }, []);

    useEffect(() => {
        if (!socket) return;

        const onConnect = () => setConnected(true);
        const onDisconnect = () => setConnected(false);

        socket.on("connect", onConnect);
        socket.on("disconnect", onDisconnect);

        // Ejemplo: escuchar eventos genéricos que emite tu backend
        socket.on("pos:nuevo_pedido", (payload) => {
            // Podés disparar un toast o actualizar un store global
            // console.log("Nuevo pedido", payload);
        });

        return () => {
            socket.off("connect", onConnect);
            socket.off("disconnect", onDisconnect);
            socket.off("pos:nuevo_pedido");
        };
    }, [socket]);

    return { socket, connected };
}
