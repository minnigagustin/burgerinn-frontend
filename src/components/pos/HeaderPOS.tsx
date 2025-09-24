"use client";

import { Box, Flex, Heading, Text, Badge, HStack } from "@chakra-ui/react";
import Image from "next/image";
import { cents } from "@/lib/money";
import { TurnoActual } from "@/api/useTurnoActual";
import OpenShiftDialog from "./OpenShiftDialog";
import CloseShiftDialog from "./CloseShiftDialog";

export default function HeaderPOS({
  turno,
  loading,
}: {
  turno: TurnoActual | null | undefined;
  loading?: boolean;
}) {
  const isOpen = !!turno;
  const numero = turno?.turno.numero;

  return (
    <Box
      bg="white"
      borderWidth="1px"
      borderRadius="2xl"
      px={4}
      py={3}
      boxShadow="sm"
    >
      <Flex align="center" gap={4} justify="space-between">
        {/* Branding */}
        <Flex align="center" gap={4}>
          <Image
            src="/logo.png"
            alt="Burgerinn"
            width={160}
            height={46}
            priority
          />
          <Heading size="lg" color="gray.800">
            POS
          </Heading>
        </Flex>

        {/* Estado + acciones */}
        <HStack gap={3}>
          {loading ? (
            <Badge
              colorPalette="gray"
              variant="subtle"
              px="3"
              py="1.5"
              rounded="lg"
            >
              Consultando turno…
            </Badge>
          ) : isOpen ? (
            <>
              <Flex
                align="center"
                gap={3}
                px={3}
                py={2}
                borderWidth="1px"
                rounded="xl"
                bg="gray.50"
              >
                <Badge colorPalette="green" variant="solid" rounded="md">
                  Abierto
                </Badge>
                <Text fontWeight="semibold">Turno #{numero}</Text>
                <Text color="gray.600">
                  Efectivo esperado:{" "}
                  <b>{cents(turno!.totales.esperado.efectivo)}</b>
                </Text>
              </Flex>
              <CloseShiftDialog turno={turno!} />
            </>
          ) : (
            <>
              <Flex
                align="center"
                gap={3}
                px={3}
                py={2}
                borderWidth="1px"
                rounded="xl"
                bg="gray.50"
              >
                <Badge colorPalette="red" variant="solid" rounded="md">
                  Cerrado
                </Badge>
                <Text color="gray.700">Sin turno abierto</Text>
              </Flex>
              <OpenShiftDialog />
            </>
          )}
        </HStack>
      </Flex>
    </Box>
  );
}
