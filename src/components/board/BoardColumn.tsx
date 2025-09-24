"use client";

import {
  Box,
  Flex,
  Heading,
  SimpleGrid,
  Skeleton,
  Text,
} from "@chakra-ui/react";
import OrderTile from "./OrderTile";

type Order = {
  id: string;
  numero: number;
  nombreCliente?: string | null;
  creadoEn?: string;
};

export default function BoardColumn({
  title,
  subtitle,
  color,
  loading,
  orders,
  emphasize = false,
}: {
  title: string;
  subtitle?: string;
  color: string;
  loading?: boolean;
  orders: Order[];
  emphasize?: boolean;
}) {
  return (
    <Box
      borderWidth="1px"
      borderRadius="2xl"
      overflow="hidden"
      bg="white"
      boxShadow="sm"
    >
      <Flex
        px={5}
        py={4}
        align="center"
        justify="space-between"
        borderBottomWidth="1px"
      >
        <Heading size="md" color={color} letterSpacing="tight">
          {title}
        </Heading>
        {subtitle ? (
          <Box
            as="span"
            px={3}
            py={1.5}
            borderRadius="lg"
            bg="blackAlpha.50"
            fontWeight="semibold"
            color="gray.700"
          >
            {subtitle}
          </Box>
        ) : null}
      </Flex>

      <Box p={5}>
        {loading ? (
          <SimpleGrid columns={3} gap={4}>
            {Array.from({ length: 9 }).map((_, i) => (
              <Skeleton key={i} height="110px" borderRadius="xl" />
            ))}
          </SimpleGrid>
        ) : (
          <Box
            display="grid"
            // grilla fluida: llena con cards de ancho mínimo 180px
            gridTemplateColumns="repeat(auto-fill, minmax(180px, 1fr))"
            gap={4}
          >
            {orders.map((o) => (
              <OrderTile key={o.id} order={o} emphasize={emphasize} />
            ))}
            {orders.length === 0 && (
              <Text color="gray.500" fontSize="sm">
                No hay pedidos en esta sección.
              </Text>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
}
