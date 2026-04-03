import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Loader2, Trash2, Pill, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";

interface Props { pacienteId: string; }

export default function PestanaMedicacion({ pacienteId }: Props) {
  const [medicaciones, setMedicaciones] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [dialogoAbierto, setDialogoAbierto] = useState(false);

  const [medicamento, setMedicamento] = useState("");
  const [dosis, setDosis] = useState("");
  const [frecuencia, setFrecuencia] = useState("");
  const [indicacion, setIndicacion] = useState("");
  const [guardando, setGuardando] = useState(false);

  const cargar = async () => {
    const { data } = await supabase.from("medicacion_permanente").select("*").eq("paciente_id", pacienteId).order("creado_en", { ascending: false });
    setMedicaciones(data ?? []);
    setCargando(false);
  };
  useEffect(() => { cargar(); }, [pacienteId]);

  const guardar = async () => {
    if (!medicamento.trim()) { toast.error("Ingrese el medicamento"); return; }
    setGuardando(true);
    const { error } = await supabase.from("medicacion_permanente").insert({
      paciente_id: pacienteId, medicamento: medicamento.trim(), dosis: dosis || null, frecuencia: frecuencia || null, indicacion: indicacion || null,
    });
    if (error) toast.error("Error: " + error.message);
    else { toast.success("Medicamento registrado"); setDialogoAbierto(false); setMedicamento(""); setDosis(""); setFrecuencia(""); setIndicacion(""); cargar(); }
    setGuardando(false);
  };

  const toggleActivo = async (m: any) => {
    const { error } = await supabase.from("medicacion_permanente").update({ activo: !m.activo }).eq("id", m.id);
    if (error) toast.error("Error: " + error.message);
    else { toast.success(m.activo ? "Medicamento suspendido" : "Medicamento reactivado"); cargar(); }
  };

  const eliminar = async (id: string) => {
    const { error } = await supabase.from("medicacion_permanente").delete().eq("id", id);
    if (error) toast.error("Error: " + error.message);
    else { toast.success("Medicamento eliminado"); cargar(); }
  };

  if (cargando) return <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Medicación Permanente</h3>
        <Button size="sm" onClick={() => setDialogoAbierto(true)} className="gap-1"><Plus className="h-4 w-4" /> Agregar</Button>
      </div>

      {medicaciones.length === 0 ? (
        <p className="text-center py-8 text-sm text-muted-foreground">No se han registrado medicamentos permanentes</p>
      ) : (
        <div className="space-y-3">
          {medicaciones.map((m, i) => (
            <div key={m.id} className={`rounded-lg border p-4 animate-slide-up flex items-start gap-4 ${m.activo !== false ? "" : "opacity-50 bg-muted/50"}`} style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <Pill className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-medium">{m.medicamento}</p>
                  {m.activo !== false
                    ? <span className="inline-flex items-center gap-1 text-xs text-emerald-700 bg-emerald-100 rounded-full px-2 py-0.5"><CheckCircle2 className="h-3 w-3" />Activo</span>
                    : <span className="inline-flex items-center gap-1 text-xs text-red-700 bg-red-100 rounded-full px-2 py-0.5"><XCircle className="h-3 w-3" />Suspendido</span>
                  }
                </div>
                <div className="flex gap-4 mt-1 text-sm text-muted-foreground flex-wrap">
                  {m.dosis && <span>Dosis: {m.dosis}</span>}
                  {m.frecuencia && <span>Frecuencia: {m.frecuencia}</span>}
                </div>
                {m.indicacion && <p className="text-sm text-muted-foreground mt-1">{m.indicacion}</p>}
              </div>
              <div className="flex gap-1 shrink-0">
                <Button variant="ghost" size="sm" className="text-xs" onClick={() => toggleActivo(m)}>
                  {m.activo !== false ? "Suspender" : "Reactivar"}
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => eliminar(m.id)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialogoAbierto} onOpenChange={setDialogoAbierto}>
        <DialogContent>
          <DialogHeader><DialogTitle>Agregar Medicamento Permanente</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Medicamento *</Label><Input value={medicamento} onChange={e => setMedicamento(e.target.value)} placeholder="Ej: Metformina" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Dosis</Label><Input value={dosis} onChange={e => setDosis(e.target.value)} placeholder="Ej: 500mg" /></div>
              <div className="space-y-2"><Label>Frecuencia</Label><Input value={frecuencia} onChange={e => setFrecuencia(e.target.value)} placeholder="Ej: Cada 12 horas" /></div>
            </div>
            <div className="space-y-2"><Label>Indicación</Label><Textarea value={indicacion} onChange={e => setIndicacion(e.target.value)} rows={2} placeholder="Para qué se utiliza" /></div>
            <Button onClick={guardar} className="w-full" disabled={guardando}>{guardando ? <Loader2 className="h-4 w-4 animate-spin" /> : "Agregar Medicamento"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
