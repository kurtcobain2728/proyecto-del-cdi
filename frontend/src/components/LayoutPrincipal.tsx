import { Outlet } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { BarraSidebar } from "@/components/BarraSidebar";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { LogOut, Bell, Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";

export default function LayoutPrincipal() {
  const { usuario, cerrarSesion } = useAuth();
  const { theme, setTheme } = useTheme();

  const alternarTema = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <BarraSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 flex items-center justify-between glass-header px-4 shrink-0 sticky top-0 z-30">
            <div className="flex items-center gap-2">
              <SidebarTrigger className="text-muted-foreground hover:text-foreground transition-colors" />
              <span className="text-sm font-medium text-muted-foreground hidden sm:inline">
                {usuario?.rol_id === 1 ? "Administración" : "Portal Médico"}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-sm text-muted-foreground hidden md:inline mr-2">
                {usuario?.nombre_completo}
              </span>
              <Button
                variant="ghost"
                size="icon"
                onClick={alternarTema}
                className="text-muted-foreground hover:text-foreground transition-colors"
                title={theme === "dark" ? "Modo claro" : "Modo oscuro"}
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </Button>
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground transition-colors">
                <Bell className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={cerrarSesion}
                className="text-muted-foreground hover:text-destructive transition-colors"
                title="Cerrar sesión"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </header>
          <main className="flex-1 overflow-auto p-4 md:p-6">
            <div className="page-enter">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
