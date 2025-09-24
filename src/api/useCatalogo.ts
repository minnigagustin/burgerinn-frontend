import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

// Tipos mínimos según tu /catalogo/listarProductos
export type CatalogOpcion = {
    id: string;
    etiqueta: string;
    deltaPrecioCent: number;
    accion: "AGREGAR" | "QUITAR" | "MENOS" | "EXTRA";
    activo: boolean;
    orden: number;
};

export type CatalogGrupo = {
    id: string;
    nombre: string;
    activo: boolean;
    orden: number;
    opciones: CatalogOpcion[];
};

export type CatalogVariante = {
    id: string;
    nombre: string;
    deltaPrecioCent: number;
    activo: boolean;
    orden: number;
};

export type CatalogCategoria = {
    id: string;
    nombre: string;
    orden: number;
};

export type CatalogProducto = {
    id: string;
    nombre: string;
    precioVigenteCent: number;
    categoria: CatalogCategoria | null;
    variantes: CatalogVariante[];
    modificadores: { grupo: CatalogGrupo }[];
};

export function useCatalogo() {
    return useQuery<CatalogProducto[]>({
        queryKey: ["catalogo", "productos"],
        queryFn: async () => {
            const { data } = await api.get("/catalogo/productos");
            return data ?? [];
        },
        staleTime: 60_000,
    });
}
