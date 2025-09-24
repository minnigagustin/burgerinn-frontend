"use client";

import { Badge, Box, Flex, Heading, Text } from "@chakra-ui/react";

type Order = {
  id: string;
  numero: number;
  estado: string;
  totalCent: number;
  nombreCliente?: string | null;
  creadoEn?: string;
};

export default function OrderCard({ o }: { o: Order }) {
  const pesos = (o.totalCent || 0) / 100;

  const colorByEstado: Record<string, string> = {
    ABIERTO: "yellow",
    EN_COCINA: "orange",
    LISTO: "blue",
    ENTREGADO: "green",
    CANCELADO: "red",
  };

  return (
    <Box borderWidth="1px" borderRadius="lg" p={4} shadow="sm">
      <Flex align="center" gap={3} mb={2}>
        <Heading size="md"># {o.numero}</Heading>
        <Badge colorScheme={colorByEstado[o.estado] || "gray"}>
          {o.estado}
        </Badge>
        {o.nombreCliente && <Badge variant="subtle">{o.nombreCliente}</Badge>}
      </Flex>
      <Text color="gray.600">
        Total: <b>${pesos.toFixed(2)}</b>
      </Text>
      {o.creadoEn && (
        <Text color="gray.500" fontSize="sm" mt={1}>
          {new Date(o.creadoEn).toLocaleString()}
        </Text>
      )}
    </Box>
  );
}
