export const cents = (v: number) =>
    (v ?? 0).toLocaleString("es-AR", { style: "currency", currency: "ARS" });
