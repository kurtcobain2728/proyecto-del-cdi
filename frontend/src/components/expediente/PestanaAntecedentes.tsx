import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Loader2, Trash2, User, Heart, Scissors } from "lucide-react";
import { toast } from "sonner";

interface Props { pacienteId: string; }

export default function PestanaAntecedentes({ pacienteId }: Props) {
  const [antecedentes, setAntecedentes] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [dialogoAbierto, setDialogoAbierto] = useState(false);

  const [tipoAnt, setTipoAnt] = useState("Personal");
  const [condicion, setCondicion] = useState("");
  const [pariente, setPariente] = useState("");
  const [observaciones, setObservaciones] = useState("");
  const [guardando, setGuardando] = useState(false);

  const cargar = async () => {
    const { data } = await supabase.from("antecedentes_patologicos").select("*").eq("paciente_id", pacienteId).order("creado_en", { ascending: false });
    setAntecedentes(data ?? []);
    setCargando(false);
  };
  useEffect(() => { cargar(); }, [pacienteId]);

  const guardar = async () => {
    if (!condicion.trim()) { toast.error("Ingrese la condición"); return; }
    setGuardando(true);
    const { error } = await supabase.from("antecedentes_patologicos").insert({
      paciente_id: pacienteId, tipo: tipoAnt, condicion: condicion.trim(), pariente: tipoAnt === "Familiar" ? (pariente || null) : null, observaciones: observaciones || null,
    });
    if (error) toast.error("Error: " + error.message);
    else { toast.success("Antecedente registrado"); setDialogoAbierto(false); setCondicion(""); setPariente(""); setObservaciones(""); cargar(); }
    setGuardando(false);
  };

  const eliminar = async (id: string) => {
    const { error } = await supabase.from("antecedentes_patologicos").delete().eq("id", id);
    if (error) toast.error("Error: " + error.message);
    else { toast.success("Antecedente eliminado"); cargar(); }
  };

  const iconoTipo = (t: string) => {
    switch (t) { case "Personal": return <Heart className="h-4 w-4 text-primary" />; case "Familiar": return <User className="h-4 w-4 text-purple-500" />; case "Quirúrgico": return <Scissors className="h-4 w-4 text-amber-600" />; default: return null; }
  };

  const personales = antecedentes.filter(a => a.tipo === "Personal");
  const familiares = antecedentes.filter(a => a.tipo === "Familiar");
  const quirurgicos = antecedentes.filter(a => a.tipo === "Quirúrgico");

  if (cargando) return <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  const renderGrupo = (titulo: string, items: any[], icono: React.ReactNode) => (
    <Card className="shadow-sm">
      <CardHeader className="pb-2 flex flex-row items-center gap-2">
        {icono}
        <CardTitle className="text-sm">{titulo}</CardTitle>
        <span className="ml-auto text-xs text-muted-foreground">{items.length}</span>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="text-xs text-muted-foreground">Sin registros</p>
        ) : (
          <div className="space-y-2">
            {items.map(a => (
              <div key={a.id} className="flex items-start justify-between gap-2 rounded border p-2 text-sm">
                <div>
                  <p className="font-medium">{a.condicion}</p>
                  {a.pariente && <p className="text-xs text-muted-foreground">Parentesco: {a.pariente}</p>}
                  {a.observaciones && <p className="text-xs text-muted-foreground mt-1">{a.observaciones}</p>}
                </div>
                <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0 text-red-500" onClick={() => eliminar(a.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Antecedentes Patológicos</h3>
        <Button size="sm" onClick={() => setDialogoAbierto(true)} className="gap-1"><Plus className="h-4 w-4" /> Agregar</Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {renderGrupo("Personales", personales, <Heart className="h-4 w-4 text-primary" />)}
        {renderGrupo("Familiares", familiares, <User className="h-4 w-4 text-purple-500" />)}
        {renderGrupo("Quirúrgicos", quirurgicos, <Scissors className="h-4 w-4 text-amber-600" />)}
      </div>

      <Dialog open={dialogoAbierto} onOpenChange={setDialogoAbierto}>
        <DialogContent>
          <DialogHeader><DialogTitle>Registrar Antecedente</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Tipo</Label>
              <Select value={tipoAnt} onValueChange={setTipoAnt}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Personal">Personal</SelectItem>
                  <SelectItem value="Familiar">Familiar</SelectItem>
                  <SelectItem value="Quirúrgico">Quirúrgico</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Condición *</Label><Input value={condicion} onChange={e => setCondicion(e.target.value)} placeholder="Ej: Diabetes tipo 2, Hipertensión..." /></div>
            {tipoAnt === "Familiar" && (
              <div className="space-y-2"><Label>Parentesco</Label><Input value={pariente} onChange={e => setPariente(e.target.value)} placeholder="Ej: Padre, madre, abuelo..." /></div>
            )}
            <div className="space-y-2"><Label>Observaciones</Label><Textarea value={observaciones} onChange={e => setObservaciones(e.target.value)} rows={2} /></div>
            <Button onClick={guardar} className="w-full" disabled={guardando}>{guardando ? <Loader2 className="h-4 w-4 animate-spin" /> : "Registrar"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
