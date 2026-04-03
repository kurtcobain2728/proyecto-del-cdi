# PLANIFICACIÓN BACKEND — CDI Guilberto Rodriguez

> Documento de auditoría frontend y planificación del backend API.

---

## A) Mejoras Futuras de UI/UX (Frontend)

### Alta Prioridad
- [ ] **Notificaciones push en tiempo real**: Implementar un centro de notificaciones con panel desplegable (citas nuevas, mensajes, alertas del sistema)
- [ ] **Búsqueda global**: Barra de búsqueda unificada para pacientes, citas, médicos y reportes desde cualquier vista
- [ ] **Dashboard personalizable**: Permitir arrastrar y reordenar widgets/tarjetas en el dashboard
- [ ] **Exportación de reportes**: Generar reportes en PDF y Excel (citas, revisiones, estadísticas)
- [ ] **Paginación y lazy loading**: Implementar paginación en tablas de pacientes, usuarios y citas para manejar grandes volúmenes de datos

### Media Prioridad
- [ ] **Agenda visual del médico**: Vista tipo Gantt o timeline para ver citas del día con bloques de tiempo
- [ ] **Historial de auditoría**: Registro visual de cambios (quién modificó qué y cuándo)
- [ ] **Adjuntar archivos en chat**: Permitir enviar imágenes, documentos PDF y archivos en el sistema de mensajería
- [ ] **Formularios dinámicos**: Configurar campos personalizados para revisiones médicas según la especialidad
- [ ] **Indicadores de estado en tiempo real**: Mostrar estado "en línea/fuera de línea" de usuarios en el chat
- [ ] **Vista de impresión de expediente clínico**: Formato de impresión optimizado del historial del paciente
- [ ] **Modo kiosko / check-in de pacientes**: Pantalla de auto-registro para pacientes en recepción

### Mejoras Estéticas
- [ ] **Animaciones de skeleton loading**: Reemplazar spinners con skeleton screens en todas las cargas
- [ ] **Onboarding tour**: Tutorial interactivo para nuevos usuarios del sistema
- [ ] **Accesibilidad (a11y)**: Mejorar soporte de lectores de pantalla, contraste, y navegación por teclado
- [ ] **Internacionalización (i18n)**: Soporte para múltiples idiomas
- [ ] **PWA**: Convertir la aplicación en Progressive Web App para uso offline y notificaciones push nativas

---

## B) Checklist de Backend Faltante (Node.js / Express)

Actualmente el frontend opera directamente contra Supabase vía el cliente JS. Para producción, se necesita una capa de backend intermedia.

### 1. Configuración del Proyecto Backend

- [ ] Inicializar proyecto Node.js con TypeScript
- [ ] Configurar Express con estructura MVC (controllers, services, routes, middlewares)
- [ ] Configurar variables de entorno (`.env`) con validación (zod o joi)
- [ ] Configurar conexión a Supabase/PostgreSQL desde el servidor
- [ ] Configurar logging estructurado (winston o pino)
- [ ] Configurar manejo centralizado de errores

### 2. Middleware de Seguridad

- [ ] **Autenticación JWT**: Middleware para validar tokens de Supabase Auth en cada request
- [ ] **Autorización por roles**: Middleware que verifique `rol_id` del usuario (admin=1, médico=2)
- [ ] **Rate Limiting**: Limitar requests por IP/usuario (express-rate-limit)
- [ ] **CORS**: Configurar orígenes permitidos (solo el dominio frontend)
- [ ] **Helmet.js**: Headers de seguridad HTTP
- [ ] **Validación de entrada**: Validar y sanitizar todos los inputs (zod, express-validator)
- [ ] **Protección CSRF**: Token CSRF para formularios sensibles
- [ ] **Content Security Policy (CSP)**: Configurar políticas de contenido

### 3. Endpoints API — Autenticación

- [ ] `POST /api/auth/login` — Login con validación servidor
- [ ] `POST /api/auth/logout` — Cerrar sesión (invalidar refresh tokens)
- [ ] `POST /api/auth/refresh` — Renovar access token
- [ ] `POST /api/auth/forgot-password` — Enviar email de recuperación
- [ ] `POST /api/auth/reset-password` — Restablecer contraseña con token

### 4. Endpoints API — Usuarios

- [ ] `GET /api/usuarios` — Listar usuarios (solo admin)
- [ ] `GET /api/usuarios/:id` — Obtener usuario por ID
- [ ] `POST /api/usuarios` — Crear usuario (solo admin, con hash de contraseña servidor-side)
- [ ] `PUT /api/usuarios/:id` — Actualizar usuario
- [ ] `PATCH /api/usuarios/:id/estado` — Habilitar/inhabilitar usuario (solo admin)
- [ ] `DELETE /api/usuarios/:id` — Eliminar usuario y datos auth (solo admin)
- [ ] `PUT /api/usuarios/:id/perfil` — Actualizar perfil propio

### 5. Endpoints API — Pacientes

- [ ] `GET /api/pacientes` — Listar pacientes (con paginación y búsqueda)
- [ ] `GET /api/pacientes/:id` — Obtener paciente con historial completo
- [ ] `POST /api/pacientes` — Registrar nuevo paciente (validaciones de cédula, duplicados)
- [ ] `PUT /api/pacientes/:id` — Actualizar datos del paciente
- [ ] `DELETE /api/pacientes/:id` — Eliminar paciente (soft delete)
- [ ] `GET /api/pacientes/:id/expediente` — Obtener expediente completo (historial, alergias, medicación, signos vitales)

### 6. Endpoints API — Citas

- [ ] `GET /api/citas` — Listar citas (filtros por fecha, estado, médico)
- [ ] `GET /api/citas/:id` — Obtener detalle de cita
- [ ] `POST /api/citas` — Crear cita (validar disponibilidad del médico, conflictos de horario)
- [ ] `PUT /api/citas/:id` — Actualizar cita
- [ ] `PATCH /api/citas/:id/estado` — Cambiar estado (Pendiente → Confirmada / Cancelada)
- [ ] `DELETE /api/citas/:id` — Eliminar cita
- [ ] `GET /api/citas/calendario/:medicoId` — Citas por médico para calendario

### 7. Endpoints API — Revisiones Médicas

- [ ] `GET /api/revisiones` — Listar revisiones (paginadas)
- [ ] `POST /api/revisiones` — Crear revisión médica (solo médicos)
- [ ] `POST /api/revisiones/:id/signos-vitales` — Registrar signos vitales
- [ ] `GET /api/revisiones/paciente/:pacienteId` — Historial por paciente

### 8. Endpoints API — Mensajería

- [ ] `GET /api/mensajes/conversacion/:contactoId` — Obtener mensajes de conversación
- [ ] `POST /api/mensajes` — Enviar mensaje (sanitizar contenido)
- [ ] `PATCH /api/mensajes/leer/:contactoId` — Marcar mensajes como leídos
- [ ] `DELETE /api/mensajes/conversacion/:contactoId` — Eliminar conversación

### 9. Endpoints API — Reportes

- [ ] `GET /api/reportes/dashboard` — Datos agregados del dashboard
- [ ] `GET /api/reportes/citas-por-estado` — Distribución de citas
- [ ] `GET /api/reportes/consultas-por-mes` — Tendencia mensual
- [ ] `GET /api/reportes/diagnosticos-frecuentes` — Top diagnósticos
- [ ] `GET /api/reportes/exportar/:tipo` — Exportar reporte (PDF/Excel)

### 10. Endpoints API — Expediente Clínico

- [ ] `GET /api/expediente/:pacienteId/alergias` — Listar alergias
- [ ] `POST /api/expediente/:pacienteId/alergias` — Agregar alergia
- [ ] `DELETE /api/expediente/alergias/:id` — Eliminar alergia
- [ ] `GET /api/expediente/:pacienteId/antecedentes` — Listar antecedentes
- [ ] `POST /api/expediente/:pacienteId/antecedentes` — Agregar antecedente
- [ ] `GET /api/expediente/:pacienteId/medicacion` — Medicación permanente
- [ ] `POST /api/expediente/:pacienteId/medicacion` — Agregar medicación
- [ ] `GET /api/expediente/:pacienteId/recetas` — Listar recetas
- [ ] `POST /api/expediente/:pacienteId/recetas` — Crear receta

### 11. Lógica de Servidor

- [ ] **Validación de conflictos de horario**: No permitir dos citas para el mismo médico en el mismo horario
- [ ] **Validación de duplicados**: Verificar cédula de paciente no duplicada al registrar
- [ ] **Cálculos de dashboard**: Procesar métricas en el servidor en vez del cliente
- [ ] **Sanitización de HTML/XSS**: Limpiar todo input de texto antes de almacenar
- [ ] **Paginación consistente**: Implementar cursor-based o offset pagination en todas las listas

### 12. Tareas Programadas (Cron Jobs)

- [ ] **Recordatorios de citas**: Enviar notificación/email 24h antes de la cita
- [ ] **Limpieza de sesiones**: Eliminar tokens expirados periódicamente
- [ ] **Backup automático**: Respaldo programado de la base de datos
- [ ] **Alertas de medicación**: Notificar sobre medicaciones próximas a vencer
- [ ] **Reportes automáticos**: Generar reportes semanales/mensuales

### 13. Almacenamiento y Archivos

- [ ] Configurar Supabase Storage para documentos clínicos
- [ ] Endpoint de subida de archivos con validación de tipo y tamaño
- [ ] Generación de PDFs para recetas médicas
- [ ] Generación de PDFs para reportes estadísticos

### 14. Monitoreo y Observabilidad

- [ ] Configurar health check endpoint (`/api/health`)
- [ ] Logging de requests con información de auditoría
- [ ] Métricas de rendimiento (response times, error rates)
- [ ] Alertas automáticas por errores críticos
- [ ] Configurar Sentry o similar para error tracking

### 15. Despliegue y DevOps

- [ ] Dockerfile para el backend
- [ ] Docker Compose para desarrollo local (backend + DB)
- [ ] Pipeline CI/CD (GitHub Actions)
- [ ] Variables de entorno por ambiente (dev, staging, prod)
- [ ] Configurar dominio y certificados SSL
- [ ] Configurar reverse proxy (nginx)
