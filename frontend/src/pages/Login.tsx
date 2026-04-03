import { useState, useEffect, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Stethoscope, Loader2, AlertCircle } from "lucide-react";

const carouselImages = [
  { src: "/img/1.png", alt: "Clínica imagen 1" },
  { src: "/img/2.jpg", alt: "Clínica imagen 2" },
  { src: "/img/3.jpg", alt: "Clínica imagen 3" },
];

export default function Login() {
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const navigate = useNavigate();

  const goToSlide = useCallback(
    (index: number) => {
      if (isTransitioning) return;
      setIsTransitioning(true);
      setCurrentSlide(index);
      setTimeout(() => setIsTransitioning(false), 800);
    },
    [isTransitioning]
  );

  useEffect(() => {
    const interval = setInterval(() => {
      goToSlide((currentSlide + 1) % carouselImages.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [currentSlide, goToSlide]);

  const iniciarSesion = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setCargando(true);

    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: correo,
      password: contrasena,
    });

    if (authError) {
      setError("Credenciales inválidas. Intente de nuevo.");
      setCargando(false);
      return;
    }

    // Obtener rol y estado del usuario
    const { data: usuario } = await supabase
      .from("usuarios")
      .select("rol_id, activo")
      .eq("id", data.user.id)
      .single();

    setCargando(false);

    // Verificar si la cuenta está inhabilitada
    if (usuario?.activo === false) {
      await supabase.auth.signOut();
      setError("Su cuenta ha sido inhabilitada. Contacte al administrador.");
      return;
    }

    if (usuario?.rol_id === 1) {
      navigate("/admin/dashboard", { replace: true });
    } else if (usuario?.rol_id === 2) {
      navigate("/doctor/dashboard", { replace: true });
    } else {
      setError("No tiene un rol asignado. Contacte al administrador.");
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Carousel Panel — left side */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        {/* Images */}
        {carouselImages.map((image, index) => (
          <div
            key={index}
            className="carousel-slide absolute inset-0"
            style={{
              opacity: currentSlide === index ? 1 : 0,
              transform: currentSlide === index ? "scale(1)" : "scale(1.08)",
              zIndex: currentSlide === index ? 2 : 1,
            }}
          >
            <img
              src={image.src}
              alt={image.alt}
              className="h-full w-full object-cover"
            />
          </div>
        ))}

        {/* Gradient overlay */}
        <div
          className="absolute inset-0 z-10"
          style={{
            background:
              "linear-gradient(135deg, hsla(199,72%,18%,0.7) 0%, hsla(174,50%,22%,0.5) 50%, hsla(199,72%,28%,0.65) 100%)",
          }}
        />

        {/* Overlay content */}
        <div className="absolute inset-0 z-20 flex flex-col justify-end p-10">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-12 w-12 rounded-xl clinical-gradient flex items-center justify-center shadow-lg shadow-black/20">
                <Stethoscope className="h-6 w-6 text-white" />
              </div>
              <span className="text-white/90 font-semibold text-xl tracking-wide">
                CDI Guilberto Rodriguez
              </span>
            </div>
            <h2 className="text-3xl font-bold text-white leading-tight mb-2">
              Panel Clinico del
              <br />
              <span className="text-emerald-300">CDI Guilberto Rodriguez</span>
            </h2>
            <p className="text-white/70 text-sm max-w-md">
              Gestión médica inteligente y segura. Administre citas, pacientes e historial clínico desde un solo lugar con total seguridad.
            </p>
          </div>

          {/* Dot indicators */}
          <div className="flex items-center gap-2">
            {carouselImages.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className="carousel-dot group relative"
                aria-label={`Ir a imagen ${index + 1}`}
              >
                <span
                  className="block rounded-full transition-all duration-500 ease-out"
                  style={{
                    width: currentSlide === index ? "2rem" : "0.5rem",
                    height: "0.5rem",
                    backgroundColor:
                      currentSlide === index
                        ? "rgb(110, 231, 183)"
                        : "rgba(255,255,255,0.4)",
                  }}
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Login Form Panel — right side */}
      <div className="flex w-full lg:w-1/2 items-center justify-center p-6 sm:p-10" style={{ background: 'linear-gradient(180deg, hsl(199 72% 95%) 0%, hsl(199 60% 90%) 100%)' }}>
        <div className="w-full max-w-md animate-slide-up">
          {/* Mobile-only header */}
          <div className="mb-8 text-center lg:hidden">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl clinical-gradient">
              <Stethoscope className="h-8 w-8 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'hsl(210, 30%, 12%)' }}>
              CDI Guilberto Rodriguez
            </h1>
            <p className="mt-1 text-sm" style={{ color: 'hsl(210, 20%, 35%)' }}>
              Ingrese sus credenciales para continuar
            </p>
          </div>

          {/* Desktop-only header */}
          <div className="mb-8 hidden lg:block">
            <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'hsl(210, 30%, 12%)' }}>
              Bienvenido de vuelta
            </h1>
            <p className="mt-1 text-sm" style={{ color: 'hsl(210, 20%, 35%)' }}>
              Ingrese sus credenciales para acceder al panel
            </p>
          </div>

          <Card className="shadow-lg shadow-primary/5 border-0 lg:border bg-white/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg" style={{ color: 'hsl(210, 30%, 12%)' }}>Iniciar Sesión</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={iniciarSesion} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="correo">Correo electrónico</Label>
                  <Input
                    id="correo"
                    type="email"
                    placeholder="doctor@clinica.com"
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contrasena">Contraseña</Label>
                  <Input
                    id="contrasena"
                    type="password"
                    placeholder="••••••••"
                    value={contrasena}
                    onChange={(e) => setContrasena(e.target.value)}
                    required
                  />
                </div>

                {error && (
                  <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {error}
                  </div>
                )}

                <Button type="submit" className="w-full" disabled={cargando}>
                  {cargando ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Ingresar"
                  )}
                </Button>

                <div className="text-center">
                  <Link
                    to="/recuperar-contrasena"
                    className="text-sm font-medium text-primary hover:text-primary/80 transition-colors"
                  >
                    ¿Olvidó su contraseña?
                  </Link>
                </div>
              </form>
            </CardContent>
          </Card>

          <p className="mt-6 text-center text-xs" style={{ color: 'hsl(210, 20%, 35%)' }}>
            © {new Date().getFullYear()} CDI Guilberto Rodriguez · Todos los derechos
            reservados
          </p>
        </div>
      </div>

      {/* Mobile carousel — shown as a subtle top banner on small screens */}
      <div className="fixed top-0 left-0 right-0 h-48 lg:hidden -z-10 overflow-hidden">
        {carouselImages.map((image, index) => (
          <div
            key={index}
            className="carousel-slide absolute inset-0"
            style={{
              opacity: currentSlide === index ? 1 : 0,
              transform: currentSlide === index ? "scale(1)" : "scale(1.05)",
            }}
          >
            <img
              src={image.src}
              alt={image.alt}
              className="h-full w-full object-cover"
            />
          </div>
        ))}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, hsla(210,20%,98%,0) 0%, hsl(210,20%,98%) 100%)",
          }}
        />
      </div>
    </div>
  );
}
