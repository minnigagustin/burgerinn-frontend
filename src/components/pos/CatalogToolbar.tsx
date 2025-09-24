// src/components/pos/CatalogToolbar.tsx
"use client";

import { Box, Button, Flex, HStack, Input, Badge } from "@chakra-ui/react";
import { useRef, useEffect } from "react";

export type CatChip = { id: string | null; nombre: string; count?: number };

export default function CatalogToolbar({
  q,
  setQ,
  catId,
  setCatId,
  cats,
}: {
  q: string;
  setQ: (s: string) => void;
  catId: string | null;
  setCatId: (id: string | null) => void;
  cats: CatChip[];
}) {
  const inpRef = useRef<HTMLInputElement | null>(null);

  // atajo: "/" para enfocar búsqueda
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && inpRef.current) {
        e.preventDefault();
        inpRef.current.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const clearAll = () => {
    setQ("");
    setCatId(null);
  };

  return (
    <Box bg="white" borderWidth="1px" rounded="xl" p={3}>
      <Flex align="center" gap={3} wrap="wrap">
        <Input
          ref={inpRef}
          placeholder='Buscar producto (atajo "/")…'
          value={q}
          onChange={(e) => setQ(e.target.value)}
          maxW="360px"
        />

        <HStack gap={2} wrap="wrap">
          <Button
            size="sm"
            variant={catId === null ? "solid" : "outline"}
            onClick={() => setCatId(null)}
          >
            Todas
          </Button>

          {cats.map((c) => (
            <Button
              key={c.id ?? "otros"}
              size="sm"
              variant={catId === c.id ? "solid" : "outline"}
              onClick={() => setCatId(c.id)}
            >
              {c.nombre}
              {!!c.count && (
                <Badge ml={2} colorPalette="gray" variant="subtle">
                  {c.count}
                </Badge>
              )}
            </Button>
          ))}

          {(q || catId !== null) && (
            <Button size="sm" variant="ghost" onClick={clearAll}>
              Limpiar
            </Button>
          )}
        </HStack>
      </Flex>
    </Box>
  );
}
