// src/components/pos/CheckoutDrawer.tsx
"use client";

import {
  Badge,
  Box,
  Button,
  DrawerRoot,
  DrawerBackdrop,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerBody,
  DrawerFooter,
  DrawerCloseTrigger,
  Fieldset,
  Field,
  HStack,
  Input,
  Separator,
  Text,
  Flex,
  DrawerPositioner,
  DialogRoot,
  DialogBackdrop,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
  DialogPositioner,
} from "@chakra-ui/react";
import { useMemo, useState } from "react";
import { useCart } from "@/store/cart";
import { useCatalogo } from "@/api/useCatalogo";
import { cents } from "@/lib/money";
import { useConfig } from "@/store/config";
import { useTurnoActual } from "@/api/useTurnoActual";
import { useCrearPedido } from "@/api/useCrearPedido";
import { useAgregarPagos } from "@/api/useAgregarPagos";
import { useCambiarEstado } from "@/api/useCambiarEstado";

type Metodo = "EFECTIVO" | "TARJETA" | "OTRO";

/** Parsear texto de pesos (“6.000”, “6000”, “6.000,50”, “6000.5”) a número en PESOS */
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
    const cent = entero + dec.padEnd(2, "0") || "0";
    const pesos = Number(cent) / 100;
    console.log(
      "[parsePesos] input:",
      input,
      "=> entero:",
      entero,
      "dec:",
      dec,
      "cent:",
      cent,
      "pesos:",
      pesos
    );
    return pesos;
  }

  const pesos = Number(raw.replace(/[^\d]/g, "") || "0");
  console.log("[parsePesos] input:", input, "=> entero sin decimales:", pesos);
  return pesos;
}

export default function CheckoutDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { items, subtotal, clear } = useCart();

  // IMPORTANTe: subtotal() está en **PESOS** (según lo que se ve en UI y tus helpers de formato)
  const totalPesos = subtotal();
  console.log(
    "[Checkout] subtotal() (pesos):",
    totalPesos,
    "formateado:",
    cents(totalPesos)
  );

  const { data: catalogo = [] } = useCatalogo();
  const { sucursalId, dispositivoId } = useConfig();
  const turno = useTurnoActual(sucursalId, dispositivoId);

  const [nombre, setNombre] = useState("");
  const [paraLlevar, setParaLlevar] = useState<boolean>(false);
  const [metodo, setMetodo] = useState<Metodo>("EFECTIVO");
  const [pagaCon, setPagaCon] = useState<string>("");

  // diálogo de OK + error inline
  const [ok, setOk] = useState<{ numero: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setNombre("");
    setParaLlevar(false);
    setMetodo("EFECTIVO");
    setPagaCon("");
    setError(null);
  };

  // mapa ACCIÓN por opción (para el backend)
  const opcionById = useMemo(() => {
    const m = new Map<string, { accion: string }>();
    for (const p of catalogo) {
      for (const mod of p.modificadores) {
        for (const o of mod.grupo.opciones) m.set(o.id, { accion: o.accion });
      }
    }
    return m;
  }, [catalogo]);

  const crear = useCrearPedido();
  const pagar = useAgregarPagos();
  const cambiarEstado = useCambiarEstado();

  // --- CÁLCULOS EN PESOS (no centavos) ---
  const pagadoPesos = metodo === "EFECTIVO" ? parsePesos(pagaCon) : 0;
  const faltantePesos = Math.max(0, totalPesos - pagadoPesos);
  const cambioPesos = Math.max(0, pagadoPesos - totalPesos);
  const efectivoInsuf = metodo === "EFECTIVO" && faltantePesos > 0;

  console.log(
    "[Checkout] metodo:",
    metodo,
    "| pagadoPesos:",
    pagadoPesos,
    "| totalPesos:",
    totalPesos,
    "| faltantePesos:",
    faltantePesos,
    "| cambioPesos:",
    cambioPesos
  );

  const confirm = async () => {
    if (!turno.data || items.length === 0) return;
    setError(null);
    try {
      // 1) crear pedido
      const pedido = await crear.mutateAsync({
        sucursalId,
        dispositivoId,
        nombreCliente: nombre || undefined,
        // seguimos seteando notas por compatibilidad con impresión actual
        notas: paraLlevar ? "Para llevar" : undefined,
        paraLlevar, // 👈 NUEVO: lo mandamos explícito en el body
        items: items.map((it) => ({
          productoId: it.productoId,
          varianteId: it.varianteId,
          cantidad: it.qty,
          personalizaciones: it.personalizaciones.map((p) => ({
            opcionId: p.opcionId,
            accion: opcionById.get(p.opcionId)?.accion ?? "EXTRA",
            deltaPrecioCent: p.deltaPrecioCent || 0,
          })),
        })),
      });
      // 2) registrar pago por el total calculado por el backend (centavos)
      console.log(
        "[Checkout] pedido.totalCent (centavos):",
        pedido.totalCent,
        "=> en pesos:",
        pedido.totalCent / 100
      );
      await pagar.mutateAsync({
        pedidoId: pedido.id,
        pagos: [{ metodo, montoCent: pedido.totalCent }],
      });

      // 👇 pasarlo a cocina para que aparezca en KDS/Board
      await cambiarEstado.mutateAsync({ id: pedido.id, estado: "EN_COCINA" });
      // listo
      clear?.();
      reset();
      onClose();
      setOk({ numero: pedido.numero });
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "No se pudo completar el cobro.";
      console.error("[Checkout] Error confirm:", err);
      setError(String(msg));
    }
  };

  const isLoading = crear.isPending || pagar.isPending;
  const confirmDisabled =
    !turno.data || items.length === 0 || efectivoInsuf || isLoading;

  return (
    <>
      <DrawerRoot
        open={open}
        onOpenChange={(e) => {
          if (!e.open) {
            reset();
            onClose();
          }
        }}
        placement="end"
      >
        <DrawerBackdrop />
        <DrawerPositioner>
          <DrawerContent
            maxW="lg"
            rounded="2xl"
            bg="white"
            _dark={{ bg: "gray.900" }}
          >
            <DrawerCloseTrigger />
            <DrawerHeader>
              <DrawerTitle>Cobrar</DrawerTitle>
            </DrawerHeader>
            <DrawerBody>
              {error && (
                <Box
                  role="alert"
                  mb={3}
                  p={3}
                  rounded="md"
                  borderWidth="1px"
                  bg="red.50"
                  color="red.700"
                >
                  {error}
                </Box>
              )}

              <Fieldset.Root size="lg">
                {/* Cliente */}
                <Field.Root>
                  <Field.Label>Nombre del cliente (opcional)</Field.Label>
                  <Input
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    disabled={isLoading}
                  />
                </Field.Root>

                {/* Dónde */}
                <Field.Root mt={3}>
                  <Field.Label>Destino</Field.Label>
                  <HStack gap={2}>
                    <Button
                      variant={!paraLlevar ? "solid" : "outline"}
                      onClick={() => setParaLlevar(false)}
                      disabled={isLoading}
                    >
                      Para comer aquí
                    </Button>
                    <Button
                      variant={paraLlevar ? "solid" : "outline"}
                      onClick={() => setParaLlevar(true)}
                      disabled={isLoading}
                    >
                      Para llevar
                    </Button>
                  </HStack>
                </Field.Root>

                {/* Resumen */}
                <Box mt={4} borderWidth="1px" rounded="xl" p={3}>
                  <Text fontWeight="semibold" mb={2}>
                    Resumen
                  </Text>
                  <Box
                    display="grid"
                    gap={2}
                    maxH="30vh"
                    overflow="auto"
                    pr={2}
                  >
                    {items.map((it) => {
                      const linePesos =
                        (it.basePrecioCent +
                          it.personalizaciones.reduce(
                            (a, p) => a + p.deltaPrecioCent,
                            0
                          )) *
                        it.qty;
                      // 👇 OJO: por lo visto los campos “Cent” son realmente PESOS en tu UI
                      console.log(
                        "[Resumen] linea (pesos):",
                        linePesos,
                        "item:",
                        it.nombre
                      );
                      return (
                        <Flex key={it.uid} justify="space-between" gap={3}>
                          <Box>
                            <Text>
                              {it.qty}× {it.nombre}
                              {it.varianteNombre
                                ? ` • ${it.varianteNombre}`
                                : ""}
                            </Text>
                            {!!it.personalizaciones.length && (
                              <Text fontSize="sm" color="gray.600">
                                {it.personalizaciones
                                  .map((p) => p.etiqueta)
                                  .join(", ")}
                              </Text>
                            )}
                          </Box>
                          <Text fontWeight="semibold">{cents(linePesos)}</Text>
                        </Flex>
                      );
                    })}
                  </Box>
                  <Separator my="3" />
                  <Flex justify="space-between">
                    <Text fontWeight="bold">Total</Text>
                    <Text fontWeight="bold">{cents(totalPesos)}</Text>
                  </Flex>
                </Box>

                {/* Método de pago */}
                <Field.Root mt={4}>
                  <Field.Label>Método de pago</Field.Label>
                  <HStack gap={2}>
                    {(["EFECTIVO", "TARJETA", "OTRO"] as Metodo[]).map((m) => (
                      <Button
                        key={m}
                        variant={metodo === m ? "solid" : "outline"}
                        onClick={() => setMetodo(m)}
                        disabled={isLoading}
                      >
                        {m[0] + m.slice(1).toLowerCase()}
                      </Button>
                    ))}
                  </HStack>
                </Field.Root>

                {/* Efectivo: paga con + cambio / faltante */}
                {metodo === "EFECTIVO" && (
                  <Field.Root mt={3}>
                    <Field.Label>Paga con (ARS)</Field.Label>
                    <HStack>
                      <Input
                        inputMode="decimal"
                        w="180px"
                        placeholder="0.00"
                        value={pagaCon}
                        onChange={(e) => setPagaCon(e.target.value)}
                        disabled={isLoading}
                      />
                      {cambioPesos > 0 ? (
                        <Badge colorPalette="gray" variant="subtle">
                          Cambio: {cents(cambioPesos)}
                        </Badge>
                      ) : (
                        efectivoInsuf && (
                          <Text color="red.600" fontSize="sm">
                            Falta: {cents(faltantePesos)}
                          </Text>
                        )
                      )}
                    </HStack>
                  </Field.Root>
                )}
              </Fieldset.Root>
            </DrawerBody>
            <DrawerFooter>
              <Button variant="outline" onClick={onClose} disabled={isLoading}>
                Cancelar
              </Button>
              <Button
                ml={3}
                variant="solid"
                onClick={confirm}
                loading={isLoading ? true : undefined}
                disabled={confirmDisabled}
              >
                Confirmar y cobrar
              </Button>
            </DrawerFooter>
          </DrawerContent>
        </DrawerPositioner>
      </DrawerRoot>

      {/* Diálogo centrado de confirmación */}
      <DialogRoot
        open={!!ok}
        onOpenChange={(e) => {
          if (!e.open) setOk(null);
        }}
      >
        <DialogBackdrop />
        <DialogPositioner>
          <DialogContent
            rounded="2xl"
            maxW="md"
            bg="white"
            _dark={{ bg: "gray.900" }}
          >
            <DialogHeader>
              <DialogTitle>¡Pedido creado!</DialogTitle>
            </DialogHeader>
            <DialogBody>
              <Text fontSize="lg" fontWeight="bold">
                N.º {ok?.numero}
              </Text>
              <Text mt={1} color="gray.600">
                En preparación
              </Text>
            </DialogBody>
            <DialogFooter>
              <Button variant="solid" onClick={() => setOk(null)}>
                Listo
              </Button>
            </DialogFooter>
          </DialogContent>
        </DialogPositioner>
      </DialogRoot>
    </>
  );
}
