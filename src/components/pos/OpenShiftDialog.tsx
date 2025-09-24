"use client";

import {
  Button,
  DialogRoot,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
  Fieldset,
  Field,
  HStack,
  Input,
  Textarea,
} from "@chakra-ui/react";
import { useState } from "react";
import { useAbrirTurno } from "@/api/useTurnoAbrir";
import { useConfig } from "@/store/config";

function pesosToCent(v: string) {
  const num = Number(v.replace(",", "."));
  return Number.isFinite(num) ? Math.round(num * 100) : 0;
}

export default function OpenShiftDialog() {
  const { sucursalId, dispositivoId, usuarioCaja } = useConfig();
  const abrir = useAbrirTurno(sucursalId, dispositivoId);

  const [open, setOpen] = useState(false);
  const [fondo, setFondo] = useState("");
  const [usuario, setUsuario] = useState(usuarioCaja ?? "");
  const [notas, setNotas] = useState("");

  const onConfirm = async () => {
    await abrir.mutateAsync({
      sucursalId,
      dispositivoId,
      fondoInicialCent: pesosToCent(fondo),
      abiertoPor: usuario || undefined,
      notasApertura: notas || undefined,
    });
    setOpen(false);
  };

  return (
    <DialogRoot open={open} onOpenChange={(e) => setOpen(e.open)}>
      <Button variant="solid" onClick={() => setOpen(true)}>
        Abrir turno
      </Button>

      <DialogContent rounded="2xl">
        <DialogHeader>
          <DialogTitle>Abrir turno</DialogTitle>
        </DialogHeader>

        <DialogBody>
          <Fieldset.Root size="lg" maxW="md">
            <Field.Root>
              <Field.Label>Fondo inicial (ARS)</Field.Label>
              <Input
                placeholder="0.00"
                inputMode="decimal"
                value={fondo}
                onChange={(e) => setFondo(e.target.value)}
              />
            </Field.Root>

            <HStack gap={4} mt={3}>
              <Field.Root>
                <Field.Label>Cajero/a</Field.Label>
                <Input
                  placeholder="Nombre"
                  value={usuario}
                  onChange={(e) => setUsuario(e.target.value)}
                />
              </Field.Root>
            </HStack>

            <Field.Root mt={3}>
              <Field.Label>Notas (opcional)</Field.Label>
              <Textarea
                placeholder="Observaciones"
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
              />
            </Field.Root>
          </Fieldset.Root>
        </DialogBody>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button
            ml={3}
            variant="solid"
            onClick={onConfirm}
            loading={abrir.isPending ? true : undefined} // v3 usa `loading`
          >
            Confirmar
          </Button>
        </DialogFooter>
      </DialogContent>
    </DialogRoot>
  );
}
