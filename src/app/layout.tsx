import type { Metadata } from "next";
import { Toaster } from "sonner";
import { assertProductionEnv } from "@/lib/env";
import "./globals.css";

assertProductionEnv();

export const metadata: Metadata = {
  title: { default: "Gestão Nacional de Garantia", template: "%s | Rede ANCORA" },
  description: "Gestão nacional de garantia, fabricantes, contas a receber e produtividade.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><body>{children}<Toaster richColors position="top-right" /></body></html>;
}
