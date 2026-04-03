import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  BarChart3,
  MessageSquare,
  UserCircle,
  Stethoscope,
  ClipboardList,
  Mail,
  Calendar,
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  useSidebar,
} from "@/components/ui/sidebar";

const enlacesAdmin = [
  { titulo: "Dashboard", url: "/admin/dashboard", icono: LayoutDashboard },
  { titulo: "Usuarios", url: "/admin/usuarios", icono: Users },
  { titulo: "Citas", url: "/admin/citas", icono: CalendarDays },
  { titulo: "Pacientes", url: "/admin/pacientes", icono: ClipboardList },
  { titulo: "Reportes", url: "/admin/reportes", icono: BarChart3 },
  { titulo: "Comunicaciones", url: "/admin/comunicaciones", icono: MessageSquare },
  { titulo: "Mi Perfil", url: "/admin/perfil", icono: UserCircle },
];

const enlacesDoctor = [
  { titulo: "Dashboard", url: "/doctor/dashboard", icono: LayoutDashboard },
  { titulo: "Pacientes", url: "/doctor/pacientes", icono: ClipboardList },
  { titulo: "Calendario", url: "/doctor/calendario", icono: Calendar },
  { titulo: "Mensajes", url: "/doctor/mensajes", icono: Mail },
  { titulo: "Mi Perfil", url: "/doctor/perfil", icono: UserCircle },
];

export function BarraSidebar() {
  const { esAdmin, user } = useAuth();
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const enlaces = esAdmin ? enlacesAdmin : enlacesDoctor;

  const [noLeidos, setNoLeidos] = useState(0);

  useEffect(() => {
    if (!user) return;

    // Count unread messages
    const contarNoLeidos = async () => {
      const { count } = await supabase
        .from("mensajes")
        .select("id", { count: "exact", head: true })
        .eq("receptor_id", user.id)
        .eq("leido", false);
      setNoLeidos(count ?? 0);
    };
    contarNoLeidos();

    // Realtime subscription for new messages
    const canal = supabase
      .channel("sidebar-notif")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "mensajes", filter: `receptor_id=eq.${user.id}` },
        () => { contarNoLeidos(); }
      )
      .subscribe();

    return () => { supabase.removeChannel(canal); };
  }, [user]);

  // Determine which link should show badge
  const enlaceMensajes = esAdmin ? "/admin/comunicaciones" : "/doctor/mensajes";

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg clinical-gradient">
            <Stethoscope className="h-5 w-5 text-primary-foreground" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-sm font-semibold text-sidebar-foreground truncate">
                CDI Guilberto Rodriguez
              </p>
              <p className="text-xs text-sidebar-foreground/60 truncate">
                {esAdmin ? "Administrador" : "Médico"}
              </p>
            </div>
          )}
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/50">
            Menú
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {enlaces.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end
                      className="hover:bg-sidebar-accent/50 relative"
                      activeClassName="bg-sidebar-accent text-sidebar-primary font-medium"
                    >
                      <item.icono className="mr-2 h-4 w-4" />
                      {!collapsed && <span>{item.titulo}</span>}
                      {/* Badge de notificaciones */}
                      {item.url === enlaceMensajes && noLeidos > 0 && (
                        <span className="absolute right-2 top-1/2 -translate-y-1/2 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">
                          {noLeidos > 9 ? "9+" : noLeidos}
                        </span>
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
