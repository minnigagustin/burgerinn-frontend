import { create } from "zustand";
import { nanoid } from "nanoid";

export type CartItem = {
    uid: string;
    productoId: string;
    nombre: string;
    basePrecioCent: number;
    varianteId?: string;
    varianteNombre?: string;
    qty: number;
    personalizaciones: { opcionId: string; etiqueta: string; deltaPrecioCent: number }[];
};

type AddPayload = Omit<CartItem, "uid">;

type CartState = {
    items: CartItem[];
    addItem: (p: AddPayload) => void;
    remove: (uid: string) => void;
    inc: (uid: string) => void;
    dec: (uid: string) => void;
    update: (uid: string, patch: Partial<Omit<CartItem, "uid" | "productoId" | "nombre">>) => void;
    subtotal: () => number;
    /** 👇 NUEVO */
    clear: () => void;
};

export const useCart = create<CartState>((set, get) => ({
    items: [],
    addItem: (p) => set((s) => ({ items: [...s.items, { ...p, uid: nanoid() }] })),
    remove: (uid) => set((s) => ({ items: s.items.filter((i) => i.uid !== uid) })),
    inc: (uid) => set((s) => ({ items: s.items.map((i) => (i.uid === uid ? { ...i, qty: i.qty + 1 } : i)) })),
    dec: (uid) => set((s) => ({ items: s.items.map((i) => (i.uid === uid ? { ...i, qty: Math.max(1, i.qty - 1) } : i)) })),
    update: (uid, patch) =>
        set((s) => ({
            items: s.items.map((i) => (i.uid === uid ? { ...i, ...patch } : i)),
        })),
    subtotal: () =>
        get().items.reduce(
            (acc, it) => acc + (it.basePrecioCent + it.personalizaciones.reduce((a, p) => a + p.deltaPrecioCent, 0)) * it.qty,
            0
        ),
    /** 👇 NUEVO */
    clear: () => set({ items: [] }),
}));
