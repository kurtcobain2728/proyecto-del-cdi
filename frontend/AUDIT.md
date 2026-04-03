# AUDIT.md — Panel Clínico

## Estructura de Carpetas

```
src/
├── components/
│   ├── BarraSidebar.tsx        # Sidebar dinámico según rol (Admin/Médico)
│   ├── LayoutPrincipal.tsx     # Layout global con header y sidebar
│   ├── RutaProtegida.tsx       # Wrapper de ruta protegida (auth + rol)
│   ├── NavLink.tsx             # Componente NavLink para enlaces activos
│   └── ui/                    # Componentes shadcn/ui
├── contexts/
│   └── AuthContext.tsx         # Proveedor global de autenticación y datos del usuario
├── integrations/
│   └── supabase/
│       ├── client.ts           # Cliente Supabase configurado
│       └── types.ts            # Tipos auto-generados del esquema
├── pages/
│   ├── Login.tsx               # Página de inicio de sesión (email/password)
│   ├── NotFound.tsx            # Página 404
│   ├── admin/
│   │   ├── AdminDashboard.tsx  # Dashboard con métricas generales (pacientes, citas, médicos)
│   │   ├── AdminUsuarios.tsx   # CRUD de usuarios con búsqueda y edición
│   │   ├── AdminCitas.tsx      # Gestión de citas: crear, confirmar, cancelar
│   │   ├── AdminReportes.tsx   # Gráficas (PieChart citas por estado, BarChart revisiones por mes)
│   │   ├── AdminComunicaciones.tsx # Envío de mensajes a médicos
│   │   └── AdminPerfil.tsx     # Edición del perfil del administrador
│   └── doctor/
│       ├── DoctorDashboard.tsx  # Cola de citas del día para el médico
│       ├── DoctorPacientes.tsx  # Búsqueda de pacientes, historial clínico, nueva revisión médica
│       ├── DoctorCalendario.tsx # Agenda personal con aceptar/rechazar citas
│       ├── DoctorMensajes.tsx   # Bandeja de entrada con suscripción en tiempo real
│       └── DoctorPerfil.tsx     # Edición del perfil del médico
├── App.tsx                     # Enrutamiento principal con rutas protegidas por rol
├── main.tsx                    # Punto de entrada
└── index.css                   # Sistema de diseño (tokens clínicos, animaciones)
```

## Tablas Supabase

| Tabla              | Propósito                                        |
|--------------------|--------------------------------------------------|
| `roles`            | Catálogo de roles (1=Admin, 2=Médico)            |
| `usuarios`         | Datos de usuarios del sistema, vinculados a auth  |
| `pacientes`        | Registro de pacientes de la clínica               |
| `citas`            | Citas médicas con estado (Pendiente/Confirmada/Cancelada) |
| `revisiones_medicas` | Historial clínico de revisiones por paciente    |
| `mensajes`         | Sistema de mensajería interna                     |

## Integración de Autenticación y RLS

### Autenticación
- **AuthContext** escucha `onAuthStateChange` y carga datos del usuario desde la tabla `usuarios` (incluyendo `rol_id`).
- **RutaProtegida** verifica sesión activa y `rol_id` antes de renderizar cualquier vista.
- El login usa `supabase.auth.signInWithPassword()` y redirige según el rol.

### Row-Level Security (RLS)
- **pacientes**: Lectura y actualización abiertas para autenticados. Eliminación solo admin (`es_admin()`).
- **citas**: Admin ve todas; médicos solo las propias (`medico_id = auth.uid()`). Creación abierta. Eliminación solo admin.
- **revisiones_medicas**: Lectura abierta. Inserción/edición por médico propio o admin. Eliminación solo admin.
- **usuarios**: Lectura abierta. Inserción solo admin. Edición propia o admin.
- **mensajes**: Inserción por remitente. Lectura por remitente o receptor. Actualización (marcar leído) por receptor.
- **Función `es_admin()`**: SECURITY DEFINER que verifica `rol_id = 1` sin recursión RLS.

### Trigger `handle_new_user()`
- Al registrar un usuario en `auth.users`, se auto-inserta en `public.usuarios` con datos de `raw_user_meta_data`.

## Notas de Seguridad
- No se almacenan claves privadas en el código.
- El anon key (publishable) se usa en el cliente Supabase.
- Las políticas RLS validan acceso a nivel de base de datos.
- No hay botón de registro público; los usuarios son creados por el admin.
