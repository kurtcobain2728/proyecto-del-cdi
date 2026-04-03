import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, User, ArrowLeft, Plus, Loader2, FileText, Activity } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import ModalNuevoPaciente from "@/components/ModalNuevoPaciente";
import PestanaDatosGenerales from "@/components/expediente/PestanaDatosGenerales";
import PestanaAlergias from "@/components/expediente/PestanaAlergias";
import PestanaAntecedentes from "@/components/expediente/PestanaAntecedentes";
import PestanaMedicacion from "@/components/expediente/PestanaMedicacion";
import PestanaRecetas from "@/components/expediente/PestanaRecetas";

export default function DoctorPacientes() {
  const { user } = useAuth();
  const [pacientes, setPacientes] = useState<any[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [pacienteSeleccionado, setPacienteSeleccionado] = useState<any>(null);
  const [historial, setHistorial] = useState<any[]>([]);
  const [cargandoHistorial, setCargandoHistorial] = useState(false);
  const [dialogoRevision, setDialogoRevision] = useState(false);
  const [modalPaciente, setModalPaciente] = useState(false);

  // Formulario revisión
  const [motivo, setMotivo] = useState("");
  const [sintomas, setSintomas] = useState("");
  const [diagnostico, setDiagnostico] = useState("");
  const [tratamiento, setTratamiento] = useState("");
  const [observaciones, setObservaciones] = useState("");
  const [guardando, setGuardando] = useState(false);

  // Signos vitales (dentro de revisión)
  const [presionSis, setPresionSis] = useState("");
  const [presionDia, setPresionDia] = useState("");
  const [fc, setFc] = useState("");
  const [temp, setTemp] = useState("");
  const [spo2, setSpo2] = useState("");
  const [fr, setFr] = useState("");

  const cargarPacientes = async () => {
    const { data } = await supabase.from("pacientes").select("*").order("nombre");
    setPacientes(data ?? []);
    setCargando(false);
  };

  useEffect(() => { cargarPacientes(); }, []);

  const seleccionarPaciente = async (p: any) => {
    // Refresh full patient data
    const { data: pacienteFresco } = await supabase.from("pacientes").select("*").eq("id", p.id).single();
    setPacienteSeleccionado(pacienteFresco ?? p);
    setCargandoHistorial(true);
    const { data } = await supabase
      .from("revisiones_medicas")
      .select("*, usuarios!revisiones_medicas_medico_id_fkey(nombre_completo), signos_vitales(*)")
      .eq("paciente_id", p.id)
      .order("fecha_revision", { ascending: false });
    setHistorial(data ?? []);
    setCargandoHistorial(false);
  };

  const guardarRevision = async () => {
    if (!motivo || !sintomas || !diagnostico || !tratamiento) {
      toast.error("Complete todos los campos obligatorios");
      return;
    }
    setGuardando(true);

    // Insert revision
    const { data: revision, error } = await supabase.from("revisiones_medicas").insert({
      paciente_id: pacienteSeleccionado.id,
      medico_id: user?.id,
      motivo_ingreso: motivo,
      sintomas,
      diagnostico,
      tratamiento,
      observaciones: observaciones || null,
    }).select("id").single();

    if (error) {
      toast.error("Error: " + error.message);
      setGuardando(false);
      return;
    }

    // Insert signos vitales if any provided
    const tieneSignos = presionSis || presionDia || fc || temp || spo2 || fr;
    if (tieneSignos && revision) {
      await supabase.from("signos_vitales").insert({
        revision_id: revision.id,
        paciente_id: pacienteSeleccionado.id,
        presion_sistolica: presionSis ? parseInt(presionSis) : null,
        presion_diastolica: presionDia ? parseInt(presionDia) : null,
        frecuencia_cardiaca: fc ? parseInt(fc) : null,
        temperatura: temp ? parseFloat(temp) : null,
        saturacion_oxigeno: spo2 ? parseInt(spo2) : null,
        frecuencia_respiratoria: fr ? parseInt(fr) : null,
      });
    }

    toast.success("Revisión médica registrada");
    setDialogoRevision(false);
    setMotivo(""); setSintomas(""); setDiagnostico(""); setTratamiento(""); setObservaciones("");
    setPresionSis(""); setPresionDia(""); setFc(""); setTemp(""); setSpo2(""); setFr("");
    seleccionarPaciente(pacienteSeleccionado);
    setGuardando(false);
  };

  const filtrados = pacientes.filter(p =>
    `${p.nombre} ${p.apellido}`.toLowerCase().includes(busqueda.toLowerCase()) ||
    p.cedula.includes(busqueda)
  );

  // Vista detalle del paciente con TABS
  if (pacienteSeleccionado) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setPacienteSeleccionado(null)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{pacienteSeleccionado.nombre} {pacienteSeleccionado.apellido}</h1>
            <p className="text-sm text-muted-foreground">
              Cédula: {pacienteSeleccionado.cedula} · {pacienteSeleccionado.genero ?? "—"} · Nac: {pacienteSeleccionado.fecha_nacimiento}
              {pacienteSeleccionado.tipo_sangre && ` · Sangre: ${pacienteSeleccionado.tipo_sangre}`}
            </p>
          </div>
        </div>

        <Tabs defaultValue="datos" className="w-full">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="datos">Datos</TabsTrigger>
            <TabsTrigger value="alergias">Alergias</TabsTrigger>
            <TabsTrigger value="antecedentes">Antecedentes</TabsTrigger>
            <TabsTrigger value="medicacion">Medicación</TabsTrigger>
            <TabsTrigger value="revisiones">Revisiones</TabsTrigger>
            <TabsTrigger value="recetas">Recetas</TabsTrigger>
          </TabsList>

          <TabsContent value="datos" className="mt-4">
            <PestanaDatosGenerales
              paciente={pacienteSeleccionado}
              onActualizar={() => seleccionarPaciente(pacienteSeleccionado)}
            />
          </TabsContent>

          <TabsContent value="alergias" className="mt-4">
            <PestanaAlergias pacienteId={pacienteSeleccionado.id} />
          </TabsContent>

          <TabsContent value="antecedentes" className="mt-4">
            <PestanaAntecedentes pacienteId={pacienteSeleccionado.id} />
          </TabsContent>

          <TabsContent value="medicacion" className="mt-4">
            <PestanaMedicacion pacienteId={pacienteSeleccionado.id} />
          </TabsContent>

          <TabsContent value="revisiones" className="mt-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Historial de Revisiones</h3>
                <Button size="sm" onClick={() => setDialogoRevision(true)} className="gap-1">
                  <Plus className="h-4 w-4" /> Nueva Revisión
                </Button>
              </div>

              {cargandoHistorial ? (
                <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
              ) : historial.length === 0 ? (
                <Card><CardContent className="py-8 text-center text-muted-foreground">No hay revisiones médicas registradas</CardContent></Card>
              ) : (
                <div className="space-y-4">
                  {historial.map((r, i) => (
                    <Card key={r.id} className="animate-slide-up shadow-sm" style={{ animationDelay: `${i * 60}ms` }}>
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-primary" />
                            <CardTitle className="text-sm">{r.motivo_ingreso}</CardTitle>
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {r.fecha_revision ? format(new Date(r.fecha_revision), "dd/MM/yyyy") : "—"}
                          </span>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-2 text-sm">
                        <div><strong className="text-muted-foreground">Síntomas:</strong> {r.sintomas}</div>
                        <div><strong className="text-muted-foreground">Diagnóstico:</strong> {r.diagnostico}</div>
                        <div><strong className="text-muted-foreground">Tratamiento:</strong> {r.tratamiento}</div>
                        {r.observaciones && <div><strong className="text-muted-foreground">Observaciones:</strong> {r.observaciones}</div>}
                        <div className="text-xs text-muted-foreground">Médico: {r.usuarios?.nombre_completo ?? "—"}</div>

                        {/* Signos vitales si existen */}
                        {r.signos_vitales && r.signos_vitales.length > 0 && (
                          <div className="mt-3 rounded-lg border bg-muted/30 p-3">
                            <div className="flex items-center gap-1 mb-2">
                              <Activity className="h-3.5 w-3.5 text-primary" />
                              <span className="text-xs font-medium">Signos Vitales</span>
                            </div>
                            <div className="grid grid-cols-3 gap-2 text-xs">
                              {r.signos_vitales[0].presion_sistolica && (
                                <div><span className="text-muted-foreground">Presión:</span> {r.signos_vitales[0].presion_sistolica}/{r.signos_vitales[0].presion_diastolica} mmHg</div>
                              )}
                              {r.signos_vitales[0].frecuencia_cardiaca && (
                                <div><span className="text-muted-foreground">FC:</span> {r.signos_vitales[0].frecuencia_cardiaca} lpm</div>
                              )}
                              {r.signos_vitales[0].temperatura && (
                                <div><span className="text-muted-foreground">Temp:</span> {r.signos_vitales[0].temperatura}°C</div>
                              )}
                              {r.signos_vitales[0].saturacion_oxigeno && (
                                <div><span className="text-muted-foreground">SpO₂:</span> {r.signos_vitales[0].saturacion_oxigeno}%</div>
                              )}
                              {r.signos_vitales[0].frecuencia_respiratoria && (
                                <div><span className="text-muted-foreground">FR:</span> {r.signos_vitales[0].frecuencia_respiratoria} rpm</div>
                              )}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="recetas" className="mt-4">
            <PestanaRecetas
              pacienteId={pacienteSeleccionado.id}
              pacienteNombre={`${pacienteSeleccionado.nombre} ${pacienteSeleccionado.apellido}`}
            />
          </TabsContent>
        </Tabs>

        {/* Dialog: Nueva Revisión con Signos Vitales */}
        <Dialog open={dialogoRevision} onOpenChange={setDialogoRevision}>
          <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Nueva Revisión Médica</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2"><Label>Motivo de ingreso *</Label><Input value={motivo} onChange={(e) => setMotivo(e.target.value)} /></div>
              <div className="space-y-2"><Label>Síntomas *</Label><Textarea value={sintomas} onChange={(e) => setSintomas(e.target.value)} rows={3} /></div>
              <div className="space-y-2"><Label>Diagnóstico *</Label><Textarea value={diagnostico} onChange={(e) => setDiagnostico(e.target.value)} rows={3} /></div>
              <div className="space-y-2"><Label>Tratamiento *</Label><Textarea value={tratamiento} onChange={(e) => setTratamiento(e.target.value)} rows={3} /></div>
              <div className="space-y-2"><Label>Observaciones</Label><Textarea value={observaciones} onChange={(e) => setObservaciones(e.target.value)} rows={2} /></div>

              {/* Signos Vitales */}
              <div className="rounded-lg border p-3 space-y-3 bg-muted/30">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">Signos Vitales (opcional)</span>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1"><Label className="text-xs">P. Sistólica</Label><Input type="number" value={presionSis} onChange={e => setPresionSis(e.target.value)} placeholder="120" /></div>
                  <div className="space-y-1"><Label className="text-xs">P. Diastólica</Label><Input type="number" value={presionDia} onChange={e => setPresionDia(e.target.value)} placeholder="80" /></div>
                  <div className="space-y-1"><Label className="text-xs">FC (lpm)</Label><Input type="number" value={fc} onChange={e => setFc(e.target.value)} placeholder="72" /></div>
                  <div className="space-y-1"><Label className="text-xs">Temp (°C)</Label><Input type="number" step="0.1" value={temp} onChange={e => setTemp(e.target.value)} placeholder="36.5" /></div>
                  <div className="space-y-1"><Label className="text-xs">SpO₂ (%)</Label><Input type="number" value={spo2} onChange={e => setSpo2(e.target.value)} placeholder="98" /></div>
                  <div className="space-y-1"><Label className="text-xs">FR (rpm)</Label><Input type="number" value={fr} onChange={e => setFr(e.target.value)} placeholder="16" /></div>
                </div>
              </div>

              <Button onClick={guardarRevision} className="w-full" disabled={guardando}>
                {guardando ? <Loader2 className="h-4 w-4 animate-spin" /> : "Registrar Revisión"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Pacientes</h1>
          <p className="text-sm text-muted-foreground">Busque y seleccione un paciente para ver su expediente</p>
        </div>
        <Button onClick={() => setModalPaciente(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Nuevo Paciente
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Buscar por nombre o cédula..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} className="pl-9" />
      </div>

      {cargando ? (
        <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtrados.map((p, i) => (
            <Card
              key={p.id}
              className="cursor-pointer transition-shadow hover:shadow-lg hover:shadow-primary/10 animate-slide-up"
              style={{ animationDelay: `${i * 40}ms` }}
              onClick={() => seleccionarPaciente(p)}
            >
              <CardContent className="flex items-center gap-4 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="font-medium truncate">{p.nombre} {p.apellido}</p>
                  <p className="text-sm text-muted-foreground">{p.cedula}</p>
                </div>
              </CardContent>
            </Card>
          ))}
          {filtrados.length === 0 && (
            <p className="col-span-full text-center py-8 text-muted-foreground">No se encontraron pacientes</p>
          )}
        </div>
      )}

      <ModalNuevoPaciente
        abierto={modalPaciente}
        onCerrar={() => setModalPaciente(false)}
        onRegistrado={cargarPacientes}
      />
    </div>
  );
}
