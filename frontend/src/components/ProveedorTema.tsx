import { ThemeProvider } from "next-themes";
import { ReactNode } from "react";

interface ProveedorTemaProps {
  children: ReactNode;
}

export function ProveedorTema({ children }: ProveedorTemaProps) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      {children}
    </ThemeProvider>
  );
}
