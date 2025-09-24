// src/components/pos/CartSideBar.tsx
"use client";

import {
  Box,
  Button,
  Flex,
  Heading,
  IconButton,
  Text,
  Separator,
  Icon,
} from "@chakra-ui/react";
import { useState, useMemo } from "react";
import { useCart } from "@/store/cart";
import { useCatalogo } from "@/api/useCatalogo";
import { cents } from "@/lib/money";
import { FiPlus, FiMinus, FiTrash2 } from "react-icons/fi";
import EditItemModal from "./EditItemModal";
import CheckoutDrawer from "./CheckoutDrawer"; // 👈 NEW
import { useTurnoActual } from "@/api/useTurnoActual"; // 👈 NEW
import { useConfig } from "@/store/config"; // 👈 NEW

export default function CartSidebar() {
  const { items, inc, dec, remove, subtotal } = useCart();
  const { data: productos = [] } = useCatalogo();
  const [editingUid, setEditingUid] = useState<string | null>(null);

  const prodById = useMemo(
    () => new Map(productos.map((p) => [p.id, p])),
    [productos]
  );
  const editingItem = items.find((i) => i.uid === editingUid) || null;
  const editingProduct = editingItem
    ? prodById.get(editingItem.productoId) || null
    : null;

  // ⬇️ Etapa 5
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const { sucursalId, dispositivoId } = useConfig();
  const turno = useTurnoActual(sucursalId, dispositivoId);
  const continuarDisabled = items.length === 0 || !turno.data;

  return (
    <Box borderWidth="1px" rounded="2xl" bg="white" p={4} h="full">
      <Heading size="md" mb={3}>
        Carrito
      </Heading>

      {items.length === 0 ? (
        <Text color="gray.500">Aún no hay productos.</Text>
      ) : (
        <>
          <Box display="grid" gap={3} maxH="60vh" overflow="auto" pr={2}>
            {items.map((it) => {
              const lineTotal =
                (it.basePrecioCent +
                  it.personalizaciones.reduce(
                    (a, p) => a + p.deltaPrecioCent,
                    0
                  )) *
                it.qty;

              return (
                <Box key={it.uid} borderWidth="1px" rounded="lg" p={3}>
                  <Flex justify="space-between" align="start" gap={2}>
                    <Box>
                      <Text fontWeight="semibold">
                        {it.nombre}
                        {it.varianteNombre ? ` • ${it.varianteNombre}` : ""}
                      </Text>
                      {it.personalizaciones.length ? (
                        <Text mt={1} fontSize="sm" color="gray.600">
                          {it.personalizaciones
                            .map((p) => p.etiqueta)
                            .join(", ")}
                        </Text>
                      ) : null}

                      {/* Botoncito editar */}
                      <Button
                        mt={2}
                        size="xs"
                        variant="ghost"
                        onClick={() => setEditingUid(it.uid)}
                      >
                        Editar
                      </Button>
                    </Box>

                    <IconButton
                      aria-label="Eliminar"
                      variant="ghost"
                      onClick={() => remove(it.uid)}
                    >
                      <Icon as={FiTrash2} />
                    </IconButton>
                  </Flex>

                  <Flex mt={2} justify="space-between" align="center">
                    <Flex align="center" gap={2}>
                      <IconButton
                        aria-label="menos"
                        size="xs"
                        variant="outline"
                        onClick={() => dec(it.uid)}
                      >
                        <Icon as={FiMinus} />
                      </IconButton>
                      <Text w="28px" textAlign="center">
                        {it.qty}
                      </Text>
                      <IconButton
                        aria-label="más"
                        size="xs"
                        variant="outline"
                        onClick={() => inc(it.uid)}
                      >
                        <Icon as={FiPlus} />
                      </IconButton>
                    </Flex>
                    <Text fontWeight="bold">{cents(lineTotal)}</Text>
                  </Flex>
                </Box>
              );
            })}
          </Box>

          <Separator my="3" />

          <Flex justify="space-between" fontWeight="bold">
            <Text>Subtotal</Text>
            <Text>{cents(subtotal())}</Text>
          </Flex>

          <Button
            mt={4}
            w="full"
            variant="solid"
            size="lg"
            disabled={continuarDisabled}
            onClick={() => setCheckoutOpen(true)} // 👈 abre checkout
          >
            Continuar
          </Button>

          {!turno.data && (
            <Text mt={2} fontSize="sm" color="gray.600">
              Abrí un turno para poder cobrar.
            </Text>
          )}
        </>
      )}

      {editingItem && editingProduct && (
        <EditItemModal
          item={editingItem}
          producto={editingProduct}
          onClose={() => setEditingUid(null)}
        />
      )}

      {/* 👇 Drawer de checkout */}
      <CheckoutDrawer
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
      />
    </Box>
  );
}
