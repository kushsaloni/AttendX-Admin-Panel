import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                syne: ["var(--font-syne)"],
                dm: ["var(--font-dm-sans)"],
            },
            colors: {
                accent: {
                    DEFAULT: "#1A6B4A",
                    light: "#E8F5EE",
                },
                sidebar: {
                    DEFAULT: "#0F1117",
                    muted: "#666978",
                    hover: "rgba(255,255,255,0.07)",
                    active: "rgba(255,255,255,0.12)",
                },
                brand: {
                    bg: "#F5F4F0",
                    card: "#FFFFFF",
                    border: "#E8E6E0",
                    muted: "#6B6B6B",
                }
            },
        },
    },
    plugins: [],
};
export default config;
