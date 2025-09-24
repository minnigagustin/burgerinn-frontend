// src/app/pos/page.tsx
"use client";

import { Box, Container, Flex, Grid, Heading } from "@chakra-ui/react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { useCatalogo } from "@/api/useCatalogo";
import ProductGrid from "@/components/pos/ProductGrid";
import OpenShiftDialog from "@/components/pos/OpenShiftDialog";
import CloseShiftDialog from "@/components/pos/CloseShiftDialog";
import { useTurnoActual } from "@/api/useTurnoActual";
import { useConfig } from "@/store/config";
import CartSideBar from "@/components/pos/CartSideBar";
import CatalogToolbar, { CatChip } from "@/components/pos/CatalogToolbar";

export default function POSPage() {
  const { data: productos = [], isLoading } = useCatalogo();
  const { sucursalId, dispositivoId } = useConfig();
  const turno = useTurnoActual(sucursalId, dispositivoId);

  // filtros
  const [q, setQ] = useState("");
  const [catId, setCatId] = useState<string | null>(null);

  // chips de categorías (con conteo) ordenadas por orden de categoría + nombre
  const catChips: CatChip[] = useMemo(() => {
    const map = new Map<
      string | null,
      { id: string | null; nombre: string; count: number; orden: number }
    >();
    for (const p of productos) {
      const id = p.categoria?.id ?? "_otros";
      const nombre = p.categoria?.nombre ?? "Otros";
      const orden = p.categoria?.orden ?? 9999;
      const curr = map.get(id) ?? { id, nombre, count: 0, orden };
      curr.count += 1;
      map.set(id, curr);
    }
    return [...map.values()]
      .sort((a, b) => a.orden - b.orden || a.nombre.localeCompare(b.nombre))
      .map(({ id, nombre, count }) => ({ id, nombre, count }));
  }, [productos]);

  // aplicar filtros
  const visibles = useMemo(() => {
    const ql = q.trim().toLowerCase();
    return productos.filter((p) => {
      const okCat = catId === null || (p.categoria?.id ?? "_otros") === catId;
      const okQ =
        !ql ||
        p.nombre.toLowerCase().includes(ql) ||
        (p.categoria?.nombre?.toLowerCase() ?? "").includes(ql);
      return okCat && okQ;
    });
  }, [productos, q, catId]);

  return (
    <Box minH="100dvh" bg="gray.50">
      <Container maxW="7xl" py={4}>
        {/* Header */}
        <Flex
          align="center"
          justify="space-between"
          bg="white"
          borderWidth="1px"
          rounded="2xl"
          px={4}
          py={3}
        >
          <Flex align="center" gap={4}>
            <Image src="/logo.png" alt="Burgerinn" width={150} height={44} />
            <Heading size="md" color="brand.500">
              Punto de venta
            </Heading>
          </Flex>
          <Flex gap={3}>
            {turno.data ? (
              <CloseShiftDialog turno={turno.data} />
            ) : (
              <OpenShiftDialog />
            )}
          </Flex>
        </Flex>

        {/* Barra de búsqueda + chips */}
        <Box mt={4}>
          <CatalogToolbar
            q={q}
            setQ={setQ}
            catId={catId}
            setCatId={setCatId}
            cats={catChips}
          />
        </Box>

        {/* Contenido */}
        <Grid mt={6} templateColumns={{ base: "1fr", lg: "2fr 1fr" }} gap={6}>
          <Box>
            {isLoading ? (
              <Box>cargando catálogo…</Box>
            ) : (
              <ProductGrid productos={visibles} />
            )}
          </Box>
          <CartSideBar />
        </Grid>
      </Container>
    </Box>
  );
}
