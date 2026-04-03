import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { CalendarIcon, Plus, Loader2, Check, X, Wifi } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function AdminCitas() {
  const [citas, setCitas] = useState<any[]>([]);
  const [pacientes, setPacientes] = useState<any[]>([]);
  const [medicos, setMedicos] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [dialogoAbierto, setDialogoAbierto] = useState(false);
  const [realtimeActivo, setRealtimeActivo] = useState(false);

  const [pacienteId, setPacienteId] = useState("");
  const [medicoId, setMedicoId] = useState("");
  const [fecha, setFecha] = useState<Date>();
  const [motivo, setMotivo] = useState("");
  const [guardando, setGuardando] = useState(false);

  const cargar = async () => {
    setCargando(true);
    const [citasRes, pacRes, medRes] = await Promise.all([
      supabase.from("citas").select("*, pacientes(nombre, apellido), usuarios!citas_medico_id_fkey(nombre_completo)").order("fecha_programada", { ascending: false }),
      supabase.from("pacientes").select("id, nombre, apellido").order("nombre"),
      supabase.from("usuarios").select("id, nombre_completo").eq("rol_id", 2),
    ]);
    setCitas(citasRes.data ?? []);
    setPacientes(pacRes.data ?? []);
    setMedicos(medRes.data ?? []);
    setCargando(false);
  };

  useEffect(() => {
    cargar();

    // Suscripción realtime para sincronización de citas
    const canal = supabase
      .channel("admin-citas-sync")
      .on("postgres_changes", { event: "*", schema: "public", table: "citas" }, async () => {
        // Recargar datos cuando cualquier cambio ocurra
        const { data } = await supabase
          .from("citas")
          .select("*, pacientes(nombre, apellido), usuarios!citas_medico_id_fkey(nombre_completo)")
          .order("fecha_programada", { ascending: false });
        setCitas(data ?? []);
      })
      .subscribe((status) => {
        setRealtimeActivo(status === "SUBSCRIBED");
      });

    return () => { supabase.removeChannel(canal); };
  }, []);

  const crearCita = async () => {
    if (!pacienteId || !medicoId || !fecha) {
      toast.error("Complete todos los campos obligatorios");
      return;
    }
    setGuardando(true);
    const { error } = await supabase.from("citas").insert({
      paciente_id: pacienteId,
      medico_id: medicoId,
      fecha_programada: fecha.toISOString(),
      motivo_consulta: motivo || null,
      estado: "Pendiente",
    });
    if (error) toast.error("Error: " + error.message);
    else toast.success("Cita creada exitosamente");
    setGuardando(false);
    setDialogoAbierto(false);
    setPacienteId(""); setMedicoId(""); setFecha(undefined); setMotivo("");
  };

  const cambiarEstado = async (id: number, estado: string) => {
    const { error } = await supabase.from("citas").update({ estado }).eq("id", id);
    if (error) toast.error("Error: " + error.message);
    else toast.success(`Cita ${estado.toLowerCase()}`);
  };

  const colorEstado = (estado: string) => {
    switch (estado) {
      case "Pendiente": return "bg-amber-100 text-amber-700";
      case "Confirmada": return "bg-emerald-100 text-emerald-700";
      case "Cancelada": return "bg-red-100 text-red-700";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-2xl font-bold">Citas</h1>
            <p className="text-sm text-muted-foreground">Gestión de citas médicas</p>
          </div>
          {realtimeActivo && (
            <Badge variant="outline" className="gap-1 text-emerald-600 border-emerald-200">
              <Wifi className="h-3 w-3" />
              Sincronizado
            </Badge>
          )}
        </div>
        <Button onClick={() => setDialogoAbierto(true)}>
          <Plus className="h-4 w-4 mr-2" /> Nueva Cita
        </Button>
      </div>

      <Card className="shadow-md shadow-primary/5">
        <CardContent className="p-0">
          {cargando ? (
            <div className="flex items-center justify-center p-12">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Paciente</TableHead>
                    <TableHead>Médico</TableHead>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Motivo</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {citas.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell>{c.pacientes ? `${c.pacientes.nombre} ${c.pacientes.apellido}` : "—"}</TableCell>
                      <TableCell>{c.usuarios?.nombre_completo ?? "—"}</TableCell>
                      <TableCell>{format(new Date(c.fecha_programada), "dd/MM/yyyy HH:mm")}</TableCell>
                      <TableCell className="max-w-[200px] truncate">{c.motivo_consulta ?? "—"}</TableCell>
                      <TableCell>
                        <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${colorEstado(c.estado)}`}>
                          {c.estado}
                        </span>
                      </TableCell>
                      <TableCell>
                        {c.estado === "Pendiente" && (
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon" onClick={() => cambiarEstado(c.id, "Confirmada")} title="Confirmar">
                              <Check className="h-4 w-4 text-emerald-600" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => cambiarEstado(c.id, "Cancelada")} title="Cancelar">
                              <X className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  {citas.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No hay citas registradas</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogoAbierto} onOpenChange={setDialogoAbierto}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nueva Cita</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Paciente</Label>
              <Select value={pacienteId} onValueChange={setPacienteId}>
                <SelectTrigger><SelectValue placeholder="Seleccione paciente" /></SelectTrigger>
                <SelectContent>
                  {pacientes.map(p => (
                    <SelectItem key={p.id} value={p.id}>{p.nombre} {p.apellido}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Médico</Label>
              <Select value={medicoId} onValueChange={setMedicoId}>
                <SelectTrigger><SelectValue placeholder="Seleccione médico" /></SelectTrigger>
                <SelectContent>
                  {medicos.map(m => (
                    <SelectItem key={m.id} value={m.id}>{m.nombre_completo}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Fecha y hora</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !fecha && "text-muted-foreground")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {fecha ? format(fecha, "PPP", { locale: es }) : "Seleccione fecha"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={fecha} onSelect={setFecha} initialFocus className="p-3 pointer-events-auto" />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>Motivo de consulta</Label>
              <Textarea value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Describa el motivo..." />
            </div>
            <Button onClick={crearCita} className="w-full" disabled={guardando}>
              {guardando ? <Loader2 className="h-4 w-4 animate-spin" /> : "Agendar Cita"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
