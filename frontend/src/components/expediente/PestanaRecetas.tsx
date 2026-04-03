import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Loader2, FileText, Pill, Printer } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

interface Props { pacienteId: string; pacienteNombre: string; }

export default function PestanaRecetas({ pacienteId, pacienteNombre }: Props) {
  const { user, usuario } = useAuth();
  const [recetas, setRecetas] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [dialogoAbierto, setDialogoAbierto] = useState(false);

  // Form
  const [indicaciones, setIndicaciones] = useState("");
  const [items, setItems] = useState([{ medicamento: "", dosis: "", frecuencia: "", duracion: "", instrucciones: "" }]);
  const [guardando, setGuardando] = useState(false);

  const cargar = async () => {
    const { data } = await supabase.from("recetas_medicas").select("*, recetas_items(*), usuarios!recetas_medicas_medico_id_fkey(nombre_completo)").eq("paciente_id", pacienteId).order("fecha_emision", { ascending: false });
    setRecetas(data ?? []);
    setCargando(false);
  };
  useEffect(() => { cargar(); }, [pacienteId]);

  const agregarItem = () => setItems([...items, { medicamento: "", dosis: "", frecuencia: "", duracion: "", instrucciones: "" }]);
  const eliminarItem = (i: number) => setItems(items.filter((_, idx) => idx !== i));
  const actualizarItem = (i: number, field: string, value: string) => {
    const nuevos = [...items];
    (nuevos[i] as any)[field] = value;
    setItems(nuevos);
  };

  const guardar = async () => {
    const itemsValidos = items.filter(it => it.medicamento.trim());
    if (itemsValidos.length === 0) { toast.error("Agregue al menos un medicamento"); return; }
    setGuardando(true);

    const { data: receta, error: errReceta } = await supabase.from("recetas_medicas").insert({
      paciente_id: pacienteId, medico_id: user?.id, indicaciones_generales: indicaciones || null,
    }).select("id").single();

    if (errReceta || !receta) { toast.error("Error: " + errReceta?.message); setGuardando(false); return; }

    const { error: errItems } = await supabase.from("recetas_items").insert(
      itemsValidos.map(it => ({ receta_id: receta.id, medicamento: it.medicamento.trim(), dosis: it.dosis || null, frecuencia: it.frecuencia || null, duracion: it.duracion || null, instrucciones: it.instrucciones || null }))
    );

    if (errItems) toast.error("Error items: " + errItems.message);
    else {
      toast.success("Receta generada exitosamente");
      setDialogoAbierto(false); setIndicaciones("");
      setItems([{ medicamento: "", dosis: "", frecuencia: "", duracion: "", instrucciones: "" }]);
      cargar();
    }
    setGuardando(false);
  };

  const imprimir = (receta: any) => {
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(`
      <html><head><title>Receta Médica</title><style>
        body { font-family: sans-serif; padding: 40px; max-width: 600px; margin: auto; }
        h1 { font-size: 18px; border-bottom: 2px solid #333; padding-bottom: 8px; }
        .info { display: flex; justify-content: space-between; margin: 16px 0; font-size: 14px; color: #555; }
        table { width: 100%; border-collapse: collapse; margin: 16px 0; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; font-size: 13px; }
        th { background: #f5f5f5; }
        .footer { margin-top: 60px; text-align: center; font-size: 12px; color: #888; border-top: 1px solid #ddd; padding-top: 16px; }
        .firma { margin-top: 80px; text-align: center; } .firma hr { width: 200px; margin: auto; }
      </style></head><body>
        <h1>📋 Receta Médica</h1>
        <div class="info"><span><strong>Paciente:</strong> ${pacienteNombre}</span><span><strong>Fecha:</strong> ${receta.fecha_emision ? format(new Date(receta.fecha_emision), "dd/MM/yyyy") : ""}</span></div>
        <div class="info"><span><strong>Médico:</strong> Dr. ${receta.usuarios?.nombre_completo ?? ""}</span></div>
        <table><thead><tr><th>Medicamento</th><th>Dosis</th><th>Frecuencia</th><th>Duración</th></tr></thead><tbody>
          ${(receta.recetas_items || []).map((it: any) => `<tr><td>${it.medicamento}</td><td>${it.dosis ?? "—"}</td><td>${it.frecuencia ?? "—"}</td><td>${it.duracion ?? "—"}</td></tr>`).join("")}
        </tbody></table>
        ${receta.indicaciones_generales ? `<p><strong>Indicaciones:</strong> ${receta.indicaciones_generales}</p>` : ""}
        <div class="firma"><hr /><p>Firma y Sello del Médico</p></div>
        <div class="footer">Panel Clínico · Generado el ${format(new Date(), "dd/MM/yyyy HH:mm")}</div>
      </body></html>
    `);
    win.document.close();
    win.print();
  };

  if (cargando) return <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Recetas Médicas</h3>
        <Button size="sm" onClick={() => setDialogoAbierto(true)} className="gap-1"><Plus className="h-4 w-4" /> Nueva Receta</Button>
      </div>

      {recetas.length === 0 ? (
        <p className="text-center py-8 text-sm text-muted-foreground">No se han generado recetas para este paciente</p>
      ) : (
        <div className="space-y-4">
          {recetas.map((r, i) => (
            <Card key={r.id} className="animate-slide-up shadow-sm" style={{ animationDelay: `${i * 60}ms` }}>
              <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-primary" />
                  <CardTitle className="text-sm">Receta — {r.fecha_emision ? format(new Date(r.fecha_emision), "dd/MM/yyyy") : "—"}</CardTitle>
                </div>
                <Button variant="ghost" size="sm" className="gap-1 text-xs" onClick={() => imprimir(r)}><Printer className="h-3.5 w-3.5" /> Imprimir</Button>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-xs text-muted-foreground">Médico: {r.usuarios?.nombre_completo ?? "—"}</p>
                <div className="space-y-1">
                  {(r.recetas_items || []).map((it: any) => (
                    <div key={it.id} className="flex items-center gap-2 text-sm rounded border p-2">
                      <Pill className="h-3.5 w-3.5 text-primary shrink-0" />
                      <span className="font-medium">{it.medicamento}</span>
                      {it.dosis && <span className="text-muted-foreground">· {it.dosis}</span>}
                      {it.frecuencia && <span className="text-muted-foreground">· {it.frecuencia}</span>}
                      {it.duracion && <span className="text-muted-foreground">· {it.duracion}</span>}
                    </div>
                  ))}
                </div>
                {r.indicaciones_generales && <p className="text-sm text-muted-foreground"><strong>Indicaciones:</strong> {r.indicaciones_generales}</p>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Dialog: Nueva Receta */}
      <Dialog open={dialogoAbierto} onOpenChange={setDialogoAbierto}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Nueva Receta Médica</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Paciente: <strong>{pacienteNombre}</strong></p>

            {items.map((it, i) => (
              <div key={i} className="rounded-lg border p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">Medicamento #{i + 1}</span>
                  {items.length > 1 && <Button variant="ghost" size="sm" className="h-6 text-xs text-red-500" onClick={() => eliminarItem(i)}>Eliminar</Button>}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2 space-y-1"><Label className="text-xs">Medicamento *</Label><Input value={it.medicamento} onChange={e => actualizarItem(i, "medicamento", e.target.value)} placeholder="Nombre del medicamento" /></div>
                  <div className="space-y-1"><Label className="text-xs">Dosis</Label><Input value={it.dosis} onChange={e => actualizarItem(i, "dosis", e.target.value)} placeholder="Ej: 500mg" /></div>
                  <div className="space-y-1"><Label className="text-xs">Frecuencia</Label><Input value={it.frecuencia} onChange={e => actualizarItem(i, "frecuencia", e.target.value)} placeholder="Ej: Cada 8h" /></div>
                  <div className="space-y-1"><Label className="text-xs">Duración</Label><Input value={it.duracion} onChange={e => actualizarItem(i, "duracion", e.target.value)} placeholder="Ej: 7 días" /></div>
                  <div className="space-y-1"><Label className="text-xs">Instrucciones</Label><Input value={it.instrucciones} onChange={e => actualizarItem(i, "instrucciones", e.target.value)} placeholder="Después de comer..." /></div>
                </div>
              </div>
            ))}

            <Button variant="outline" onClick={agregarItem} className="w-full gap-1"><Plus className="h-4 w-4" /> Agregar otro medicamento</Button>
            <div className="space-y-2"><Label>Indicaciones generales</Label><Textarea value={indicaciones} onChange={e => setIndicaciones(e.target.value)} rows={2} placeholder="Instrucciones adicionales para el paciente..." /></div>
            <Button onClick={guardar} className="w-full" disabled={guardando}>{guardando ? <Loader2 className="h-4 w-4 animate-spin" /> : "Generar Receta"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
