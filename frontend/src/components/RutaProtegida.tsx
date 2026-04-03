import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2 } from "lucide-react";

interface Props {
  children: React.ReactNode;
  rolRequerido?: number; // 1 = Admin, 2 = Médico
}

export default function RutaProtegida({ children, rolRequerido }: Props) {
  const { session, usuario, cargando } = useAuth();

  if (cargando) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!session) return <Navigate to="/login" replace />;
  if (!usuario) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (rolRequerido && usuario.rol_id !== rolRequerido) {
    // Redirigir según rol
    if (usuario.rol_id === 1) return <Navigate to="/admin/dashboard" replace />;
    if (usuario.rol_id === 2) return <Navigate to="/doctor/dashboard" replace />;
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
