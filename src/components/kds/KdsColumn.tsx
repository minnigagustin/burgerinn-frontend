// src/components/kds/KdsColumn.tsx
"use client";
import { Box, Grid, Heading, Text } from "@chakra-ui/react";
import KdsCard from "./KdsCard";
import { KdsOrder } from "@/api/useKdsPedidos";

export default function KdsColumn({
  title,
  subtitle,
  orders,
  actions,
}: {
  title: string;
  subtitle?: string;
  orders: KdsOrder[];
  actions?: (o: KdsOrder) => {
    onListo?: () => void;
    onEntregado?: () => void;
    onVolverCocina?: () => void;
  };
}) {
  return (
    <Box>
      <Heading size="md">{title}</Heading>
      {subtitle && (
        <Text color="gray.600" mt={1}>
          {subtitle}
        </Text>
      )}
      <Grid mt={3} gap={3}>
        {orders.map((o) => (
          <KdsCard key={o.id} o={o} {...(actions ? actions(o) : {})} />
        ))}
      </Grid>
    </Box>
  );
}
