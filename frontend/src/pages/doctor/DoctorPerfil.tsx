import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function DoctorPerfil() {
  const { user } = useAuth();
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [cedula, setCedula] = useState("");
  const [telefono, setTelefono] = useState("");
  const [especialidad, setEspecialidad] = useState("");
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from("usuarios").select("*").eq("id", user.id).single().then(({ data }) => {
      if (data) {
        setNombre(data.nombre_completo);
        setCorreo(data.correo);
        setCedula(data.cedula);
        setTelefono(data.telefono ?? "");
        setEspecialidad(data.especialidad ?? "");
      }
      setCargando(false);
    });
  }, [user]);

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    const { error } = await supabase.from("usuarios").update({
      nombre_completo: nombre,
      telefono: telefono || null,
      especialidad: especialidad || null,
    }).eq("id", user!.id);
    if (error) toast.error("Error: " + error.message);
    else toast.success("Perfil actualizado");
    setGuardando(false);
  };

  if (cargando) return <div className="flex items-center justify-center p-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Mi Perfil</h1>
        <p className="text-sm text-muted-foreground">Actualice su información profesional</p>
      </div>
      <Card className="max-w-2xl mx-auto shadow-md shadow-primary/5">
        <CardContent className="pt-6">
          <form onSubmit={guardar} className="space-y-4">
            <div className="space-y-2">
              <Label>Nombre completo</Label>
              <Input value={nombre} onChange={(e) => setNombre(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Correo electrónico</Label>
              <Input value={correo} disabled className="bg-muted" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Cédula</Label>
                <Input value={cedula} disabled className="bg-muted" />
              </div>
              <div className="space-y-2">
                <Label>Teléfono</Label>
                <Input value={telefono} onChange={(e) => setTelefono(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Especialidad</Label>
              <Input value={especialidad} onChange={(e) => setEspecialidad(e.target.value)} />
            </div>
            <Button type="submit" disabled={guardando}>
              {guardando ? <Loader2 className="h-4 w-4 animate-spin" /> : "Guardar Cambios"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
