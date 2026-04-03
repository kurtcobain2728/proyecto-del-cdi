import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";

interface Props { paciente: any; onActualizar: () => void; }

export default function PestanaDatosGenerales({ paciente, onActualizar }: Props) {
  const [tipoSangre, setTipoSangre] = useState(paciente.tipo_sangre ?? "");
  const [peso, setPeso] = useState(paciente.peso_kg?.toString() ?? "");
  const [talla, setTalla] = useState(paciente.talla_cm?.toString() ?? "");
  const [email, setEmail] = useState(paciente.email ?? "");
  const [contactoNombre, setContactoNombre] = useState(paciente.contacto_emergencia_nombre ?? "");
  const [contactoTelefono, setContactoTelefono] = useState(paciente.contacto_emergencia_telefono ?? "");
  const [guardando, setGuardando] = useState(false);

  const guardar = async () => {
    setGuardando(true);
    const { error } = await supabase.from("pacientes").update({
      tipo_sangre: tipoSangre || null,
      peso_kg: peso ? parseFloat(peso) : null,
      talla_cm: talla ? parseFloat(talla) : null,
      email: email || null,
      contacto_emergencia_nombre: contactoNombre || null,
      contacto_emergencia_telefono: contactoTelefono || null,
    }).eq("id", paciente.id);
    if (error) toast.error("Error: " + error.message);
    else { toast.success("Datos actualizados"); onActualizar(); }
    setGuardando(false);
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border p-4 text-center">
          <p className="text-xs text-muted-foreground">Género</p>
          <p className="font-semibold">{paciente.genero ?? "—"}</p>
        </div>
        <div className="rounded-lg border p-4 text-center">
          <p className="text-xs text-muted-foreground">Teléfono</p>
          <p className="font-semibold">{paciente.telefono ?? "—"}</p>
        </div>
        <div className="rounded-lg border p-4 text-center">
          <p className="text-xs text-muted-foreground">Dirección</p>
          <p className="font-semibold truncate">{paciente.direccion ?? "—"}</p>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-semibold">Datos Vitales Base</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label>Tipo de sangre</Label>
            <Select value={tipoSangre} onValueChange={setTipoSangre}>
              <SelectTrigger><SelectValue placeholder="Seleccionar" /></SelectTrigger>
              <SelectContent>
                {["A+","A-","B+","B-","AB+","AB-","O+","O-"].map(t => (
                  <SelectItem key={t} value={t}>{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Peso (kg)</Label>
            <Input type="number" step="0.1" value={peso} onChange={e => setPeso(e.target.value)} placeholder="Ej: 72.5" />
          </div>
          <div className="space-y-2">
            <Label>Talla (cm)</Label>
            <Input type="number" step="0.1" value={talla} onChange={e => setTalla(e.target.value)} placeholder="Ej: 170" />
          </div>
        </div>

        <h3 className="font-semibold pt-2">Contacto</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Email del paciente</Label>
            <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="paciente@correo.com" />
          </div>
        </div>

        <h3 className="font-semibold pt-2">Contacto de Emergencia</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Nombre</Label>
            <Input value={contactoNombre} onChange={e => setContactoNombre(e.target.value)} placeholder="Nombre del contacto" />
          </div>
          <div className="space-y-2">
            <Label>Teléfono</Label>
            <Input value={contactoTelefono} onChange={e => setContactoTelefono(e.target.value)} placeholder="0412-1234567" />
          </div>
        </div>

        <Button onClick={guardar} disabled={guardando} className="gap-2">
          {guardando ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="h-4 w-4" /> Guardar Datos</>}
        </Button>
      </div>
    </div>
  );
}
