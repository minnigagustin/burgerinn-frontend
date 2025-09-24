"use client";

import { useSocket } from "@/hooks/useSoclet";
import { Badge, HStack, Tooltip } from "@chakra-ui/react";

export default function SocketStatus() {
  const { connected } = useSocket();

  return (
    <Tooltip label={connected ? "Conectado en tiempo real" : "Desconectado"}>
      <HStack>
        <Badge
          colorScheme={connected ? "green" : "red"}
          variant="solid"
          borderRadius="full"
          px={3}
          py={1}
        >
          {connected ? "Online" : "Offline"}
        </Badge>
      </HStack>
    </Tooltip>
  );
}
