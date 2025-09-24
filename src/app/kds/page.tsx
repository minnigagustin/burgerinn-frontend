// src/app/kds/page.tsx
"use client";

import {
  Box,
  Button,
  Container,
  Flex,
  Grid,
  Heading,
  Text,
  VStack,
} from "@chakra-ui/react";
import { useEffect, useMemo } from "react";
import { usePedidos } from "@/api/usePedidos";
import { useCambiarEstado } from "@/api/useCambiarEstado";
import { useSocket } from "@/hooks/useSocket";

function sinceMins(iso?: string) {
  if (!iso) return 0;
  const ms = Date.now() - new Date(iso).getTime();
  return Math.max(0, Math.floor(ms / 60000));
}

function Ticket({ o, onListo, onRecall }: any) {
  const mins = sinceMins(o.creadoEn);
  const items = o.items ?? [];
  return (
    <Box borderWidth="1px" rounded="xl" p={3} bg="white">
      <Flex justify="space-between" align="center" mb={2}>
        <Heading size="md">#{o.numero}</Heading>
        <Text fontWeight="semibold">{mins} min</Text>
      </Flex>
      {o.nombreCliente && (
        <Text fontSize="sm" color="gray.600" mb={2}>
          {o.nombreCliente}
        </Text>
      )}
      <VStack align="stretch" gap={2}>
        {items.map((it: any) => (
          <Box key={it.id}>
            <Text fontWeight="semibold">
              {it.cantidad}× {it.producto?.nombre}
              {it.variante?.nombre ? ` • ${it.variante?.nombre}` : ""}
            </Text>
            {!!it.personaliza?.length && (
              <Text fontSize="sm" color="gray.600">
                {it.personaliza
                  .map((p: any) => p.opcion?.etiqueta)
                  .filter(Boolean)
                  .join(", ")}
              </Text>
            )}
          </Box>
        ))}
      </VStack>

      <Flex mt={3} gap={2} wrap="wrap">
        {onListo && (
          <Button size="sm" variant="solid" onClick={onListo}>
            Marcar listo
          </Button>
        )}
        {onRecall && (
          <Button size="sm" variant="outline" onClick={onRecall}>
            Volver a cocina
          </Button>
        )}
      </Flex>
    </Box>
  );
}

export default function KDSPage() {
  const cocina = usePedidos("EN_COCINA");
  const listos = usePedidos("LISTO");
  const cambiarEstado = useCambiarEstado();
  const { socket, connected } = useSocket();

  // Live refresh por sockets (y fallback por refetchInterval del hook)
  useEffect(() => {
    if (!socket) return;
    const refresh = () => {
      cocina.refetch();
      listos.refetch();
    };
    socket.on("pos:nuevo_pedido", refresh);
    socket.on("pos:estado_pedido", refresh);
    socket.on("kds:estado", refresh);
    socket.on("board:refresh", refresh);
    return () => {
      socket.off("pos:nuevo_pedido", refresh);
      socket.off("pos:estado_pedido", refresh);
      socket.off("kds:estado", refresh);
      socket.off("board:refresh", refresh);
    };
  }, [socket]); // eslint-disable-line

  const enCocina = cocina.data ?? [];
  const enListos = listos.data ?? [];

  // Atajos de acción
  const markListo = (id: string) =>
    cambiarEstado.mutate(
      { id, estado: "LISTO" },
      { onSuccess: () => listos.refetch() }
    );

  const recallCocina = (id: string) =>
    cambiarEstado.mutate(
      { id, estado: "EN_COCINA" },
      { onSuccess: () => cocina.refetch() }
    );

  return (
    <Box minH="100dvh" bg="gray.50">
      <Container maxW="1200px" py={4}>
        <Flex align="center" justify="space-between" mb={3}>
          <Heading size="lg">KDS</Heading>
          <Text color={connected ? "green.600" : "gray.500"}>
            {connected ? "Conectado" : "Reconectando…"}
          </Text>
        </Flex>

        <Grid gap={6} templateColumns={{ base: "1fr", lg: "1fr 1fr" }}>
          {/* Columna EN COCINA */}
          <Box>
            <Flex justify="space-between" align="center" mb={2}>
              <Heading size="md">En cocina</Heading>
              <Text color="gray.600">{enCocina.length}</Text>
            </Flex>
            <Grid gap={3}>
              {enCocina.map((o) => (
                <Ticket key={o.id} o={o} onListo={() => markListo(o.id)} />
              ))}
            </Grid>
          </Box>

          {/* Columna LISTOS */}
          <Box>
            <Flex justify="space-between" align="center" mb={2}>
              <Heading size="md">Listos</Heading>
              <Text color="gray.600">{enListos.length}</Text>
            </Flex>
            <Grid gap={3}>
              {enListos.map((o) => (
                <Ticket key={o.id} o={o} onRecall={() => recallCocina(o.id)} />
              ))}
            </Grid>
          </Box>
        </Grid>
      </Container>
    </Box>
  );
}
