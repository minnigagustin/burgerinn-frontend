"use client";

import { Box, Grid, Heading, SimpleGrid, Text } from "@chakra-ui/react";
import { useState, useMemo } from "react";
import { CatalogProducto } from "@/api/useCatalogo";
import ProductCard from "./ProductCard";
import AddItemDialog from "./AddItemDialog";

export default function ProductGrid({
  productos,
}: {
  productos: CatalogProducto[];
}) {
  const [selected, setSelected] = useState<CatalogProducto | null>(null);

  const porCategoria = useMemo(() => {
    const map = new Map<string, { nombre: string; items: CatalogProducto[] }>();
    for (const p of productos) {
      const key = p.categoria?.id ?? "_sin_cat";
      if (!map.has(key)) {
        map.set(key, { nombre: p.categoria?.nombre ?? "Otros", items: [] });
      }
      map.get(key)!.items.push(p);
    }
    // ordenar por nombre de producto
    for (const v of map.values()) {
      v.items.sort((a, b) => a.nombre.localeCompare(b.nombre));
    }
    return [...map.values()];
  }, [productos]);

  return (
    <>
      <Grid gap={8}>
        {porCategoria.map((cat) => (
          <Box key={cat.nombre}>
            <Heading size="md" mb={3}>
              {cat.nombre}
            </Heading>
            <SimpleGrid columns={{ base: 2, md: 3 }} gap={3}>
              {cat.items.map((p) => (
                <ProductCard key={p.id} p={p} onClick={() => setSelected(p)} />
              ))}
            </SimpleGrid>
          </Box>
        ))}
      </Grid>

      {selected ? (
        <AddItemDialog producto={selected} onClose={() => setSelected(null)} />
      ) : null}
    </>
  );
}
