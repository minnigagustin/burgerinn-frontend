// src/app/caja/turnos/page.tsx
"use client";
import {
  Box,
  Button,
  Flex,
  Heading,
  HStack,
  Input,
  Text,
} from "@chakra-ui/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useTurnos } from "@/api/useTurnos";
import { cents } from "@/lib/money";

function iso(d: Date) {
  return d.toISOString().slice(0, 10);
}

export default function TurnosPage() {
  const today = useMemo(() => new Date(), []);
  const start = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d;
  }, []);
  const [desde, setDesde] = useState(iso(start));
  const [hasta, setHasta] = useState(iso(today));

  const { data, isLoading, refetch } = useTurnos({ desde, hasta });

  return (
    <Box p={4}>
      <Heading size="lg">Turnos de caja</Heading>

      <HStack mt={4} gap={3} flexWrap="wrap">
        <Box>
          <Text fontSize="sm" color="gray.600">
            Desde
          </Text>
          <Input
            type="date"
            value={desde}
            onChange={(e) => setDesde(e.target.value)}
          />
        </Box>
        <Box>
          <Text fontSize="sm" color="gray.600">
            Hasta
          </Text>
          <Input
            type="date"
            value={hasta}
            onChange={(e) => setHasta(e.target.value)}
          />
        </Box>
        <Button onClick={() => refetch()} variant="solid">
          Buscar
        </Button>
      </HStack>

      <Box mt={4} borderWidth="1px" rounded="xl" bg="white" p={3}>
        {isLoading ? (
          <Text>cargando…</Text>
        ) : !data?.data?.length ? (
          <Text color="gray.600">Sin turnos en el rango.</Text>
        ) : (
          <Box display="grid" gap={2}>
            {data.data.map((t) => (
              <Flex
                key={t.id}
                align="center"
                justify="space-between"
                borderWidth="1px"
                rounded="md"
                p={3}
              >
                <Box>
                  <Text fontWeight="semibold">
                    Turno #{t.numero} • {t.sucursalId}/{t.dispositivoId}
                  </Text>
                  <Text fontSize="sm" color="gray.600">
                    Abierto: {new Date(t.aperturadoEn).toLocaleString()}{" "}
                    {t.cerradoEn
                      ? `• Cerrado: ${new Date(t.cerradoEn).toLocaleString()}`
                      : "• (abierto)"}
                  </Text>
                </Box>
                <HStack gap={3}>
                  {t.cerradoEn && (
                    <Text fontWeight="bold">
                      Efec esp: {cents(t.totalEfecEsperadoCent ?? 0)}
                    </Text>
                  )}
                  <Button
                    as={Link}
                    href={`/turnos/${t.id}`}
                    variant="outline"
                    size="sm"
                  >
                    Ver resumen
                  </Button>
                </HStack>
              </Flex>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
}
