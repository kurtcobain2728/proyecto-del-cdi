import { useEffect, useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Send, Trash2, MessageSquare, Users, Search, CheckCheck } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

export default function AdminComunicaciones() {
  const { user } = useAuth();
  const [contactos, setContactos] = useState<any[]>([]);
  const [contactoSeleccionado, setContactoSeleccionado] = useState<any | null>(null);
  const [mensajes, setMensajes] = useState<any[]>([]);
  const [nuevoMensaje, setNuevoMensaje] = useState("");
  const [cargando, setCargando] = useState(true);
  const [cargandoMensajes, setCargandoMensajes] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [busquedaContacto, setBusquedaContacto] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cargarContactos = async () => {
      const { data } = await supabase
        .from("usuarios")
        .select("id, nombre_completo, especialidad")
        .eq("rol_id", 2)
        .eq("activo", true)
        .order("nombre_completo");
      setContactos(data ?? []);
      setCargando(false);
    };
    cargarContactos();
  }, []);

  useEffect(() => {
    if (!user || !contactoSeleccionado) return;

    const cargarMensajes = async () => {
      setCargandoMensajes(true);
      const { data } = await supabase
        .from("mensajes")
        .select("*")
        .or(
          `and(remitente_id.eq.${user.id},receptor_id.eq.${contactoSeleccionado.id}),and(remitente_id.eq.${contactoSeleccionado.id},receptor_id.eq.${user.id})`
        )
        .order("creado_en", { ascending: true });
      setMensajes(data ?? []);
      setCargandoMensajes(false);

      await supabase
        .from("mensajes")
        .update({ leido: true })
        .eq("receptor_id", user.id)
        .eq("remitente_id", contactoSeleccionado.id)
        .eq("leido", false);
    };
    cargarMensajes();

    const canal = supabase
      .channel(`chat-admin-${contactoSeleccionado.id}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "mensajes" },
        (payload) => {
          const nuevo = payload.new as any;
          if (
            (nuevo.remitente_id === user.id && nuevo.receptor_id === contactoSeleccionado.id) ||
            (nuevo.remitente_id === contactoSeleccionado.id && nuevo.receptor_id === user.id)
          ) {
            setMensajes(prev => [...prev, nuevo]);
            if (nuevo.receptor_id === user.id) {
              supabase.from("mensajes").update({ leido: true }).eq("id", nuevo.id).then(() => { });
            }
          }
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(canal); };
  }, [user, contactoSeleccionado]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [mensajes]);

  const enviarMensaje = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevoMensaje.trim() || !contactoSeleccionado || !user) return;
    setEnviando(true);
    const { error } = await supabase.from("mensajes").insert({
      remitente_id: user.id,
      receptor_id: contactoSeleccionado.id,
      contenido: nuevoMensaje.trim(),
    });
    if (error) toast.error("Error al enviar: " + error.message);
    else setNuevoMensaje("");
    setEnviando(false);
  };

  const eliminarChat = async () => {
    if (!user || !contactoSeleccionado) return;
    const confirmar = window.confirm("¿Está seguro de que desea eliminar toda la conversación? Esta acción no se puede deshacer.");
    if (!confirmar) return;

    const { error } = await supabase
      .from("mensajes")
      .delete()
      .or(
        `and(remitente_id.eq.${user.id},receptor_id.eq.${contactoSeleccionado.id}),and(remitente_id.eq.${contactoSeleccionado.id},receptor_id.eq.${user.id})`
      );

    if (error) toast.error("Error al eliminar: " + error.message);
    else {
      toast.success("Conversación eliminada");
      setMensajes([]);
    }
  };

  const contactosFiltrados = contactos.filter(c =>
    c.nombre_completo?.toLowerCase().includes(busquedaContacto.toLowerCase()) ||
    c.especialidad?.toLowerCase().includes(busquedaContacto.toLowerCase())
  );

  if (cargando) {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-130px)] min-h-[500px] flex flex-col">
      <div className="mb-4">
        <h1 className="text-2xl font-bold">Comunicaciones</h1>
        <p className="text-sm text-muted-foreground">Chat con el equipo médico</p>
      </div>

      <div className="flex-1 flex rounded-xl border border-border/50 overflow-hidden shadow-lg bg-card min-h-0">
        {/* Lista de contactos */}
        <div className="w-[300px] border-r border-border/50 flex flex-col shrink-0">
          {/* Header de contactos */}
          <div className="p-3 border-b border-border/50">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground mb-2">
              <Users className="h-4 w-4 text-primary" />
              Médicos
            </div>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar médico..."
                value={busquedaContacto}
                onChange={(e) => setBusquedaContacto(e.target.value)}
                className="pl-8 h-8 text-sm bg-muted/50 border-0"
              />
            </div>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-1.5 space-y-0.5">
              {contactosFiltrados.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setContactoSeleccionado(c)}
                  className={`w-full flex items-center gap-3 rounded-lg p-3 text-left transition-all duration-200 ${
                    contactoSeleccionado?.id === c.id
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "hover:bg-muted/80"
                  }`}
                >
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                    contactoSeleccionado?.id === c.id ? "bg-white/20" : "bg-primary/10 dark:bg-primary/20"
                  }`}>
                    <span className={`text-sm font-bold ${
                      contactoSeleccionado?.id === c.id ? "text-primary-foreground" : "text-primary"
                    }`}>
                      {c.nombre_completo?.charAt(0)?.toUpperCase() ?? "?"}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{c.nombre_completo}</p>
                    {c.especialidad && (
                      <p className={`text-xs truncate ${
                        contactoSeleccionado?.id === c.id ? "text-primary-foreground/70" : "text-muted-foreground"
                      }`}>
                        {c.especialidad}
                      </p>
                    )}
                  </div>
                </button>
              ))}
              {contactosFiltrados.length === 0 && (
                <p className="text-center py-8 text-sm text-muted-foreground">No hay médicos</p>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Área de chat */}
        <div className="flex-1 flex flex-col min-w-0">
          {!contactoSeleccionado ? (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground chat-pattern">
              <div className="bg-card/80 backdrop-blur-sm rounded-2xl p-8 text-center shadow-lg">
                <MessageSquare className="h-14 w-14 mb-4 opacity-30 mx-auto" />
                <p className="text-sm font-medium">Seleccione un médico</p>
                <p className="text-xs mt-1 text-muted-foreground">para iniciar la conversación</p>
              </div>
            </div>
          ) : (
            <>
              {/* Header del chat */}
              <div className="flex items-center justify-between px-4 py-3 glass-header">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 dark:bg-primary/20">
                    <span className="text-sm font-bold text-primary">
                      {contactoSeleccionado.nombre_completo?.charAt(0)?.toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{contactoSeleccionado.nombre_completo}</p>
                    {contactoSeleccionado.especialidad && (
                      <p className="text-xs text-muted-foreground">{contactoSeleccionado.especialidad}</p>
                    )}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={eliminarChat}
                  className="text-muted-foreground hover:text-red-500 hover:bg-red-500/10 transition-colors"
                  title="Eliminar Chat"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              {/* Mensajes */}
              <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-2 chat-pattern custom-scrollbar">
                {cargandoMensajes ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                ) : mensajes.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                    <div className="bg-card/80 backdrop-blur-sm rounded-2xl p-6 text-center">
                      <MessageSquare className="h-10 w-10 mb-2 opacity-30 mx-auto" />
                      <p className="text-sm">¡Inicie la conversación!</p>
                    </div>
                  </div>
                ) : (
                  mensajes.map((m, index) => {
                    const esMio = m.remitente_id === user?.id;
                    const mostrarHora = index === 0 ||
                      (mensajes[index - 1] &&
                        format(new Date(m.creado_en), "dd/MM") !== format(new Date(mensajes[index - 1].creado_en), "dd/MM"));

                    return (
                      <div key={m.id}>
                        {mostrarHora && (
                          <div className="flex justify-center my-3">
                            <span className="text-[10px] text-muted-foreground bg-card/80 backdrop-blur-sm px-3 py-1 rounded-full shadow-sm">
                              {format(new Date(m.creado_en), "dd/MM/yyyy")}
                            </span>
                          </div>
                        )}
                        <div className={`flex ${esMio ? "justify-end" : "justify-start"} animate-message-in`}>
                          <div
                            className={`max-w-[70%] px-3.5 py-2 shadow-sm ${
                              esMio
                                ? "bg-primary text-primary-foreground rounded-2xl rounded-br-md"
                                : "bg-card dark:bg-muted rounded-2xl rounded-bl-md border border-border/30"
                            }`}
                          >
                            <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">{m.contenido}</p>
                            <div className={`flex items-center justify-end gap-1 mt-0.5 ${
                              esMio ? "text-primary-foreground/50" : "text-muted-foreground"
                            }`}>
                              <span className="text-[10px]">
                                {m.creado_en ? format(new Date(m.creado_en), "HH:mm") : ""}
                              </span>
                              {esMio && (
                                <CheckCheck className={`h-3 w-3 ${m.leido ? "text-sky-300" : ""}`} />
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Input de mensaje estilo Telegram */}
              <div className="p-3 border-t border-border/50 bg-card">
                <form onSubmit={enviarMensaje} className="flex items-center gap-2">
                  <Input
                    value={nuevoMensaje}
                    onChange={(e) => setNuevoMensaje(e.target.value)}
                    placeholder="Escriba un mensaje..."
                    className="flex-1 rounded-full bg-muted/50 border-0 px-4 focus-visible:ring-1"
                    disabled={enviando}
                  />
                  <Button
                    type="submit"
                    size="icon"
                    disabled={enviando || !nuevoMensaje.trim()}
                    className="rounded-full h-10 w-10 shrink-0 clinical-gradient border-0 shadow-md hover:shadow-lg transition-shadow"
                  >
                    {enviando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  </Button>
                </form>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
