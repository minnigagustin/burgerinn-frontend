// src/theme/system.ts
import {
    createSystem,
    defaultConfig,
    defineTokens,
    defineRecipe,
} from "@chakra-ui/react";

// Paleta "brand" (puedes ajustar los tonos; puse compatibles con el rojo #d32f2f)
const tokens = defineTokens({
    colors: {
        brand: {
            50: { value: "#ffebee" },
            100: { value: "#ffcdd2" },
            200: { value: "#ef9a9a" },
            300: { value: "#e57373" },
            400: { value: "#ef5350" },
            500: { value: "#d32f2f" }, // principal
            600: { value: "#c62828" },
            700: { value: "#b71c1c" },
            800: { value: "#8e1717" },
            900: { value: "#5f1010" },
        },
    },
    fonts: {
        heading: { value: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif" },
        body: { value: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif" },
    },
});

// Receta para Button (v3) usando colorPalette
const button = defineRecipe({
    className: "btn",
    base: { fontWeight: "semibold", borderRadius: "md" },
    variants: {
        variant: {
            solid: {
                bg: "colorPalette.500",
                color: "white",
                _hover: { bg: "colorPalette.600" },
                _active: { bg: "colorPalette.700" },
            },
            outline: {
                borderWidth: "1px",
                borderColor: "colorPalette.500",
                color: "colorPalette.600",
                _hover: { bg: "colorPalette.50" },
            },
            ghost: {
                color: "colorPalette.600",
                _hover: { bg: "colorPalette.50" },
            },
        },
        size: {
            md: { h: "10", px: "4" },
            lg: { h: "12", px: "6" },
        },
    },
    defaultVariants: { variant: "solid", size: "md" },
});

// Crear el “system”. Forzamos light mode inicial.
export const system = createSystem(
    { ...defaultConfig, initialColorMode: "light", cssVarsRoot: ":root" },
    {
        theme: {
            tokens,
            recipes: {
                button, // sobre-escribe la receta de <Button />
            },
        },
    }
);
