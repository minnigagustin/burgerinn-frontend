"use client";

import {
  Box,
  Button,
  Flex,
  HStack,
  Input,
  Badge,
  DialogRoot,
  DialogBackdrop,
  DialogPositioner,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
  DialogCloseTrigger,
  Fieldset,
  Field,
} from "@chakra-ui/react";
import { useEffect, useMemo, useState } from "react";
import {
  CatalogProducto,
  CatalogVariante,
  CatalogOpcion,
} from "@/api/useCatalogo";
import { useCart } from "@/store/cart";
import { cents } from "@/lib/money";

export default function AddItemModal({
  producto,
  onClose,
}: {
  producto: CatalogProducto;
  onClose: () => void;
}) {
  const [open, setOpen] = useState(true);
  useEffect(() => setOpen(true), []);
  const close = () => {
    setOpen(false);
    setTimeout(onClose, 180);
  };

  const [variante, setVariante] = useState<CatalogVariante | null>(
    () =>
      producto.variantes
        ?.filter((v) => v.activo)
        .sort((a, b) => a.orden - b.orden)[0] ?? null
  );
  const [sel, setSel] = useState<Set<string>>(new Set());
  const toggleOpcion = (o: CatalogOpcion) => {
    const n = new Set(sel);
    n.has(o.id) ? n.delete(o.id) : n.add(o.id);
    setSel(n);
  };
  const [qty, setQty] = useState(1);

  const grupos = useMemo(
    () => producto.modificadores.map((m) => m.grupo).filter((g) => g.activo),
    [producto]
  );

  const basePrecioCent =
    producto.precioVigenteCent + (variante?.deltaPrecioCent ?? 0);
  const deltaModsCent = useMemo(() => {
    let acc = 0;
    for (const g of grupos)
      for (const o of g.opciones)
        if (sel.has(o.id)) acc += o.deltaPrecioCent || 0;
    return acc;
  }, [sel, grupos]);
  const lineTotal = (basePrecioCent + deltaModsCent) * qty;

  const add = useCart((s) => s.addItem);
  const onConfirm = () => {
    add({
      productoId: producto.id,
      nombre: producto.nombre,
      basePrecioCent,
      varianteId: variante?.id,
      varianteNombre: variante?.nombre ?? undefined,
      qty,
      personalizaciones: grupos.flatMap((g) =>
        g.opciones
          .filter((o) => sel.has(o.id))
          .map((o) => ({
            opcionId: o.id,
            etiqueta: o.etiqueta,
            deltaPrecioCent: o.deltaPrecioCent || 0,
          }))
      ),
    });
    close();
  };

  return (
    <DialogRoot
      open={open}
      onOpenChange={(e) => {
        if (!e.open) close();
      }}
    >
      <DialogBackdrop />
      {/* 👇 Necesario en v3 para centrar y que el contenido quede sobre el backdrop */}
      <DialogPositioner>
        <DialogContent
          rounded="2xl"
          maxW="xl"
          bg="white"
          _dark={{ bg: "gray.900" }}
        >
          <DialogCloseTrigger />
          <DialogHeader>
            <DialogTitle>Agregar: {producto.nombre}</DialogTitle>
          </DialogHeader>

          <DialogBody>
            <Fieldset.Root size="lg">
              {!!producto.variantes?.length && (
                <Field.Root>
                  <Field.Label>Elige tamaño/variante</Field.Label>
                  <HStack gap={2} flexWrap="wrap">
                    {producto.variantes
                      .filter((v) => v.activo)
                      .sort((a, b) => a.orden - b.orden)
                      .map((v) => {
                        const active = variante?.id === v.id;
                        return (
                          <Button
                            key={v.id}
                            size="sm"
                            variant={active ? "solid" : "outline"}
                            onClick={() => setVariante(v)}
                          >
                            {v.nombre}
                            {!!v.deltaPrecioCent && (
                              <Badge ml={2} colorPalette="gray">
                                {v.deltaPrecioCent > 0 ? "+" : ""}
                                {cents(v.deltaPrecioCent)}
                              </Badge>
                            )}
                          </Button>
                        );
                      })}
                  </HStack>
                </Field.Root>
              )}

              {grupos.map((g) => (
                <Box key={g.id} mt={3}>
                  <Field.Root>
                    <Field.Label>{g.nombre}</Field.Label>
                    <HStack gap={2} flexWrap="wrap">
                      {g.opciones
                        .filter((o) => o.activo)
                        .sort((a, b) => a.orden - b.orden)
                        .map((o) => {
                          const active = sel.has(o.id);
                          return (
                            <Button
                              key={o.id}
                              size="sm"
                              variant={active ? "solid" : "outline"}
                              onClick={() => toggleOpcion(o)}
                            >
                              {o.etiqueta}
                              {!!o.deltaPrecioCent && (
                                <Badge ml={2} colorPalette="gray">
                                  {o.deltaPrecioCent > 0 ? "+" : ""}
                                  {cents(o.deltaPrecioCent)}
                                </Badge>
                              )}
                            </Button>
                          );
                        })}
                    </HStack>
                  </Field.Root>
                </Box>
              ))}

              <Field.Root mt={4}>
                <Field.Label>Cantidad</Field.Label>
                <HStack>
                  <Button
                    variant="outline"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                  >
                    −
                  </Button>
                  <Input
                    w="80px"
                    textAlign="center"
                    value={qty}
                    onChange={(e) => {
                      const n = parseInt(e.target.value || "1", 10);
                      setQty(Number.isFinite(n) && n > 0 ? n : 1);
                    }}
                  />
                  <Button
                    variant="outline"
                    onClick={() => setQty((q) => q + 1)}
                  >
                    +
                  </Button>
                </HStack>
              </Field.Root>

              <Flex mt={4} align="center" justify="space-between">
                <Box>
                  <Badge colorPalette="gray" variant="subtle">
                    Base: {cents(basePrecioCent)}
                  </Badge>
                  <Badge ml={2} colorPalette="gray" variant="subtle">
                    Mods: {cents(deltaModsCent)}
                  </Badge>
                </Box>
                <Box fontWeight="bold" fontSize="xl">
                  {cents(lineTotal)}
                </Box>
              </Flex>
            </Fieldset.Root>
          </DialogBody>

          <DialogFooter>
            <Button variant="outline" onClick={close}>
              Cancelar
            </Button>
            <Button ml={3} variant="solid" onClick={onConfirm}>
              Agregar
            </Button>
          </DialogFooter>
        </DialogContent>
      </DialogPositioner>
    </DialogRoot>
  );
}
