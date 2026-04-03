import { useEffect, useState, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, X, Loader2, ChevronLeft, ChevronRight, Clock, CalendarDays } from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, addMonths, subMonths, getDay } from "date-fns";
import { es } from "date-fns/locale";
import { toast } from "sonner";

export default function DoctorCalendario() {
  const { user } = useAuth();
  const [citas, setCitas] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [mesActual, setMesActual] = useState(new Date());
  const [diaSeleccionado, setDiaSeleccionado] = useState<Date | null>(new Date());

  const cargar = async () => {
    if (!user) return;
    setCargando(true);
    const { data } = await supabase
      .from("citas")
      .select("*, pacientes(nombre, apellido)")
      .eq("medico_id", user.id)
      .order("fecha_programada");
    setCitas(data ?? []);
    setCargando(false);
  };

  useEffect(() => { cargar(); }, [user]);

  const cambiarEstado = async (id: number, estado: string) => {
    const { error } = await supabase.from("citas").update({ estado }).eq("id", id);
    if (error) toast.error("Error: " + error.message);
    else toast.success(`Cita ${estado.toLowerCase()}`);
    cargar();
  };

  const colorEstado = (estado: string) => {
    switch (estado) {
      case "Pendiente": return "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/20 dark:text-amber-400 dark:border-amber-500/30";
      case "Confirmada": return "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-500/30";
      case "Cancelada": return "bg-red-100 text-red-700 border-red-200 dark:bg-red-500/20 dark:text-red-400 dark:border-red-500/30";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const dotColor = (estado: string) => {
    switch (estado) {
      case "Pendiente": return "bg-amber-400";
      case "Confirmada": return "bg-emerald-400";
      case "Cancelada": return "bg-red-400";
      default: return "bg-gray-400";
    }
  };

  const diasMes = useMemo(() => {
    const inicio = startOfMonth(mesActual);
    const fin = endOfMonth(mesActual);
    return eachDayOfInterval({ start: inicio, end: fin });
  }, [mesActual]);

  const primerDiaSemana = getDay(startOfMonth(mesActual));

  const citasDelDia = useMemo(() => {
    if (!diaSeleccionado) return [];
    return citas.filter(c => isSameDay(new Date(c.fecha_programada), diaSeleccionado));
  }, [diaSeleccionado, citas]);

  const citasPorDia = useMemo(() => {
    const mapa: Record<string, any[]> = {};
    citas.forEach(c => {
      const key = format(new Date(c.fecha_programada), "yyyy-MM-dd");
      if (!mapa[key]) mapa[key] = [];
      mapa[key].push(c);
    });
    return mapa;
  }, [citas]);

  // Próximas citas (para cuando no hay selección o el día está vacío)
  const proximasCitas = useMemo(() => {
    const ahora = new Date();
    return citas
      .filter(c => new Date(c.fecha_programada) >= ahora && c.estado !== "Cancelada")
      .slice(0, 5);
  }, [citas]);

  const diasSemana = ["Do", "Lu", "Ma", "Mi", "Ju", "Vi", "Sá"];

  if (cargando) {
    return <div className="flex items-center justify-center p-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Mi Calendario</h1>
        <p className="text-sm text-muted-foreground">Gestione sus citas médicas</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Panel principal: Citas del día */}
        <div className="space-y-4 order-2 lg:order-1">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 dark:bg-primary/20">
              <CalendarDays className="h-4 w-4 text-primary" />
            </div>
            <h2 className="font-semibold">
              {diaSeleccionado
                ? format(diaSeleccionado, "EEEE, dd 'de' MMMM", { locale: es })
                : "Próximas Citas"
              }
            </h2>
            {citasDelDia.length > 0 && (
              <Badge variant="secondary" className="ml-auto">
                {citasDelDia.length} cita{citasDelDia.length !== 1 ? "s" : ""}
              </Badge>
            )}
          </div>

          {citasDelDia.length === 0 && diaSeleccionado ? (
            <Card className="border-dashed border-border/50">
              <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <CalendarDays className="h-10 w-10 mb-3 opacity-30" />
                <p className="text-sm">No hay citas para este día</p>
                {proximasCitas.length > 0 && (
                  <div className="mt-6 w-full space-y-3">
                    <p className="text-xs font-medium text-center text-muted-foreground">Próximas citas</p>
                    {proximasCitas.map((c, i) => (
                      <div
                        key={c.id}
                        className="flex items-center gap-3 rounded-lg border border-border/50 p-3 animate-slide-up cursor-pointer hover:bg-muted/50 transition-colors"
                        style={{ animationDelay: `${i * 60}ms` }}
                        onClick={() => setDiaSeleccionado(new Date(c.fecha_programada))}
                      >
                        <div className={`h-2 w-2 rounded-full shrink-0 ${dotColor(c.estado)}`} />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-foreground truncate">
                            {c.pacientes ? `${c.pacientes.nombre} ${c.pacientes.apellido}` : "Paciente"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(c.fecha_programada), "EEE dd MMM · HH:mm", { locale: es })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {citasDelDia.map((c, i) => (
                <Card
                  key={c.id}
                  className={`animate-slide-up border hover:shadow-md transition-shadow ${colorEstado(c.estado)}`}
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <p className="font-medium text-sm">
                        {c.pacientes ? `${c.pacientes.nombre} ${c.pacientes.apellido}` : "Paciente"}
                      </p>
                      <div className="flex items-center gap-1 text-xs shrink-0">
                        <Clock className="h-3 w-3" />
                        {format(new Date(c.fecha_programada), "HH:mm")}
                      </div>
                    </div>
                    <p className="text-xs mb-3 opacity-80">{c.motivo_consulta ?? "Sin motivo"}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium">{c.estado}</span>
                      {c.estado === "Pendiente" && (
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-emerald-700 hover:bg-emerald-200/50 dark:text-emerald-400 dark:hover:bg-emerald-500/20"
                            onClick={() => cambiarEstado(c.id, "Confirmada")}
                          >
                            <Check className="h-3.5 w-3.5 mr-1" /> Aceptar
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-red-700 hover:bg-red-200/50 dark:text-red-400 dark:hover:bg-red-500/20"
                            onClick={() => cambiarEstado(c.id, "Cancelada")}
                          >
                            <X className="h-3.5 w-3.5 mr-1" /> Rechazar
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Panel lateral: Calendario compacto */}
        <Card className="shadow-md border-border/50 order-1 lg:order-2 h-fit lg:sticky lg:top-20">
          <CardHeader className="flex flex-row items-center justify-between pb-2 px-4 pt-4">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setMesActual(subMonths(mesActual, 1))}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <CardTitle className="text-sm capitalize">
              {format(mesActual, "MMMM yyyy", { locale: es })}
            </CardTitle>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setMesActual(addMonths(mesActual, 1))}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="px-3 pb-3">
            {/* Encabezado días */}
            <div className="grid grid-cols-7 mb-1">
              {diasSemana.map(d => (
                <div key={d} className="text-center text-[10px] font-medium text-muted-foreground py-1">
                  {d}
                </div>
              ))}
            </div>

            {/* Grilla del mes */}
            <div className="grid grid-cols-7 gap-0.5">
              {Array.from({ length: primerDiaSemana }).map((_, i) => (
                <div key={`empty-${i}`} className="aspect-square" />
              ))}

              {diasMes.map(dia => {
                const key = format(dia, "yyyy-MM-dd");
                const citasDia = citasPorDia[key] || [];
                const esHoy = isSameDay(dia, new Date());
                const esSeleccionado = diaSeleccionado && isSameDay(dia, diaSeleccionado);
                const esMesActual = isSameMonth(dia, mesActual);

                return (
                  <button
                    key={key}
                    onClick={() => setDiaSeleccionado(dia)}
                    className={`
                      aspect-square flex flex-col items-center justify-center relative rounded-md transition-all text-xs
                      ${!esMesActual ? "text-muted-foreground/40" : ""}
                      ${esSeleccionado ? "bg-primary text-primary-foreground shadow-sm" : "hover:bg-muted"}
                      ${esHoy && !esSeleccionado ? "ring-1 ring-primary/40 font-bold" : ""}
                    `}
                  >
                    <span className="text-[11px]">{format(dia, "d")}</span>
                    {citasDia.length > 0 && (
                      <div className="flex gap-0.5 mt-0.5 absolute bottom-0.5">
                        {citasDia.slice(0, 3).map((c: any, i: number) => (
                          <span
                            key={i}
                            className={`h-1 w-1 rounded-full ${esSeleccionado ? "bg-white/80" : dotColor(c.estado)}`}
                          />
                        ))}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Hoy button */}
            <Button
              variant="ghost"
              size="sm"
              className="w-full mt-2 text-xs h-7"
              onClick={() => {
                setMesActual(new Date());
                setDiaSeleccionado(new Date());
              }}
            >
              Ir a Hoy
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
