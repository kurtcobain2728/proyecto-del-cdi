import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Search, Plus, Loader2, User, ArrowLeft, ClipboardList, Activity } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import ModalNuevoPaciente from "@/components/ModalNuevoPaciente";

export default function AdminPacientes() {
  const [pacientes, setPacientes] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState("");
  const [modalAbierto, setModalAbierto] = useState(false);

  // Perfil del paciente
  const [pacienteSeleccionado, setPacienteSeleccionado] = useState<any | null>(null);
  const [historialClinico, setHistorialClinico] = useState<any[]>([]);
  const [cargandoHistorial, setCargandoHistorial] = useState(false);

  const cargar = async () => {
    setCargando(true);
    const { data } = await supabase
      .from("pacientes")
      .select("*")
      .order("nombre");
    setPacientes(data ?? []);
    setCargando(false);
  };

  useEffect(() => { cargar(); }, []);

  const abrirPerfil = async (paciente: any) => {
    setPacienteSeleccionado(paciente);
    setCargandoHistorial(true);
    const { data } = await supabase
      .from("revisiones_medicas")
      .select("*, usuarios!revisiones_medicas_medico_id_fkey(nombre_completo)")
      .eq("paciente_id", paciente.id)
      .order("fecha_revision", { ascending: false });
    setHistorialClinico(data ?? []);
    setCargandoHistorial(false);
  };

  const filtrados = pacientes.filter(p =>
    `${p.nombre} ${p.apellido}`.toLowerCase().includes(busqueda.toLowerCase()) ||
    p.cedula.includes(busqueda)
  );

  // Vista de perfil del paciente
  if (pacienteSeleccionado) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => setPacienteSeleccionado(null)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">
              {pacienteSeleccionado.nombre} {pacienteSeleccionado.apellido}
            </h1>
            <p className="text-sm text-muted-foreground">Perfil del paciente</p>
          </div>
        </div>

        {/* Datos demográficos */}
        <Card className="shadow-md shadow-primary/5">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <User className="h-5 w-5 text-primary" /> Datos Generales
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { label: "Cédula", value: pacienteSeleccionado.cedula },
                { label: "Fecha de Nacimiento", value: pacienteSeleccionado.fecha_nacimiento ?? "—" },
                { label: "Género", value: pacienteSeleccionado.genero ?? "—" },
                { label: "Teléfono", value: pacienteSeleccionado.telefono ?? "—" },
                { label: "Email", value: pacienteSeleccionado.email ?? "—" },
                { label: "Dirección", value: pacienteSeleccionado.direccion ?? "—" },
                { label: "Tipo de Sangre", value: pacienteSeleccionado.tipo_sangre ?? "—" },
                { label: "Peso (kg)", value: pacienteSeleccionado.peso_kg ?? "—" },
                { label: "Talla (cm)", value: pacienteSeleccionado.talla_cm ?? "—" },
                { label: "Contacto de Emergencia", value: pacienteSeleccionado.contacto_emergencia_nombre ?? "—" },
                { label: "Tel. Emergencia", value: pacienteSeleccionado.contacto_emergencia_telefono ?? "—" },
              ].map((item, i) => (
                <div key={i} className="space-y-1">
                  <p className="text-xs text-muted-foreground font-medium">{item.label}</p>
                  <p className="text-sm font-medium">{item.value}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Historial clínico */}
        <Card className="shadow-md shadow-primary/5">
          <CardHeader className="flex flex-row items-center gap-2">
            <ClipboardList className="h-5 w-5 text-emerald-600" />
            <CardTitle className="text-base">Historial Clínico</CardTitle>
            <Badge variant="secondary" className="ml-auto">
              {historialClinico.length} registro{historialClinico.length !== 1 ? "s" : ""}
            </Badge>
          </CardHeader>
          <CardContent>
            {cargandoHistorial ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : historialClinico.length === 0 ? (
              <p className="text-center py-8 text-muted-foreground">No hay registros clínicos para este paciente</p>
            ) : (
              <div className="space-y-4">
                {historialClinico.map((r, i) => (
                  <div
                    key={r.id}
                    className="rounded-lg border p-4 space-y-2 animate-slide-up"
                    style={{ animationDelay: `${i * 50}ms` }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Activity className="h-4 w-4 text-primary" />
                        <span className="text-sm font-medium">
                          {r.fecha_revision ? format(new Date(r.fecha_revision), "dd/MM/yyyy HH:mm") : "Sin fecha"}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        Dr. {r.usuarios?.nombre_completo ?? "Desconocido"}
                      </span>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <div>
                        <p className="text-xs text-muted-foreground font-medium">Motivo de Ingreso</p>
                        <p className="text-sm">{r.motivo_ingreso}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground font-medium">Síntomas</p>
                        <p className="text-sm">{r.sintomas}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground font-medium">Diagnóstico</p>
                        <p className="text-sm font-medium text-primary">{r.diagnostico}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground font-medium">Tratamiento</p>
                        <p className="text-sm">{r.tratamiento}</p>
                      </div>
                    </div>
                    {r.observaciones && (
                      <div>
                        <p className="text-xs text-muted-foreground font-medium">Observaciones</p>
                        <p className="text-sm">{r.observaciones}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // Vista de tabla
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Pacientes</h1>
          <p className="text-sm text-muted-foreground">Registro y gestión de pacientes del centro</p>
        </div>
        <Button onClick={() => setModalAbierto(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Nuevo Paciente
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por nombre o cédula..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="pl-9"
          />
        </div>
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
                    <TableHead>Nombre</TableHead>
                    <TableHead>Cédula</TableHead>
                    <TableHead>Fecha Nac.</TableHead>
                    <TableHead>Género</TableHead>
                    <TableHead>Teléfono</TableHead>
                    <TableHead>Dirección</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtrados.map((p) => (
                    <TableRow
                      key={p.id}
                      className="cursor-pointer hover:bg-muted/50 transition-colors"
                      onClick={() => abrirPerfil(p)}
                    >
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                            <User className="h-4 w-4 text-primary" />
                          </div>
                          {p.nombre} {p.apellido}
                        </div>
                      </TableCell>
                      <TableCell>{p.cedula}</TableCell>
                      <TableCell>{p.fecha_nacimiento ?? "—"}</TableCell>
                      <TableCell>{p.genero ?? "—"}</TableCell>
                      <TableCell>{p.telefono ?? "—"}</TableCell>
                      <TableCell className="max-w-[200px] truncate">{p.direccion ?? "—"}</TableCell>
                    </TableRow>
                  ))}
                  {filtrados.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No se encontraron pacientes
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <ModalNuevoPaciente
        abierto={modalAbierto}
        onCerrar={() => setModalAbierto(false)}
        onRegistrado={cargar}
      />
    </div>
  );
}
