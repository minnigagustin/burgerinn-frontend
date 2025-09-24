export type Variante = { id: string; nombre: string; deltaPrecioCent: number; activo?: boolean };
export type Opcion = { id: string; etiqueta: string; accion: "AGREGAR" | "QUITAR" | "MENOS" | "EXTRA"; deltaPrecioCent: number; ingredienteId?: string | null };
export type Grupo = { id: string; nombre: string; opciones: Opcion[] };
export type Producto = {
    id: string;
    nombre: string;
    precioVigenteCent: number;
    categoria?: { id: string; nombre: string; orden: number };
    variantes: Variante[];
    modificadores: { grupo: Grupo }[]; // viene envuelto en ModificadorProducto
};
