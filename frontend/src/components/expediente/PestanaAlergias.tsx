import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Plus, Loader2, Trash2, AlertTriangle, ShieldAlert, AlertCircle } from "lucide-react";
import { toast } from "sonner";

interface Props { pacienteId: string; }

export default function PestanaAlergias({ pacienteId }: Props) {
  const [alergias, setAlergias] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [dialogoAbierto, setDialogoAbierto] = useState(false);
  const [eliminarId, setEliminarId] = useState<string | null>(null);

  const [sustancia, setSustancia] = useState("");
  const [tipo, setTipo] = useState("");
  const [severidad, setSeveridad] = useState("");
  const [notas, setNotas] = useState("");
  const [guardando, setGuardando] = useState(false);

  const cargar = async () => {
    const { data } = await supabase.from("alergias_paciente").select("*").eq("paciente_id", pacienteId).order("creado_en", { ascending: false });
    setAlergias(data ?? []);
    setCargando(false);
  };
  useEffect(() => { cargar(); }, [pacienteId]);

  const guardar = async () => {
    if (!sustancia.trim()) { toast.error("Ingrese la sustancia"); return; }
    setGuardando(true);
    const { error } = await supabase.from("alergias_paciente").insert({
      paciente_id: pacienteId, sustancia: sustancia.trim(), tipo: tipo || null, severidad: severidad || null, notas: notas || null,
    });
    if (error) toast.error("Error: " + error.message);
    else { toast.success("Alergia registrada"); setDialogoAbierto(false); setSustancia(""); setTipo(""); setSeveridad(""); setNotas(""); cargar(); }
    setGuardando(false);
  };

  const eliminar = async () => {
    if (!eliminarId) return;
    const { error } = await supabase.from("alergias_paciente").delete().eq("id", eliminarId);
    if (error) toast.error("Error: " + error.message);
    else { toast.success("Alergia eliminada"); cargar(); }
    setEliminarId(null);
  };

  const iconoSeveridad = (s: string) => {
    switch (s) {
      case "Grave": return <ShieldAlert className="h-4 w-4 text-red-500" />;
      case "Moderada": return <AlertTriangle className="h-4 w-4 text-amber-500" />;
      default: return <AlertCircle className="h-4 w-4 text-blue-500" />;
    }
  };

  const colorSeveridad = (s: string) => {
    switch (s) {
      case "Grave": return "bg-red-100 text-red-700 border-red-200";
      case "Moderada": return "bg-amber-100 text-amber-700 border-amber-200";
      default: return "bg-blue-100 text-blue-700 border-blue-200";
    }
  };

  if (cargando) return <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Alergias registradas</h3>
        <Button size="sm" onClick={() => setDialogoAbierto(true)} className="gap-1"><Plus className="h-4 w-4" /> Agregar</Button>
      </div>

      {alergias.length === 0 ? (
        <p className="text-center py-8 text-sm text-muted-foreground">No se han registrado alergias para este paciente</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {alergias.map((a, i) => (
            <div key={a.id} className={`rounded-lg border p-4 animate-slide-up ${colorSeveridad(a.severidad)}`} style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  {iconoSeveridad(a.severidad)}
                  <span className="font-medium text-sm">{a.sustancia}</span>
                </div>
                <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0 text-red-600 hover:bg-red-200/50" onClick={() => setEliminarId(a.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
              <div className="mt-2 flex gap-2 flex-wrap">
                {a.tipo && <span className="text-xs rounded px-1.5 py-0.5 bg-white/50">{a.tipo}</span>}
                {a.severidad && <span className="text-xs rounded px-1.5 py-0.5 bg-white/50 font-medium">{a.severidad}</span>}
              </div>
              {a.notas && <p className="text-xs mt-2 opacity-80">{a.notas}</p>}
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialogoAbierto} onOpenChange={setDialogoAbierto}>
        <DialogContent>
          <DialogHeader><DialogTitle>Registrar Alergia</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Sustancia *</Label><Input value={sustancia} onChange={e => setSustancia(e.target.value)} placeholder="Ej: Penicilina" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Tipo</Label>
                <Select value={tipo} onValueChange={setTipo}>
                  <SelectTrigger><SelectValue placeholder="Seleccionar" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Medicamento">Medicamento</SelectItem>
                    <SelectItem value="Alimento">Alimento</SelectItem>
                    <SelectItem value="Ambiental">Ambiental</SelectItem>
                    <SelectItem value="Otro">Otro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Severidad</Label>
                <Select value={severidad} onValueChange={setSeveridad}>
                  <SelectTrigger><SelectValue placeholder="Seleccionar" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Leve">Leve</SelectItem>
                    <SelectItem value="Moderada">Moderada</SelectItem>
                    <SelectItem value="Grave">Grave</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2"><Label>Notas</Label><Textarea value={notas} onChange={e => setNotas(e.target.value)} rows={2} placeholder="Observaciones adicionales" /></div>
            <Button onClick={guardar} className="w-full" disabled={guardando}>{guardando ? <Loader2 className="h-4 w-4 animate-spin" /> : "Registrar Alergia"}</Button>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!eliminarId} onOpenChange={o => { if (!o) setEliminarId(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>¿Eliminar alergia?</AlertDialogTitle><AlertDialogDescription>Esta acción no se puede deshacer.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={eliminar} className="bg-red-600 hover:bg-red-700">Eliminar</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
