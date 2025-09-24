"use client";

import { Box, Flex, Text } from "@chakra-ui/react";

type Order = {
  id: string;
  numero: number;
  nombreCliente?: string | null;
  creadoEn?: string;
};

export default function OrderTile({
  order,
  emphasize,
}: {
  order: Order;
  emphasize?: boolean;
}) {
  const mins = order.creadoEn
    ? Math.max(
        0,
        Math.floor((Date.now() - new Date(order.creadoEn).getTime()) / 60000)
      )
    : undefined;

  return (
    <Box
      bg="white"
      borderWidth="1px"
      borderRadius="xl"
      p={4}
      boxShadow={emphasize ? "0 0 0 3px rgba(211,47,47,.18), md" : "md"}
      transition="transform .12s ease, box-shadow .12s ease"
      _hover={{ transform: "translateY(-2px)" }}
    >
      <Flex align="center" justify="space-between" mb={1}>
        <Text
          fontSize="64px" // legible a distancia en 43”
          fontWeight="extrabold"
          lineHeight="0.95"
          color="gray.900"
        >
          {order.numero}
        </Text>
        {typeof mins === "number" ? (
          <Box
            px={2.5}
            py={1}
            borderRadius="lg"
            fontSize="xs"
            fontWeight="bold"
            bg={emphasize ? "brand.50" : "gray.100"}
            color={emphasize ? "brand.500" : "gray.700"}
            whiteSpace="nowrap"
          >
            {mins} min
          </Box>
        ) : null}
      </Flex>
      {order.nombreCliente ? (
        <Text
          mt={1}
          fontSize="sm"
          color="gray.600"
          noOfLines={1}
          textTransform="capitalize"
        >
          {order.nombreCliente}
        </Text>
      ) : null}
    </Box>
  );
}
