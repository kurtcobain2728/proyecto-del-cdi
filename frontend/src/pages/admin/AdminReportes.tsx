import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Users, CalendarDays, Stethoscope, ClipboardList, Loader2 } from "lucide-react";

const COLORES_PIE = ["hsl(38, 92%, 50%)", "hsl(160, 60%, 42%)", "hsl(0, 72%, 52%)", "hsl(199, 72%, 38%)", "hsl(270, 50%, 55%)"];

export default function AdminReportes() {
  const [kpis, setKpis] = useState({ pacientes: 0, citasMes: 0, medicos: 0, revisiones: 0 });
  const [citasPorEstado, setCitasPorEstado] = useState<any[]>([]);
  const [revisionesPorMes, setRevisionesPorMes] = useState<any[]>([]);
  const [topDiagnosticos, setTopDiagnosticos] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargar = async () => {
      const mesActual = new Date();
      const inicioMes = new Date(mesActual.getFullYear(), mesActual.getMonth(), 1).toISOString();

      const [pacRes, citasRes, medRes, revRes, citasMesRes, diagRes] = await Promise.all([
        supabase.from("pacientes").select("id", { count: "exact", head: true }),
        supabase.from("citas").select("estado"),
        supabase.from("usuarios").select("id", { count: "exact", head: true }).eq("rol_id", 2),
        supabase.from("revisiones_medicas").select("fecha_revision"),
        supabase.from("citas").select("id", { count: "exact", head: true }).gte("fecha_programada", inicioMes),
        supabase.from("revisiones_medicas").select("diagnostico"),
      ]);

      setKpis({
        pacientes: pacRes.count ?? 0,
        citasMes: citasMesRes.count ?? 0,
        medicos: medRes.count ?? 0,
        revisiones: revRes.data?.length ?? 0,
      });

      // Citas por estado
      const estados: Record<string, number> = {};
      (citasRes.data ?? []).forEach(c => {
        const e = c.estado ?? "Sin estado";
        estados[e] = (estados[e] || 0) + 1;
      });
      setCitasPorEstado(Object.entries(estados).map(([name, value]) => ({ name, value })));

      // Revisiones por mes (últimos 6)
      const meses: Record<string, number> = {};
      (revRes.data ?? []).forEach(r => {
        if (r.fecha_revision) {
          const mes = r.fecha_revision.substring(0, 7);
          meses[mes] = (meses[mes] || 0) + 1;
        }
      });
      setRevisionesPorMes(
        Object.entries(meses).sort(([a], [b]) => a.localeCompare(b)).slice(-6)
          .map(([name, consultas]) => ({ name, consultas }))
      );

      // Top diagnósticos
      const diags: Record<string, number> = {};
      (diagRes.data ?? []).forEach(r => {
        if (r.diagnostico) {
          const d = r.diagnostico.substring(0, 50);
          diags[d] = (diags[d] || 0) + 1;
        }
      });
      setTopDiagnosticos(
        Object.entries(diags).sort(([, a], [, b]) => b - a).slice(0, 5)
          .map(([diagnostico, cantidad]) => ({ diagnostico, cantidad }))
      );

      setCargando(false);
    };
    cargar();
  }, []);

  if (cargando) {
    return <div className="flex items-center justify-center p-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  }

  const kpiCards = [
    { label: "Pacientes", value: kpis.pacientes, icon: Users, color: "text-blue-600 bg-blue-100" },
    { label: "Citas del Mes", value: kpis.citasMes, icon: CalendarDays, color: "text-emerald-600 bg-emerald-100" },
    { label: "Médicos Activos", value: kpis.medicos, icon: Stethoscope, color: "text-purple-600 bg-purple-100" },
    { label: "Revisiones Totales", value: kpis.revisiones, icon: ClipboardList, color: "text-amber-600 bg-amber-100" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Reportes</h1>
        <p className="text-sm text-muted-foreground">Estadísticas y análisis de la clínica</p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((kpi, i) => (
          <Card key={i} className="shadow-md shadow-primary/5 animate-slide-up" style={{ animationDelay: `${i * 80}ms` }}>
            <CardContent className="flex items-center gap-4 p-6">
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${kpi.color}`}>
                <kpi.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold">{kpi.value}</p>
                <p className="text-xs text-muted-foreground">{kpi.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="shadow-md shadow-primary/5">
          <CardHeader><CardTitle className="text-base">Citas por Estado</CardTitle></CardHeader>
          <CardContent>
            {citasPorEstado.length === 0 ? (
              <p className="text-center py-8 text-muted-foreground text-sm">No hay datos</p>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={citasPorEstado} cx="50%" cy="50%" outerRadius={100} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                    {citasPorEstado.map((_, i) => (
                      <Cell key={i} fill={COLORES_PIE[i % COLORES_PIE.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-md shadow-primary/5">
          <CardHeader><CardTitle className="text-base">Consultas por Mes</CardTitle></CardHeader>
          <CardContent>
            {revisionesPorMes.length === 0 ? (
              <p className="text-center py-8 text-muted-foreground text-sm">No hay datos</p>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={revisionesPorMes}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 18%, 90%)" />
                  <XAxis dataKey="name" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="consultas" fill="hsl(199, 72%, 38%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top diagnósticos */}
      <Card className="shadow-md shadow-primary/5">
        <CardHeader><CardTitle className="text-base">Top 5 Diagnósticos Frecuentes</CardTitle></CardHeader>
        <CardContent>
          {topDiagnosticos.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground text-sm">No hay datos de diagnósticos aún</p>
          ) : (
            <div className="space-y-3">
              {topDiagnosticos.map((d, i) => (
                <div key={i} className="flex items-center gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium truncate">{d.diagnostico}</p>
                      <span className="text-sm font-bold text-primary shrink-0">{d.cantidad}</span>
                    </div>
                    <div className="mt-1 h-1.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${(d.cantidad / topDiagnosticos[0].cantidad) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
