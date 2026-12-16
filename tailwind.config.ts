import type { Config } from "tailwindcss";

// Paleta do artefato: azul da faixa Mercosul, laranja de sinalizacao.
// Cores de fundo/texto vem de variaveis CSS (claro/escuro em globals.css).
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bl: "#1b3f94",
        or: "#e8590c",
        bg: "var(--bg)",
        pn: "var(--pn)",
        ln: "var(--ln)",
        ink: "var(--ink)",
        mu: "var(--mu)",
        blt: "var(--blt)",
        ort: "var(--ort)",
        orb: "var(--orb)",
        okt: "var(--okt)",
        okb: "var(--okb)",
        rd: "var(--rd)",
      },
      fontFamily: {
        sans: ["var(--font-barlow)", "system-ui", "sans-serif"],
        semi: ["var(--font-barlow-semi)", "var(--font-barlow)", "sans-serif"],
        cond: ["var(--font-barlow-cond)", "var(--font-barlow)", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
