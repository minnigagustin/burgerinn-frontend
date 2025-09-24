// src/app/caja/turnos/[id]/page.tsx
"use client";
import { useParams } from "next/navigation";
import {
  Box,
  Button,
  Flex,
  Grid,
  Heading,
  Separator,
  Text,
} from "@chakra-ui/react";
import { useTurnoDetalle, useImprimirCierre } from "@/api/useTurnoDetalle";
import { cents } from "@/lib/money";

function downloadCSV(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function toCsvValue(v: string) {
  // simple escapado
  if (v.includes(",") || v.includes("\n") || v.includes('"')) {
    return `"${v.replace(/"/g, '""')}"`;
  }
  return v;
}

function exportTurnoCSV(data: ReturnType<typeof useTurnoDetalle>["data"]) {
  if (!data) return;

  const lines: string[] = [];
  const head = data.turno;
  lines.push(`Turno,${head.numero}`);
  lines.push(`Sucursal,${head.sucursalId}`);
  lines.push(`Dispositivo,${head.dispositivoId}`);
  lines.push(`Abierto,${new Date(head.aperturadoEn).toLocaleString()}`);
  lines.push(
    `Cerrado,${head.cerradoEn ? new Date(head.cerradoEn).toLocaleString() : ""}`
  );
  lines.push("");

  lines.push("Totales Pagos (centavos)");
  lines.push("Metodo,MontoCent");
  lines.push(`EFECTIVO,${data.totales.pagos.efectivoCent}`);
  lines.push(`TARJETA,${data.totales.pagos.tarjetaCent}`);
  lines.push(`OTRO,${data.totales.pagos.otroCent}`);
  lines.push(`TOTAL,${data.totales.pagos.totalCent}`);
  lines.push("");

  lines.push("Esperado vs Reportado (centavos)");
  lines.push("Metodo,Esperado,Reportado,Diferencia");
  lines.push(
    `EFECTIVO,${data.totales.esperado.efectivoCent},${data.totales.reportado.efectivoCent},${data.totales.diferencia.efectivoCent}`
  );
  lines.push(
    `TARJETA,${data.totales.esperado.tarjetaCent},${data.totales.reportado.tarjetaCent},${data.totales.diferencia.tarjetaCent}`
  );
  lines.push(
    `OTROS,${data.totales.esperado.otroCent},${data.totales.reportado.otroCent},${data.totales.diferencia.otroCent}`
  );
  lines.push("");

  lines.push("Pagos");
  lines.push("Fecha,Metodo,MontoCent,PedidoId");
  for (const p of data.pagos) {
    lines.push(
      [
        new Date(p.creadoEn).toISOString(),
        p.metodo,
        String(p.montoCent),
        p.pedidoId ?? "",
      ]
        .map(toCsvValue)
        .join(",")
    );
  }
  lines.push("");

  lines.push("Movimientos");
  lines.push("Fecha,Tipo,Motivo,MontoCent,PedidoId,PagoId");
  for (const m of data.movimientos) {
    lines.push(
      [
        new Date(m.creadoEn).toISOString(),
        m.tipo,
        m.motivo ?? "",
        String(m.montoCent),
        m.pedidoId ?? "",
        m.pagoId ?? "",
      ]
        .map(toCsvValue)
        .join(",")
    );
  }

  downloadCSV(
    `turno-${head.sucursalId}-${head.dispositivoId}-${head.numero}.csv`,
    lines.join("\n")
  );
}

export default function TurnoDetallePage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { data, isLoading } = useTurnoDetalle(id);
  const imprimir = useImprimirCierre();

  return (
    <Box p={4}>
      <Heading size="lg">Resumen de turno</Heading>

      {isLoading ? (
        <Text mt={4}>cargando…</Text>
      ) : !data ? (
        <Text mt={4} color="gray.600">
          No se encontró el turno.
        </Text>
      ) : (
        <>
          <Flex mt={3} justify="space-between" align="start" gap={3}>
            <Box>
              <Text fontWeight="semibold">
                Turno #{data.turno.numero} • {data.turno.sucursalId}/
                {data.turno.dispositivoId}
              </Text>
              <Text fontSize="sm" color="gray.600">
                Abierto: {new Date(data.turno.aperturadoEn).toLocaleString()}{" "}
                {data.turno.cerradoEn
                  ? `• Cerrado: ${new Date(
                      data.turno.cerradoEn
                    ).toLocaleString()}`
                  : ""}
              </Text>
              {(data.turno.abiertoPor || data.turno.cerradoPor) && (
                <Text fontSize="sm" color="gray.600">
                  {data.turno.abiertoPor
                    ? `Abierto por: ${data.turno.abiertoPor} `
                    : ""}
                  {data.turno.cerradoPor
                    ? `• Cerrado por: ${data.turno.cerradoPor}`
                    : ""}
                </Text>
              )}
            </Box>
            <Flex gap={2}>
              <Button variant="outline" onClick={() => exportTurnoCSV(data)}>
                Exportar CSV
              </Button>
              <Button
                variant="solid"
                onClick={() => imprimir.mutate(id)}
                loading={imprimir.isPending ? true : undefined}
              >
                Imprimir cierre
              </Button>
            </Flex>
          </Flex>

          <Grid
            mt={5}
            gap={4}
            templateColumns={{ base: "1fr", md: "repeat(3, 1fr)" }}
          >
            <Box borderWidth="1px" rounded="xl" bg="white" p={3}>
              <Text fontWeight="bold" mb={1}>
                Pagos
              </Text>
              <Text>Efec: {cents(data.totales.pagos.efectivoCent)}</Text>
              <Text>Tarj: {cents(data.totales.pagos.tarjetaCent)}</Text>
              <Text>Otros: {cents(data.totales.pagos.otroCent)}</Text>
              <Separator my="2" />
              <Text fontWeight="semibold">
                Total: {cents(data.totales.pagos.totalCent)}
              </Text>
            </Box>

            <Box borderWidth="1px" rounded="xl" bg="white" p={3}>
              <Text fontWeight="bold" mb={1}>
                Esperado
              </Text>
              <Text>Efec: {cents(data.totales.esperado.efectivoCent)}</Text>
              <Text>Tarj: {cents(data.totales.esperado.tarjetaCent)}</Text>
              <Text>Otros: {cents(data.totales.esperado.otroCent)}</Text>
              <Separator my="2" />
              <Text fontWeight="semibold">
                Total: {cents(data.totales.esperado.totalCent)}
              </Text>
            </Box>

            <Box borderWidth="1px" rounded="xl" bg="white" p={3}>
              <Text fontWeight="bold" mb={1}>
                Reportado & Dif.
              </Text>
              <Text>
                Efec contado: {cents(data.totales.reportado.efectivoCent)} (
                {cents(data.totales.diferencia.efectivoCent)} dif)
              </Text>
              <Text>
                Tarj reportada: {cents(data.totales.reportado.tarjetaCent)} (
                {cents(data.totales.diferencia.tarjetaCent)} dif)
              </Text>
              <Text>
                Otros reportado: {cents(data.totales.reportado.otroCent)} (
                {cents(data.totales.diferencia.otroCent)} dif)
              </Text>
              <Separator my="2" />
              <Text fontWeight="semibold">
                Dif total: {cents(data.totales.diferencia.totalCent)}
              </Text>
            </Box>
          </Grid>

          <Grid mt={6} gap={6} templateColumns={{ base: "1fr", md: "1fr 1fr" }}>
            <Box borderWidth="1px" rounded="xl" bg="white" p={3}>
              <Text fontWeight="bold" mb={2}>
                Pagos
              </Text>
              <Box display="grid" gap={2} maxH="40vh" overflow="auto" pr={2}>
                {data.pagos.map((p) => (
                  <Flex
                    key={p.id}
                    justify="space-between"
                    borderWidth="1px"
                    rounded="md"
                    p={2}
                  >
                    <Box>
                      <Text fontWeight="semibold">{p.metodo}</Text>
                      <Text fontSize="sm" color="gray.600">
                        {new Date(p.creadoEn).toLocaleString()}
                      </Text>
                      {p.pedidoId && (
                        <Text fontSize="sm" color="gray.600">
                          Pedido: {p.pedidoId}
                        </Text>
                      )}
                    </Box>
                    <Text fontWeight="bold">{cents(p.montoCent)}</Text>
                  </Flex>
                ))}
              </Box>
            </Box>

            <Box borderWidth="1px" rounded="xl" bg="white" p={3}>
              <Text fontWeight="bold" mb={2}>
                Movimientos de caja
              </Text>
              <Box display="grid" gap={2} maxH="40vh" overflow="auto" pr={2}>
                {data.movimientos.map((m) => (
                  <Flex
                    key={m.id}
                    justify="space-between"
                    borderWidth="1px"
                    rounded="md"
                    p={2}
                  >
                    <Box>
                      <Text fontWeight="semibold">
                        {m.tipo}
                        {m.motivo ? ` • ${m.motivo}` : ""}
                      </Text>
                      <Text fontSize="sm" color="gray.600">
                        {new Date(m.creadoEn).toLocaleString()}
                      </Text>
                    </Box>
                    <Text fontWeight="bold">{cents(m.montoCent)}</Text>
                  </Flex>
                ))}
              </Box>
            </Box>
          </Grid>
        </>
      )}
    </Box>
  );
}
