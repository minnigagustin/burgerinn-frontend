"use client";

import { Box, Button, Flex, Text } from "@chakra-ui/react";
import { CatalogProducto } from "@/api/useCatalogo";
import { cents } from "@/lib/money";

function precioDesdeCent(p: CatalogProducto) {
  const minDelta = p.variantes?.length
    ? Math.min(
        ...p.variantes
          .filter((v) => v.activo)
          .map((v) => v.deltaPrecioCent || 0)
      )
    : 0;
  return p.precioVigenteCent + (isFinite(minDelta) ? minDelta : 0);
}

export default function ProductCard({
  p,
  onClick,
}: {
  p: CatalogProducto;
  onClick: () => void;
}) {
  const desde = precioDesdeCent(p);

  return (
    <Box
      borderWidth="1px"
      rounded="xl"
      bg="white"
      p={3}
      _hover={{ boxShadow: "md", transform: "translateY(-2px)" }}
      transition="all .15s ease"
      minH="100px"
      display="flex"
      flexDir="column"
      justifyContent="space-between"
    >
      <Text fontWeight="semibold" noOfLines={2}>
        {p.nombre}
      </Text>
      <Flex align="center" justify="space-between" mt={2}>
        <Text fontWeight="bold">{cents(desde)}</Text>
        <Button size="sm" variant="outline" onClick={onClick}>
          Agregar
        </Button>
      </Flex>
    </Box>
  );
}
