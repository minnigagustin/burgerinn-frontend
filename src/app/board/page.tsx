"use client";

import { useEffect, useRef, useState } from "react";
import { Box, Container, Flex, Grid, Heading, Text } from "@chakra-ui/react";
import Image from "next/image";
import axios from "axios";
import { useSocket } from "@/hooks/useSocket";
import BoardColumn from "@/components/board/BoardColumn";

type Order = {
  id: string;
  numero: number;
  estado: "ABIERTO" | "EN_COCINA" | "LISTO" | "ENTREGADO" | "CANCELADO";
  nombreCliente?: string | null;
  creadoEn?: string;
};

const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3001";
const brand = "brand.500";
const DEMO = (process.env.NEXT_PUBLIC_BOARD_DEMO ?? "") === "1";

const rid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

const makeOrder = (num: number, minsAgo = 0): Order => ({
  id: rid(),
  numero: num,
  estado: "EN_COCINA",
  nombreCliente:
    Math.random() < 0.6
      ? ["Juan", "Ana", "Luz", "Tomi", "Mati", "Sol"][
          Math.floor(Math.random() * 6)
        ]
      : null,
  creadoEn: new Date(Date.now() - minsAgo * 60000).toISOString(),
});

export default function BoardPage() {
  const { socket, connected } = useSocket(); // seguimos escuchando, pero oculto en UI
  const [loading, setLoading] = useState(false);
  const [enCocina, setEnCocina] = useState<Order[]>([]);
  const [listos, setListos] = useState<Order[]>([]);
  const lastListosIds = useRef<Set<string>>(new Set());
  const [flashReady, setFlashReady] = useState(false);

  // --- Estado demo persistido en refs ---
  const demo = useRef<{ enCocina: Order[]; listos: Order[]; lastNum: number }>({
    enCocina: [],
    listos: [],
    lastNum: 100,
  });

  const seedDemoOnce = () => {
    if (demo.current.enCocina.length) return;
    // 10–14 pedidos en preparación con “antigüedad” variada
    const count = 10 + Math.floor(Math.random() * 5);
    const arr: Order[] = [];
    for (let i = 0; i < count; i++) {
      demo.current.lastNum += 1;
      arr.push(
        makeOrder(demo.current.lastNum, 1 + Math.floor(Math.random() * 12))
      );
    }
    demo.current.enCocina = arr;
    demo.current.listos = [];
    setEnCocina([...arr]);
    setListos([]);
  };

  const beepReady = () => {
    try {
      const AC =
        (window as any).AudioContext || (window as any).webkitAudioContext;
      const ctx = new AC();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 880;
      osc.connect(gain);
      gain.connect(ctx.destination);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.02);
      osc.start();
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.3);
      osc.stop(ctx.currentTime + 0.32);
    } catch {}
  };

  const fetchData = async () => {
    if (DEMO) {
      // en demo sólo reflejamos lo que haya en refs
      setEnCocina([...demo.current.enCocina]);
      setListos([...demo.current.listos]);
      return;
    }

    setLoading(true);
    try {
      const [resCocina, resListo] = await Promise.all([
        axios.get(`${API}/ventas/pedidos`, {
          params: { estado: "EN_COCINA", take: 200 },
        }),
        axios.get(`${API}/ventas/pedidos`, {
          params: { estado: "LISTO", take: 200 },
        }),
      ]);

      const sortAsc = (a: Order, b: Order) =>
        new Date(a.creadoEn || 0).getTime() -
        new Date(b.creadoEn || 0).getTime();

      const cocina = (resCocina.data?.data || []).sort(sortAsc);
      const listosData: Order[] = (resListo.data?.data || []).sort(sortAsc);

      // detectar nuevos “LISTO”
      const currentIds = new Set(listosData.map((o) => o.id));
      const last = lastListosIds.current;
      const hasNewReady = [...currentIds].some((id) => !last.has(id));
      lastListosIds.current = currentIds;

      if (hasNewReady) {
        beepReady();
        setFlashReady(true);
        setTimeout(() => setFlashReady(false), 1500);
      }

      setEnCocina(cocina);
      setListos(listosData);
    } finally {
      setLoading(false);
    }
  };

  // Carga inicial
  useEffect(() => {
    if (DEMO) {
      seedDemoOnce();
    }
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Simulación en DEMO: cada ~3.5s mueve uno a “Listos” y a veces crea uno nuevo
  useEffect(() => {
    if (!DEMO) return;

    const t = setInterval(() => {
      // 70%: pasa uno de cocina a listos
      if (demo.current.enCocina.length && Math.random() < 0.7) {
        const o = demo.current.enCocina.shift()!;
        o.estado = "LISTO";
        demo.current.listos.push(o);
        beepReady();
        setFlashReady(true);
        setTimeout(() => setFlashReady(false), 1200);
      }
      // 40%: entra un pedido nuevo
      if (Math.random() < 0.4) {
        demo.current.lastNum += 1;
        demo.current.enCocina.push(makeOrder(demo.current.lastNum, 0));
      }
      setEnCocina([...demo.current.enCocina]);
      setListos([...demo.current.listos]);
    }, 3500);

    return () => clearInterval(t);
  }, []);

  // Live updates reales (omitidos si DEMO)
  useEffect(() => {
    if (DEMO || !socket) return;
    const onRefresh = () => fetchData();
    socket.on("pos:nuevo_pedido", onRefresh);
    socket.on("pos:estado_pedido", onRefresh);
    socket.on("board:refresh", onRefresh);
    const interval = setInterval(() => {
      if (!connected) fetchData();
    }, 15000);
    return () => {
      clearInterval(interval);
      socket.off("pos:nuevo_pedido", onRefresh);
      socket.off("pos:estado_pedido", onRefresh);
      socket.off("board:refresh", onRefresh);
    };
  }, [socket, connected]);

  return (
    <Box minH="100dvh" bgGradient="linear(to-b, white, gray.50)">
      {/* Banner de “nuevos listos” */}
      <Box
        position="fixed"
        top={5}
        left="50%"
        transform={`translate(-50%, ${flashReady ? "0" : "-16px"})`}
        opacity={flashReady ? 1 : 0}
        transition="all .25s ease"
        bg={brand}
        color="white"
        px={4}
        py={2}
        borderRadius="xl"
        boxShadow="lg"
        zIndex={10}
        fontWeight="semibold"
      >
        ¡Nuevos pedidos listos!
      </Box>

      <Container maxW="880px" py={5}>
        {/* Header centrado con logo */}
        <Flex
          align="center"
          justify="center"
          bg="white"
          borderWidth="1px"
          borderRadius="2xl"
          px={4}
          py={3}
          boxShadow="sm"
        >
          <Flex align="center" gap={4}>
            <Image
              src="/logo.png"
              alt="Burgerinn"
              width={210}
              height={60}
              priority
            />
            <Heading size="lg" letterSpacing="tight" color="gray.800">
              Board
            </Heading>
          </Flex>
        </Flex>

        {/* Columnas apiladas (TV vertical) */}
        <Grid mt={6} gap={6} templateColumns="1fr">
          <BoardColumn
            title="En preparación"
            subtitle={`${enCocina.length} pedidos`}
            color={brand}
            loading={loading && !DEMO}
            orders={enCocina}
          />
          <BoardColumn
            title="Listos para entregar"
            subtitle={`${listos.length} pedidos`}
            color={brand}
            loading={loading && !DEMO}
            orders={listos}
            emphasize
          />
        </Grid>

        <Text mt={5} textAlign="center" fontSize="md" color="gray.500">
          TV 43” en vertical recomendado •{" "}
          {DEMO ? "Demostración activa" : "Se actualiza automáticamente"}
        </Text>
      </Container>
    </Box>
  );
}
