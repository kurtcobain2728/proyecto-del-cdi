import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

interface UsuarioInfo {
  id: string;
  nombre_completo: string;
  correo: string;
  cedula: string;
  telefono: string | null;
  especialidad: string | null;
  activo: boolean | null;
  rol_id: number | null;
  rol_nombre: string | null;
}

interface AuthContextType {
  session: Session | null;
  user: User | null;
  usuario: UsuarioInfo | null;
  cargando: boolean;
  esAdmin: boolean;
  esMedico: boolean;
  cerrarSesion: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [usuario, setUsuario] = useState<UsuarioInfo | null>(null);
  const [cargando, setCargando] = useState(true);

  const cargarUsuario = async (userId: string) => {
    const { data } = await supabase
      .from("usuarios")
      .select("*, roles(nombre)")
      .eq("id", userId)
      .single();

    if (data) {
      setUsuario({
        id: data.id,
        nombre_completo: data.nombre_completo,
        correo: data.correo,
        cedula: data.cedula,
        telefono: data.telefono,
        especialidad: data.especialidad,
        activo: data.activo,
        rol_id: data.rol_id,
        rol_nombre: (data.roles as any)?.nombre ?? null,
      });
    }
  };

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setSession(session);
        if (session?.user) {
          // Defer to avoid deadlock with Supabase auth
          setTimeout(() => cargarUsuario(session.user.id), 0);
        } else {
          setUsuario(null);
        }
        setCargando(false);
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) {
        cargarUsuario(session.user.id);
      }
      setCargando(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const cerrarSesion = async () => {
    await supabase.auth.signOut();
    setUsuario(null);
    setSession(null);
  };

  const esAdmin = usuario?.rol_id === 1;
  const esMedico = usuario?.rol_id === 2;

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        usuario,
        cargando,
        esAdmin,
        esMedico,
        cerrarSesion,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return context;
}
