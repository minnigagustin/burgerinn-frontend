"use client";

import { Box, Flex, Heading, Spacer, Badge } from "@chakra-ui/react";
import Link from "next/link";
import SocketStatus from "./SocketStatus";

export default function Header() {
  const brand = process.env.NEXT_PUBLIC_BRAND_NAME || "BurgerInn";

  return (
    <Box as="header" bg="brand.500" color="white" px={4} py={3} shadow="md">
      <Flex align="center" gap={4}>
        <Heading size="md" letterSpacing="wide">
          {brand}
        </Heading>

        <Badge bg="white" color="brand.500" px={2} py={1} borderRadius="md">
          POS Suite
        </Badge>

        <Spacer />

        <Flex gap={4} align="center" fontWeight="semibold">
          <Link href="/">Inicio</Link>
          <Link href="/pos">Caja</Link>
          <Link href="/kds">KDS</Link>
          <Link href="/board">Board</Link>
          <SocketStatus />
        </Flex>
      </Flex>
    </Box>
  );
}
