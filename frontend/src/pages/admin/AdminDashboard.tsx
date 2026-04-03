import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, CalendarDays, ClipboardList, Activity, UserPlus, CheckCircle, XCircle, Loader2, Stethoscope, TrendingUp } from "lucide-react";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { es } from "date-fns/locale";

export default function AdminDashboard() {
  const [totalPacientes, setTotalPacientes] = useState(0);
  const [citasPendientes, setCitasPendientes] = useState(0);
  const [totalMedicos, setTotalMedicos] = useState(0);
  const [totalRevisiones, setTotalRevisiones] = useState(0);
  const [citasAprobadas, setCitasAprobadas] = useState(0);
  const [citasRechazadas, setCitasRechazadas] = useState(0);
  const [nuevosPacientesMes, setNuevosPacientesMes] = useState(0);
  const [actividadReciente, setActividadReciente] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargar = async () => {
      const inicioMes = startOfMonth(new Date()).toISOString();
      const finMes = endOfMonth(new Date()).toISOString();

      const [pac, cit, med, rev, aprobadas, rechazadas, nuevos, actividad] = await Promise.all([
        supabase.from("pacientes").select("id", { count: "exact", head: true }),
        supabase.from("citas").select("id", { count: "exact", head: true }).eq("estado", "Pendiente"),
        supabase.from("usuarios").select("id", { count: "exact", head: true }).eq("rol_id", 2),
        supabase.from("revisiones_medicas").select("id", { count: "exact", head: true }),
        supabase.from("citas").select("id", { count: "exact", head: true }).eq("estado", "Confirmada"),
        supabase.from("citas").select("id", { count: "exact", head: true }).eq("estado", "Cancelada"),
        supabase.from("pacientes").select("id", { count: "exact", head: true })
          .gte("creado_en", inicioMes).lte("creado_en", finMes),
        supabase.from("revisiones_medicas")
          .select("*, pacientes(nombre, apellido), usuarios!revisiones_medicas_medico_id_fkey(nombre_completo)")
          .order("fecha_revision", { ascending: false })
          .limit(8),
      ]);

      setTotalPacientes(pac.count ?? 0);
      setCitasPendientes(cit.count ?? 0);
      setTotalMedicos(med.count ?? 0);
      setTotalRevisiones(rev.count ?? 0);
      setCitasAprobadas(aprobadas.count ?? 0);
      setCitasRechazadas(rechazadas.count ?? 0);
      setNuevosPacientesMes(nuevos.count ?? 0);
      setActividadReciente(actividad.data ?? []);
      setCargando(false);
    };
    cargar();

    const canal = supabase
      .channel("admin-actividad-reciente")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "revisiones_medicas" }, async () => {
        const { data } = await supabase.from("revisiones_medicas")
          .select("*, pacientes(nombre, apellido), usuarios!revisiones_medicas_medico_id_fkey(nombre_completo)")
          .order("fecha_revision", { ascending: false })
          .limit(8);
        setActividadReciente(data ?? []);
      })
      .subscribe();

    return () => { supabase.removeChannel(canal); };
  }, []);

  if (cargando) {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  const tarjetasPrincipales = [
    { titulo: "Pacientes", valor: totalPacientes, icono: Users, color: "text-primary", bgColor: "bg-primary/10 dark:bg-primary/20", gradiente: "from-blue-500/10 to-cyan-500/10 dark:from-blue-500/20 dark:to-cyan-500/20" },
    { titulo: "Citas Pendientes", valor: citasPendientes, icono: CalendarDays, color: "text-amber-600 dark:text-amber-400", bgColor: "bg-amber-100 dark:bg-amber-500/20", gradiente: "from-amber-500/10 to-orange-500/10 dark:from-amber-500/20 dark:to-orange-500/20" },
    { titulo: "Médicos Activos", valor: totalMedicos, icono: Stethoscope, color: "text-indigo-600 dark:text-indigo-400", bgColor: "bg-indigo-100 dark:bg-indigo-500/20", gradiente: "from-indigo-500/10 to-purple-500/10 dark:from-indigo-500/20 dark:to-purple-500/20" },
    { titulo: "Revisiones Totales", valor: totalRevisiones, icono: ClipboardList, color: "text-emerald-600 dark:text-emerald-400", bgColor: "bg-emerald-100 dark:bg-emerald-500/20", gradiente: "from-emerald-500/10 to-teal-500/10 dark:from-emerald-500/20 dark:to-teal-500/20" },
  ];

  const tarjetasSecundarias = [
    { titulo: "Citas Aprobadas", valor: citasAprobadas, icono: CheckCircle, color: "text-green-600 dark:text-green-400", bgColor: "bg-green-100 dark:bg-green-500/20" },
    { titulo: "Citas Rechazadas", valor: citasRechazadas, icono: XCircle, color: "text-red-600 dark:text-red-400", bgColor: "bg-red-100 dark:bg-red-500/20" },
    { titulo: "Nuevos Pacientes (Mes)", valor: nuevosPacientesMes, icono: UserPlus, color: "text-cyan-600 dark:text-cyan-400", bgColor: "bg-cyan-100 dark:bg-cyan-500/20" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Resumen general de la clínica — {format(new Date(), "MMMM yyyy", { locale: es })}
          </p>
        </div>
        <Badge variant="outline" className="gap-1.5 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30">
          <TrendingUp className="h-3 w-3" />
          En línea
        </Badge>
      </div>

      {/* Tarjetas métricas principales */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tarjetasPrincipales.map((t, i) => (
          <Card
            key={i}
            className={`animate-slide-up hover-lift hover-glow border-0 shadow-md bg-gradient-to-br ${t.gradiente}`}
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{t.titulo}</p>
                  <p className="text-3xl font-bold tabular-nums mt-1">{t.valor}</p>
                </div>
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${t.bgColor} transition-transform duration-200 group-hover:scale-110`}>
                  <t.icono className={`h-6 w-6 ${t.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tarjetas secundarias */}
      <div className="grid gap-4 sm:grid-cols-3">
        {tarjetasSecundarias.map((t, i) => (
          <Card
            key={i}
            className="animate-slide-up hover-lift shadow-sm border-border/50"
            style={{ animationDelay: `${(i + 4) * 80}ms` }}
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{t.titulo}</p>
                  <p className="text-2xl font-bold tabular-nums mt-1">{t.valor}</p>
                </div>
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${t.bgColor}`}>
                  <t.icono className={`h-5 w-5 ${t.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Actividad Reciente */}
      <Card className="shadow-md border-border/50">
        <CardHeader className="flex flex-row items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 dark:bg-primary/20">
            <Activity className="h-4 w-4 text-primary" />
          </div>
          <CardTitle className="text-base">Actividad Reciente</CardTitle>
          <Badge variant="secondary" className="ml-auto gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Tiempo real
          </Badge>
        </CardHeader>
        <CardContent>
          {actividadReciente.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">No hay actividad reciente</p>
          ) : (
            <div className="space-y-3">
              {actividadReciente.map((a, i) => (
                <div
                  key={a.id}
                  className="flex items-start gap-3 rounded-lg border border-border/50 p-3 animate-slide-up hover:bg-muted/50 transition-colors"
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 dark:bg-primary/20 mt-0.5">
                    <ClipboardList className="h-4 w-4 text-primary" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">
                      <span className="font-medium">{a.usuarios?.nombre_completo ?? "Médico"}</span>
                      {" atendió a "}
                      <span className="font-medium">
                        {a.pacientes ? `${a.pacientes.nombre} ${a.pacientes.apellido}` : "Paciente"}
                      </span>
                    </p>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      Dx: {a.diagnostico}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0">
                    {a.fecha_revision ? format(new Date(a.fecha_revision), "dd/MM HH:mm") : "—"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
