import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, Clock, User, Loader2, Activity, Stethoscope, ClipboardList } from "lucide-react";
import { format, startOfWeek, endOfWeek } from "date-fns";
import { es } from "date-fns/locale";

export default function DoctorDashboard() {
  const { user, usuario } = useAuth();
  const [citasHoy, setCitasHoy] = useState<any[]>([]);
  const [pacientesAtendidosHoy, setPacientesAtendidosHoy] = useState(0);
  const [citasPendientesSemana, setCitasPendientesSemana] = useState(0);
  const [ultimasAtenciones, setUltimasAtenciones] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    if (!user) return;

    const cargarDatos = async () => {
      const hoy = new Date();
      const inicioHoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()).toISOString();
      const finHoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 1).toISOString();
      const inicioSemana = startOfWeek(hoy, { weekStartsOn: 1 }).toISOString();
      const finSemana = endOfWeek(hoy, { weekStartsOn: 1 }).toISOString();

      const [citasHoyRes, atendidosRes, pendSemRes, ultAtenRes] = await Promise.all([
        supabase
          .from("citas")
          .select("*, pacientes(nombre, apellido)")
          .eq("medico_id", user.id)
          .gte("fecha_programada", inicioHoy)
          .lt("fecha_programada", finHoy)
          .order("fecha_programada"),
        supabase
          .from("revisiones_medicas")
          .select("id", { count: "exact", head: true })
          .eq("medico_id", user.id)
          .gte("fecha_revision", inicioHoy)
          .lt("fecha_revision", finHoy),
        supabase
          .from("citas")
          .select("id", { count: "exact", head: true })
          .eq("medico_id", user.id)
          .eq("estado", "Pendiente")
          .gte("fecha_programada", inicioSemana)
          .lte("fecha_programada", finSemana),
        supabase
          .from("revisiones_medicas")
          .select("*, pacientes(nombre, apellido)")
          .eq("medico_id", user.id)
          .order("fecha_revision", { ascending: false })
          .limit(5),
      ]);

      setCitasHoy(citasHoyRes.data ?? []);
      setPacientesAtendidosHoy(atendidosRes.count ?? 0);
      setCitasPendientesSemana(pendSemRes.count ?? 0);
      setUltimasAtenciones(ultAtenRes.data ?? []);
      setCargando(false);
    };

    cargarDatos();
  }, [user]);

  if (cargando) {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  const tarjetasMetricas = [
    {
      titulo: "Citas Hoy",
      valor: citasHoy.length,
      icono: CalendarDays,
      color: "text-primary",
      bgColor: "bg-primary/10 dark:bg-primary/20",
      gradiente: "from-blue-500/10 to-cyan-500/10 dark:from-blue-500/20 dark:to-cyan-500/20",
    },
    {
      titulo: "Pacientes Atendidos Hoy",
      valor: pacientesAtendidosHoy,
      icono: Stethoscope,
      color: "text-emerald-600 dark:text-emerald-400",
      bgColor: "bg-emerald-100 dark:bg-emerald-500/20",
      gradiente: "from-emerald-500/10 to-teal-500/10 dark:from-emerald-500/20 dark:to-teal-500/20",
    },
    {
      titulo: "Citas Pendientes (Semana)",
      valor: citasPendientesSemana,
      icono: Clock,
      color: "text-amber-600 dark:text-amber-400",
      bgColor: "bg-amber-100 dark:bg-amber-500/20",
      gradiente: "from-amber-500/10 to-orange-500/10 dark:from-amber-500/20 dark:to-orange-500/20",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          Bienvenido, Dr. {usuario?.nombre_completo?.split(" ")[0]}
        </h1>
        <p className="text-sm text-muted-foreground">
          {format(new Date(), "EEEE, dd 'de' MMMM 'de' yyyy", { locale: es })}
        </p>
      </div>

      {/* Tarjetas métricas */}
      <div className="grid gap-4 sm:grid-cols-3">
        {tarjetasMetricas.map((t, i) => (
          <Card
            key={i}
            className={`animate-slide-up hover-lift hover-glow border-0 shadow-md bg-gradient-to-br ${t.gradiente}`}
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">{t.titulo}</p>
                  <p className="text-3xl font-bold tabular-nums mt-1">{t.valor}</p>
                </div>
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${t.bgColor}`}>
                  <t.icono className={`h-6 w-6 ${t.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Cola de pacientes hoy */}
        <Card className="shadow-md border-border/50">
          <CardHeader className="flex flex-row items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 dark:bg-primary/20">
              <CalendarDays className="h-4 w-4 text-primary" />
            </div>
            <CardTitle className="text-base">Cola de Pacientes Hoy</CardTitle>
            <Badge variant="secondary" className="ml-auto">{citasHoy.length} citas</Badge>
          </CardHeader>
          <CardContent>
            {citasHoy.length === 0 ? (
              <p className="text-center py-8 text-muted-foreground">No tiene citas programadas para hoy</p>
            ) : (
              <div className="space-y-3">
                {citasHoy.map((c, i) => (
                  <div
                    key={c.id}
                    className="flex items-center gap-4 rounded-lg border border-border/50 p-4 animate-slide-up hover:bg-muted/50 transition-colors"
                    style={{ animationDelay: `${i * 60}ms` }}
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 dark:bg-primary/20">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium truncate">
                        {c.pacientes ? `${c.pacientes.nombre} ${c.pacientes.apellido}` : "Paciente"}
                      </p>
                      <p className="text-sm text-muted-foreground truncate">{c.motivo_consulta ?? "Sin motivo especificado"}</p>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground shrink-0">
                      <Clock className="h-3.5 w-3.5" />
                      {format(new Date(c.fecha_programada), "HH:mm")}
                    </div>
                    <span className={`shrink-0 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                      c.estado === "Confirmada" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400" :
                      c.estado === "Pendiente" ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400" :
                      "bg-muted text-muted-foreground"
                    }`}>
                      {c.estado}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Últimas 5 atenciones */}
        <Card className="shadow-md border-border/50">
          <CardHeader className="flex flex-row items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-500/20">
              <ClipboardList className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <CardTitle className="text-base">Últimas Atenciones</CardTitle>
          </CardHeader>
          <CardContent>
            {ultimasAtenciones.length === 0 ? (
              <p className="text-center py-8 text-muted-foreground">No hay atenciones registradas</p>
            ) : (
              <div className="space-y-3">
                {ultimasAtenciones.map((a, i) => (
                  <div
                    key={a.id}
                    className="flex items-start gap-3 rounded-lg border border-border/50 p-3 animate-slide-up hover:bg-muted/50 transition-colors"
                    style={{ animationDelay: `${i * 60}ms` }}
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-500/20 mt-0.5">
                      <Activity className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm truncate">
                        {a.pacientes ? `${a.pacientes.nombre} ${a.pacientes.apellido}` : "Paciente"}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {a.diagnostico}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {a.fecha_revision ? format(new Date(a.fecha_revision), "dd/MM/yyyy HH:mm") : "—"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
