import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Pencil, Search, Loader2, Ban, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Tables } from "@/integrations/supabase/types";

type Usuario = Tables<"usuarios"> & { roles?: { nombre: string } | null };

export default function AdminUsuarios() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState("");
  const [dialogoAbierto, setDialogoAbierto] = useState(false);
  const [editando, setEditando] = useState<Usuario | null>(null);
  const [confirmEliminar, setConfirmEliminar] = useState<Usuario | null>(null);

  // Formulario
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [cedula, setCedula] = useState("");
  const [telefono, setTelefono] = useState("");
  const [especialidad, setEspecialidad] = useState("");
  const [rolId, setRolId] = useState("2");
  const [guardando, setGuardando] = useState(false);

  const cargar = async () => {
    setCargando(true);
    const { data } = await supabase
      .from("usuarios")
      .select("*, roles(nombre)")
      .order("creado_en", { ascending: false });
    setUsuarios((data as Usuario[]) ?? []);
    setCargando(false);
  };

  useEffect(() => { cargar(); }, []);

  const abrirCrear = () => {
    limpiarForm();
    setDialogoAbierto(true);
  };

  const abrirEditar = (u: Usuario) => {
    setEditando(u);
    setNombre(u.nombre_completo);
    setCorreo(u.correo);
    setContrasena("");
    setCedula(u.cedula);
    setTelefono(u.telefono ?? "");
    setEspecialidad(u.especialidad ?? "");
    setRolId(String(u.rol_id ?? 2));
    setDialogoAbierto(true);
  };

  const limpiarForm = () => {
    setEditando(null);
    setNombre(""); setCorreo(""); setContrasena("");
    setCedula(""); setTelefono(""); setEspecialidad(""); setRolId("2");
  };

  const guardar = async () => {
    setGuardando(true);

    if (editando) {
      // Editar usuario existente
      const { error } = await supabase.from("usuarios").update({
        nombre_completo: nombre,
        correo,
        cedula,
        telefono: telefono || null,
        especialidad: especialidad || null,
        rol_id: parseInt(rolId),
      }).eq("id", editando.id);

      if (error) toast.error("Error al actualizar: " + error.message);
      else toast.success("Usuario actualizado");
    } else {
      // Crear nuevo usuario
      if (!correo || !contrasena || !nombre || !cedula) {
        toast.error("Complete todos los campos obligatorios");
        setGuardando(false);
        return;
      }

      const { error: createError } = await supabase.rpc("admin_create_user", {
        p_email: correo,
        p_password: contrasena,
        p_nombre_completo: nombre,
        p_cedula: cedula,
        p_rol_id: parseInt(rolId),
        p_telefono: telefono || null,
        p_especialidad: especialidad || null,
      });

      if (createError) {
        toast.error("Error al crear usuario: " + createError.message);
        setGuardando(false);
        return;
      }

      toast.success("Usuario creado exitosamente");
    }

    setGuardando(false);
    setDialogoAbierto(false);
    limpiarForm();
    cargar();
  };

  const toggleActivo = async (u: Usuario) => {
    const nuevoEstado = !(u.activo ?? true);
    const { error } = await supabase
      .from("usuarios")
      .update({ activo: nuevoEstado })
      .eq("id", u.id);

    if (error) {
      toast.error("Error: " + error.message);
    } else {
      toast.success(nuevoEstado ? "Usuario habilitado" : "Usuario inhabilitado");
      cargar();
    }
  };

  const eliminarUsuario = async () => {
    if (!confirmEliminar) return;
    const { error } = await supabase.rpc("admin_delete_user", {
      user_id: confirmEliminar.id,
    });

    if (error) {
      toast.error("Error al eliminar: " + error.message);
    } else {
      toast.success("Usuario eliminado completamente");
      cargar();
    }
    setConfirmEliminar(null);
  };

  const filtrados = usuarios.filter(u =>
    u.nombre_completo.toLowerCase().includes(busqueda.toLowerCase()) ||
    u.correo.toLowerCase().includes(busqueda.toLowerCase()) ||
    u.cedula.includes(busqueda)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Usuarios</h1>
          <p className="text-sm text-muted-foreground">Gestión de usuarios del sistema</p>
        </div>
        <Button onClick={abrirCrear} className="gap-2">
          <Plus className="h-4 w-4" />
          Agregar Usuario
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por nombre, correo o cédula..."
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
                    <TableHead>Correo</TableHead>
                    <TableHead>Cédula</TableHead>
                    <TableHead>Rol</TableHead>
                    <TableHead>Especialidad</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="w-32 text-center">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtrados.map((u) => {
                    const activo = u.activo ?? true;
                    return (
                      <TableRow key={u.id} className={!activo ? "opacity-60" : ""}>
                        <TableCell className="font-medium">{u.nombre_completo}</TableCell>
                        <TableCell>{u.correo}</TableCell>
                        <TableCell>{u.cedula}</TableCell>
                        <TableCell>
                          <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${u.rol_id === 1 ? "bg-primary/10 text-primary" : "bg-accent/10 text-accent"}`}>
                            {(u.roles as any)?.nombre ?? "Sin rol"}
                          </span>
                        </TableCell>
                        <TableCell>{u.especialidad ?? "—"}</TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${activo ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                            {activo ? "Activo" : "Inhabilitado"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => abrirEditar(u)}
                              title="Editar"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => toggleActivo(u)}
                              title={activo ? "Inhabilitar" : "Habilitar"}
                              className={activo ? "text-amber-600 hover:text-amber-700 hover:bg-amber-50" : "text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"}
                            >
                              {activo ? <Ban className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setConfirmEliminar(u)}
                              title="Eliminar"
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {filtrados.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        No se encontraron usuarios
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog: Crear / Editar */}
      <Dialog open={dialogoAbierto} onOpenChange={(o) => { setDialogoAbierto(o); if (!o) limpiarForm(); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editando ? "Editar Usuario" : "Nuevo Usuario"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Nombre completo *</Label>
              <Input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre del usuario" />
            </div>
            <div className="space-y-2">
              <Label>Correo *</Label>
              <Input
                type="email"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                disabled={!!editando}
                className={editando ? "bg-muted" : ""}
                placeholder="correo@ejemplo.com"
              />
            </div>
            {!editando && (
              <div className="space-y-2">
                <Label>Contraseña *</Label>
                <Input
                  type="password"
                  value={contrasena}
                  onChange={(e) => setContrasena(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                />
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Cédula *</Label>
                <Input value={cedula} onChange={(e) => setCedula(e.target.value)} placeholder="V-12345678" />
              </div>
              <div className="space-y-2">
                <Label>Teléfono</Label>
                <Input value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="0412-1234567" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Rol</Label>
                <Select value={rolId} onValueChange={setRolId}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Admin</SelectItem>
                    <SelectItem value="2">Médico</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Especialidad</Label>
                <Input value={especialidad} onChange={(e) => setEspecialidad(e.target.value)} placeholder="Ej: Cardiología" />
              </div>
            </div>
            <Button onClick={guardar} className="w-full" disabled={guardando}>
              {guardando ? <Loader2 className="h-4 w-4 animate-spin" /> : editando ? "Guardar Cambios" : "Crear Usuario"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* AlertDialog: Confirmar Eliminación */}
      <AlertDialog open={!!confirmEliminar} onOpenChange={(o) => { if (!o) setConfirmEliminar(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar usuario?</AlertDialogTitle>
            <AlertDialogDescription>
              Está a punto de eliminar a <strong>{confirmEliminar?.nombre_completo}</strong>. Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={eliminarUsuario} className="bg-red-600 hover:bg-red-700">
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
