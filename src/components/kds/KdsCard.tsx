// src/components/kds/KdsCard.tsx
"use client";
import { Box, Flex, Text, Button } from "@chakra-ui/react";
import { KdsOrder } from "@/api/useKdsPedidos";

export default function KdsCard({
  o,
  onListo,
  onEntregado,
  onVolverCocina,
}: {
  o: KdsOrder;
  onListo?: () => void;
  onEntregado?: () => void;
  onVolverCocina?: () => void;
}) {
  const edadMin = o.creadoEn
    ? Math.max(
        0,
        Math.floor((Date.now() - new Date(o.creadoEn).getTime()) / 60000)
      )
    : 0;

  return (
    <Box borderWidth="1px" rounded="xl" bg="white" p={3}>
      <Flex justify="space-between" align="start">
        <Box>
          <Text fontWeight="bold" fontSize="xl">
            #{o.numero}
          </Text>
          {o.nombreCliente ? (
            <Text color="gray.600" fontWeight="medium">
              {o.nombreCliente}
            </Text>
          ) : null}
          <Text mt={1} fontSize="sm" color="gray.500">
            hace {edadMin} min
          </Text>
        </Box>
        <Flex gap={2} wrap="wrap" justify="end">
          {onListo && (
            <Button size="sm" variant="solid" onClick={onListo}>
              Marcar listo
            </Button>
          )}
          {onEntregado && (
            <Button size="sm" variant="solid" onClick={onEntregado}>
              Entregar
            </Button>
          )}
          {onVolverCocina && (
            <Button size="sm" variant="outline" onClick={onVolverCocina}>
              Volver a cocina
            </Button>
          )}
        </Flex>
      </Flex>
    </Box>
  );
}
