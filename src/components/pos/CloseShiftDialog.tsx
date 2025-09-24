// src/components/caja/CloseShiftDialog.tsx
"use client";

import {
  Button,
  DialogRoot,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
  Fieldset,
  Field,
  HStack,
  Input,
  Textarea,
  Box,
  Text,
  Badge,
  Flex,
} from "@chakra-ui/react";
import { useState, useMemo } from "react";
import { useCerrarTurno } from "@/api/useCerrarTurno";
import { useConfig } from "@/store/config";
import { TurnoActual } from "@/api/useTurnoActual";
import { cents } from "@/lib/money";

/** Parsear texto de pesos (“120700”, “120.700”, “120.700,50”, “120700,5”) a número en PESOS */
function parsePesos(input: string): number {
  const raw = (input || "").replace(/[^\d.,]/g, "");
  const lastComma = raw.lastIndexOf(",");
  const lastDot = raw.lastIndexOf(".");
  const sep = Math.max(lastComma, lastDot);

  if (sep >= 0) {
    const entero = raw.slice(0, sep).replace(/[.,]/g, "") || "0";
    const dec = raw
      .slice(sep + 1)
      .replace(/[^\d]/g, "")
      .slice(0, 2);
    const cent = entero + dec.padEnd(2, "0");
    return Number(cent) / 100; // PESOS
  }
  // Sin decimales: tomar todo como pesos enteros
  return Number(raw.replace(/[^\d]/g, "") || "0");
}

/** Convertir PESOS a centavos enteros para enviar al backend */
function toCent(pesos: number): number {
  return Math.round(pesos * 100);
}

export default function CloseShiftDialog({ turno }: { turno: TurnoActual }) {
  const { sucursalId, dispositivoId, usuarioCaja } = useConfig();
  const cerrar = useCerrarTurno(sucursalId, dispositivoId);

  const [open, setOpen] = useState(false);
  const [efectivo, setEfectivo] = useState("");
  const [tarjeta, setTarjeta] = useState("");
  const [otros, setOtros] = useState("");
  const [usuario, setUsuario] = useState(usuarioCaja ?? "");
  const [notas, setNotas] = useState("");

  // IMPORTANTE: 'esperado' está en **PESOS** (como se muestra en la UI)
  const esperado = turno.totales.esperado;

  // Calcular diferencias EN PESOS (UI)
  const difs = useMemo(() => {
    const e = parsePesos(efectivo) - (esperado.efectivo ?? 0);
    const t = parsePesos(tarjeta) - (esperado.tarjeta ?? 0);
    const o = parsePesos(otros) - (esperado.otros ?? 0);
    const s = e + t + o;
    return { e, t, o, s };
  }, [efectivo, tarjeta, otros, esperado]);

  const colorFor = (v: number) => (v === 0 ? "green" : v > 0 ? "blue" : "red");

  const onConfirm = async () => {
    await cerrar.mutateAsync({
      sucursalId,
      dispositivoId,
      efectivoContadoCent: toCent(parsePesos(efectivo)),
      tarjetaReportadaCent: toCent(parsePesos(tarjeta)),
      otrosReportadoCent: toCent(parsePesos(otros)),
      cerradoPor: usuario || undefined,
      notasCierre: notas || undefined,
      arqueoJson: undefined,
    });
    setOpen(false);
  };

  return (
    <DialogRoot open={open} onOpenChange={(e) => setOpen(e.open)}>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Cerrar turno
      </Button>

      <DialogContent rounded="2xl" maxW="lg">
        <DialogHeader>
          <DialogTitle>Cerrar turno #{turno.turno.numero}</DialogTitle>
        </DialogHeader>

        <DialogBody>
          {/* Resumen esperado (en PESOS) */}
          <Box borderWidth="1px" rounded="xl" p={3} bg="gray.50" mb={4}>
            <Text fontWeight="semibold" mb={1}>
              Esperado
            </Text>
            <Flex gap={3} flexWrap="wrap">
              <Badge colorPalette="gray" variant="subtle">
                Efectivo: {cents(esperado.efectivo ?? 0)}
              </Badge>
              <Badge colorPalette="gray" variant="subtle">
                Tarjeta: {cents(esperado.tarjeta ?? 0)}
              </Badge>
              <Badge colorPalette="gray" variant="subtle">
                Otros: {cents(esperado.otros ?? 0)}
              </Badge>
            </Flex>
          </Box>

          {/* Conteos (inputs en PESOS) */}
          <Fieldset.Root size="lg" maxW="md">
            <Field.Root>
              <Field.Label>Efectivo contado (ARS)</Field.Label>
              <Input
                placeholder="0.00"
                inputMode="decimal"
                value={efectivo}
                onChange={(e) => setEfectivo(e.target.value)}
              />
              <Text mt={1} color={`${colorFor(difs.e)}.600`} fontSize="sm">
                Dif: {cents(difs.e)}
              </Text>
            </Field.Root>

            <HStack gap={4} mt={3} align="start">
              <Field.Root flex="1">
                <Field.Label>Tarjeta reportada (ARS)</Field.Label>
                <Input
                  placeholder="0.00"
                  inputMode="decimal"
                  value={tarjeta}
                  onChange={(e) => setTarjeta(e.target.value)}
                />
                <Text mt={1} color={`${colorFor(difs.t)}.600`} fontSize="sm">
                  Dif: {cents(difs.t)}
                </Text>
              </Field.Root>

              <Field.Root flex="1">
                <Field.Label>Otros (ARS)</Field.Label>
                <Input
                  placeholder="0.00"
                  inputMode="decimal"
                  value={otros}
                  onChange={(e) => setOtros(e.target.value)}
                />
                <Text mt={1} color={`${colorFor(difs.o)}.600`} fontSize="sm">
                  Dif: {cents(difs.o)}
                </Text>
              </Field.Root>
            </HStack>

            <HStack gap={4} mt={4}>
              <Field.Root flex="1">
                <Field.Label>Cerrado por</Field.Label>
                <Input
                  placeholder="Nombre"
                  value={usuario}
                  onChange={(e) => setUsuario(e.target.value)}
                />
              </Field.Root>
            </HStack>

            <Field.Root mt={3}>
              <Field.Label>Notas (opcional)</Field.Label>
              <Textarea
                placeholder="Observaciones del cierre"
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
              />
            </Field.Root>
          </Fieldset.Root>

          <Box mt={4}>
            <Badge colorPalette={colorFor(difs.s)} variant="solid">
              Diferencia total: {cents(difs.s)}
            </Badge>
          </Box>
        </DialogBody>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button
            ml={3}
            variant="solid"
            onClick={onConfirm}
            loading={cerrar.isPending ? true : undefined}
          >
            Confirmar cierre
          </Button>
        </DialogFooter>
      </DialogContent>
    </DialogRoot>
  );
}
