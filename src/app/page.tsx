"use client";

import { Box, Button, Container, Grid, Heading, Text } from "@chakra-ui/react";
import Link from "next/link";

export default function Home() {
  return (
    <Container maxW="6xl" py={10}>
      <Heading mb={2}>Bienvenido</Heading>
      <Text mb={8} color="gray.600">
        Suite de puntos de venta para BurgerInn.
      </Text>

      <Grid templateColumns={["1fr", "repeat(3, 1fr)"]} gap={6}>
        <Box p={6} borderWidth="1px" borderRadius="lg" shadow="sm">
          <Heading size="md" mb={3}>
            Caja (POS)
          </Heading>
          <Text mb={4} color="gray.600">
            Tomar pedidos, pagos e impresión.
          </Text>
          <Button as={Link} href="/pos" variant="solid">
            Ir a Caja
          </Button>
        </Box>

        <Box p={6} borderWidth="1px" borderRadius="lg" shadow="sm">
          <Heading size="md" mb={3}>
            KDS
          </Heading>
          <Text mb={4} color="gray.600">
            Gestión de cocina y tiempos.
          </Text>
          <Button as={Link} href="/kds" variant="outline">
            Abrir KDS
          </Button>
        </Box>

        <Box p={6} borderWidth="1px" borderRadius="lg" shadow="sm">
          <Heading size="md" mb={3}>
            Board
          </Heading>
          <Text mb={4} color="gray.600">
            Pantalla de órdenes listas.
          </Text>
          <Button as={Link} href="/board" variant="outline">
            Ver Board
          </Button>
        </Box>
      </Grid>
    </Container>
  );
}
