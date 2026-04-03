import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";

interface Props {
  abierto: boolean;
  onCerrar: () => void;
  onRegistrado: () => void;
}

export default function ModalNuevoPaciente({ abierto, onCerrar, onRegistrado }: Props) {
  const [cedula, setCedula] = useState("");
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [fechaNacimiento, setFechaNacimiento] = useState("");
  const [genero, setGenero] = useState("");
  const [telefono, setTelefono] = useState("");
  const [direccion, setDireccion] = useState("");
  const [guardando, setGuardando] = useState(false);

  const limpiar = () => {
    setCedula(""); setNombre(""); setApellido("");
    setFechaNacimiento(""); setGenero(""); setTelefono(""); setDireccion("");
  };

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!cedula.trim() || !nombre.trim() || !apellido.trim() || !fechaNacimiento) {
      toast.error("Complete todos los campos obligatorios");
      return;
    }

    setGuardando(true);

    const { error } = await supabase.from("pacientes").insert({
      cedula: cedula.trim(),
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      fecha_nacimiento: fechaNacimiento,
      genero: genero || null,
      telefono: telefono.trim() || null,
      direccion: direccion.trim() || null,
    });

    if (error) {
      if (error.code === "23505") {
        toast.error("Ya existe un paciente con esa cédula");
      } else {
        toast.error("Error al registrar paciente: " + error.message);
      }
    } else {
      toast.success("Paciente registrado exitosamente");
      limpiar();
      onCerrar();
      onRegistrado();
    }

    setGuardando(false);
  };

  return (
    <Dialog open={abierto} onOpenChange={(o) => { if (!o) { onCerrar(); limpiar(); } }}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-primary" />
            Registrar Nuevo Paciente
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={guardar} className="space-y-4">
          <div className="space-y-2">
            <Label>Cédula *</Label>
            <Input
              value={cedula}
              onChange={(e) => setCedula(e.target.value)}
              placeholder="V-12345678"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Nombre *</Label>
              <Input
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Nombre del paciente"
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Apellido *</Label>
              <Input
                value={apellido}
                onChange={(e) => setApellido(e.target.value)}
                placeholder="Apellido del paciente"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Fecha de nacimiento *</Label>
              <Input
                type="date"
                value={fechaNacimiento}
                onChange={(e) => setFechaNacimiento(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Género</Label>
              <Select value={genero} onValueChange={setGenero}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Masculino">Masculino</SelectItem>
                  <SelectItem value="Femenino">Femenino</SelectItem>
                  <SelectItem value="Otro">Otro</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Teléfono</Label>
            <Input
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              placeholder="0412-1234567"
            />
          </div>

          <div className="space-y-2">
            <Label>Dirección</Label>
            <Input
              value={direccion}
              onChange={(e) => setDireccion(e.target.value)}
              placeholder="Dirección del paciente"
            />
          </div>

          <Button type="submit" className="w-full" disabled={guardando}>
            {guardando ? <Loader2 className="h-4 w-4 animate-spin" /> : "Registrar Paciente"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
