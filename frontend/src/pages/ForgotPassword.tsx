import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Stethoscope, Loader2, AlertCircle, ArrowLeft, Mail, KeyRound, ShieldCheck, Eye, EyeOff, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

type Paso = "email" | "codigo" | "nueva-contrasena" | "exito";

export default function ForgotPassword() {
  const [paso, setPaso] = useState<Paso>("email");
  const [correo, setCorreo] = useState("");
  const [codigo, setCodigo] = useState("");
  const [nuevaContrasena, setNuevaContrasena] = useState("");
  const [confirmarContrasena, setConfirmarContrasena] = useState("");
  const [mostrarNueva, setMostrarNueva] = useState(false);
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [codigoGenerado, setCodigoGenerado] = useState("");
  const navigate = useNavigate();

  // Paso 1: Enviar código al correo
  const enviarCodigo = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!correo.trim()) {
      setError("Ingrese su correo electrónico");
      return;
    }

    setCargando(true);

    // Verificar que el correo está registrado
    const { data: usuario } = await supabase
      .from("usuarios")
      .select("id")
      .eq("correo", correo.trim())
      .single();

    if (!usuario) {
      setError("No se encontró una cuenta con ese correo electrónico");
      setCargando(false);
      return;
    }

    // Generar código de 6 dígitos (lógica local por ahora, backend después)
    const codigoTemp = Math.floor(100000 + Math.random() * 900000).toString();
    setCodigoGenerado(codigoTemp);

    // TODO: Aquí se enviará el correo con el código desde el backend
    console.log("Código de recuperación (temporal):", codigoTemp);
    toast.info("Código de verificación generado (revise la consola para pruebas)");

    setCargando(false);
    setPaso("codigo");
  };

  // Paso 2: Verificar código
  const verificarCodigo = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!codigo.trim()) {
      setError("Ingrese el código de verificación");
      return;
    }

    if (codigo.trim() !== codigoGenerado) {
      setError("El código ingresado no es válido");
      return;
    }

    setPaso("nueva-contrasena");
  };

  // Paso 3: Cambiar contraseña
  const cambiarContrasena = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (nuevaContrasena.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      return;
    }

    if (nuevaContrasena !== confirmarContrasena) {
      setError("Las contraseñas no coinciden");
      return;
    }

    setCargando(true);

    // Primero iniciar sesión con la cuenta para poder actualizar la contraseña
    // Para esto necesitamos usar la API de Supabase con el correo
    const { error: updateError } = await supabase.auth.updateUser({
      password: nuevaContrasena,
    });

    if (updateError) {
      // Si no hay sesión activa, intentamos una lógica alternativa
      setError("No se pudo actualizar la contraseña. Intente de nuevo más tarde.");
      setCargando(false);
      return;
    }

    await supabase.auth.signOut();
    setCargando(false);
    setPaso("exito");
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-6" style={{ background: 'linear-gradient(180deg, hsl(199 72% 95%) 0%, hsl(199 60% 90%) 100%)' }}>
      <div className="w-full max-w-md animate-slide-up">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl clinical-gradient">
            <Stethoscope className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'hsl(210, 30%, 12%)' }}>
            Recuperar Contraseña
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'hsl(210, 20%, 35%)' }}>
            {paso === "email" && "Ingrese su correo para recibir un código de verificación"}
            {paso === "codigo" && "Ingrese el código de verificación enviado a su correo"}
            {paso === "nueva-contrasena" && "Establezca su nueva contraseña"}
            {paso === "exito" && "Su contraseña ha sido actualizada exitosamente"}
          </p>
        </div>

        <Card className="shadow-lg shadow-primary/5 border-0 bg-white/80 backdrop-blur-sm">
          <CardContent className="pt-6">
            {/* Paso 1: Email */}
            {paso === "email" && (
              <form onSubmit={enviarCodigo} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="correo-recuperar">Correo electrónico</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="correo-recuperar"
                      type="email"
                      placeholder="doctor@clinica.com"
                      value={correo}
                      onChange={(e) => setCorreo(e.target.value)}
                      className="pl-9"
                      required
                    />
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {error}
                  </div>
                )}

                <Button type="submit" className="w-full" disabled={cargando}>
                  {cargando ? <Loader2 className="h-4 w-4 animate-spin" /> : "Enviar Código"}
                </Button>
              </form>
            )}

            {/* Paso 2: Código */}
            {paso === "codigo" && (
              <form onSubmit={verificarCodigo} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="codigo-verificacion">Código de verificación</Label>
                  <div className="relative">
                    <ShieldCheck className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="codigo-verificacion"
                      type="text"
                      placeholder="Ingrese el código de 6 dígitos"
                      value={codigo}
                      onChange={(e) => setCodigo(e.target.value)}
                      className="pl-9 text-center text-lg tracking-widest"
                      maxLength={6}
                      required
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Se envió un código de verificación a <strong>{correo}</strong>
                  </p>
                </div>

                {error && (
                  <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {error}
                  </div>
                )}

                <Button type="submit" className="w-full">
                  Verificar Código
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  className="w-full text-sm"
                  onClick={() => {
                    setPaso("email");
                    setCodigo("");
                    setError("");
                  }}
                >
                  Reenviar código
                </Button>
              </form>
            )}

            {/* Paso 3: Nueva contraseña */}
            {paso === "nueva-contrasena" && (
              <form onSubmit={cambiarContrasena} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="nueva-contrasena">Nueva contraseña</Label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="nueva-contrasena"
                      type={mostrarNueva ? "text" : "password"}
                      placeholder="Mínimo 6 caracteres"
                      value={nuevaContrasena}
                      onChange={(e) => setNuevaContrasena(e.target.value)}
                      className="pl-9 pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setMostrarNueva(!mostrarNueva)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {mostrarNueva ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmar-contrasena">Confirmar contraseña</Label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="confirmar-contrasena"
                      type={mostrarConfirmar ? "text" : "password"}
                      placeholder="Repita la nueva contraseña"
                      value={confirmarContrasena}
                      onChange={(e) => setConfirmarContrasena(e.target.value)}
                      className="pl-9 pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setMostrarConfirmar(!mostrarConfirmar)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {mostrarConfirmar ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {nuevaContrasena && confirmarContrasena && nuevaContrasena === confirmarContrasena && (
                  <div className="flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    Las contraseñas coinciden
                  </div>
                )}

                {error && (
                  <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {error}
                  </div>
                )}

                <Button type="submit" className="w-full" disabled={cargando}>
                  {cargando ? <Loader2 className="h-4 w-4 animate-spin" /> : "Actualizar Contraseña"}
                </Button>
              </form>
            )}

            {/* Paso 4: Éxito */}
            {paso === "exito" && (
              <div className="space-y-4 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
                  <CheckCircle2 className="h-8 w-8 text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold" style={{ color: 'hsl(210, 30%, 12%)' }}>
                    ¡Contraseña actualizada!
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Su contraseña ha sido cambiada exitosamente. Ahora puede iniciar sesión con su nueva contraseña.
                  </p>
                </div>
                <Button onClick={() => navigate("/login")} className="w-full">
                  Ir al Inicio de Sesión
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Link back to login */}
        {paso !== "exito" && (
          <div className="mt-6 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1 text-sm font-medium transition-colors hover:text-primary"
              style={{ color: 'hsl(210, 20%, 35%)' }}
            >
              <ArrowLeft className="h-4 w-4" />
              Volver al inicio de sesión
            </Link>
          </div>
        )}

        <p className="mt-6 text-center text-xs" style={{ color: 'hsl(210, 20%, 35%)' }}>
          © {new Date().getFullYear()} Panel Clínico · Todos los derechos reservados
        </p>
      </div>
    </div>
  );
}
