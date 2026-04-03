import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProveedorTema } from "@/components/ProveedorTema";
import RutaProtegida from "@/components/RutaProtegida";
import LayoutPrincipal from "@/components/LayoutPrincipal";
import Login from "@/pages/Login";
import ForgotPassword from "@/pages/ForgotPassword";
import NotFound from "@/pages/NotFound";

// Admin
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminUsuarios from "@/pages/admin/AdminUsuarios";
import AdminCitas from "@/pages/admin/AdminCitas";
import AdminPacientes from "@/pages/admin/AdminPacientes";
import AdminReportes from "@/pages/admin/AdminReportes";
import AdminComunicaciones from "@/pages/admin/AdminComunicaciones";
import AdminPerfil from "@/pages/admin/AdminPerfil";

// Doctor
import DoctorDashboard from "@/pages/doctor/DoctorDashboard";
import DoctorPacientes from "@/pages/doctor/DoctorPacientes";
import DoctorCalendario from "@/pages/doctor/DoctorCalendario";
import DoctorMensajes from "@/pages/doctor/DoctorMensajes";
import DoctorPerfil from "@/pages/doctor/DoctorPerfil";

const queryClient = new QueryClient();

const App = () => (
  <ProveedorTema>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/recuperar-contrasena" element={<ForgotPassword />} />
              <Route path="/" element={<Navigate to="/login" replace />} />

              {/* Rutas Admin */}
              <Route element={<RutaProtegida rolRequerido={1}><LayoutPrincipal /></RutaProtegida>}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/usuarios" element={<AdminUsuarios />} />
                <Route path="/admin/citas" element={<AdminCitas />} />
                <Route path="/admin/pacientes" element={<AdminPacientes />} />
                <Route path="/admin/reportes" element={<AdminReportes />} />
                <Route path="/admin/comunicaciones" element={<AdminComunicaciones />} />
                <Route path="/admin/perfil" element={<AdminPerfil />} />
              </Route>

              {/* Rutas Doctor */}
              <Route element={<RutaProtegida rolRequerido={2}><LayoutPrincipal /></RutaProtegida>}>
                <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
                <Route path="/doctor/pacientes" element={<DoctorPacientes />} />
                <Route path="/doctor/calendario" element={<DoctorCalendario />} />
                <Route path="/doctor/mensajes" element={<DoctorMensajes />} />
                <Route path="/doctor/perfil" element={<DoctorPerfil />} />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  </ProveedorTema>
);

export default App;
