# Car Traders

Marketplace seguro de vehículos para Costa Rica. Car Traders conecta la compra, venta, inspección, financiamiento y gestión administrativa de vehículos usados en una sola experiencia web.

La plataforma está pensada para que la información de cada vehículo pase por una revisión antes de publicarse. Los documentos sensibles permanecen privados y el contacto comercial se centraliza en Car Traders.

## Estado del proyecto

- Catálogo público de vehículos usados con búsqueda, filtros, ordenamiento y vista detallada.
- Flujo autenticado para publicar vehículos.
- Revisión administrativa obligatoria antes de mostrar un vehículo en el catálogo.
- Documentos privados de aprobación para la persona propietaria y el equipo administrador.
- Registro independiente de talleres y dashboard para mecánicos autorizados.
- Reportes de inspección vinculados a vehículos y exportables a PDF.
- Solicitudes de financiamiento para Costa Rica con consentimiento de consulta crediticia y documentos de respaldo.
- Dashboard administrativo para vehículos, talleres, financiamientos, comentarios, etapas y auditoría.
- Configuración administrable de correo, teléfono y WhatsApp.
- Chat directo de WhatsApp mediante enlace `wa.me` e ícono flotante.
- Paquetes de promoción Gold, Platinum y Black preparados como solicitudes de pago.
- PayPal y Google Pay pendientes de activación productiva. El formulario no captura dinero mientras la pasarela no esté configurada.

## Funcionalidades principales

### Comprar vehículos

La ruta `/vehiculos` muestra únicamente vehículos aprobados y publicados. El catálogo permite filtrar por marca, modelo, tipo de carrocería, combustible, transmisión, ubicación y rango de precio. El ordenamiento da prioridad a las promociones activas cuando corresponde.

Cada vehículo tiene una página propia en `/vehiculos/:id` con:

- Galería de fotografías.
- Marca, modelo, año y kilometraje.
- Cilindrada del motor.
- Color, combustible, transmisión y tipo de carrocería.
- Precio en colones.
- Ubicación y descripción.
- Estado de publicación.
- Información de inspección cuando existe.
- Acciones para solicitar financiamiento o coordinar contacto.

Los datos personales de quien publica el vehículo no se muestran en la ficha pública. La venta se gestiona a través de Car Traders.

### Vender un vehículo

La ruta `/vender` requiere iniciar sesión. El formulario solicita la información del vehículo, fotografías y los datos privados de contacto de la persona propietaria.

Los campos incluyen:

- Marca, modelo y año.
- Kilometraje y cilindrada del motor.
- Color, combustible, transmisión y tipo de carrocería.
- Ubicación, precio y descripción.
- Fotografías del vehículo.
- Video opcional.
- Tipo de propietario: persona física o persona jurídica.
- Teléfono principal y teléfono secundario opcional.
- Fotografía de la cédula.
- Documento de Dekra.
- Personería jurídica cuando corresponda.

Después del envío, el vehículo queda en estado `pendiente_aprobacion`. No aparece en el catálogo público hasta que un administrador lo aprueba.

El propietario puede consultar sus publicaciones y el estado de los documentos en `/mis-vehiculos`. Los documentos de aprobación no forman parte del catálogo ni de la página pública del vehículo.

### Verificación administrativa

El dashboard de `/admin` permite revisar tres tipos de solicitudes:

- Vehículos.
- Talleres.
- Solicitudes de crédito.

Cada revisión puede avanzar por estas etapas:

1. `recibido`
2. `revision_inicial`
3. `validacion`
4. `decision_final`

Los estados disponibles son:

- `pendiente`
- `aprobado`
- `rechazado`
- `requiere_informacion`

El administrador puede agregar comentarios, registrar la decisión y consultar el historial. La aprobación de un vehículo valida que estén presentes los documentos obligatorios antes de cambiar el estado a `publicado`.

El acceso administrativo está restringido a usuarios con rol `admin` y a la cuenta administrativa autorizada del proyecto: `diegommacr@gmail.com`.

### Talleres e inspecciones

El registro de talleres está separado del resto del marketplace en `/talleres/registro`. Un taller puede proporcionar:

- Nombre del taller.
- Nombre de contacto.
- Teléfono y correo.
- Ubicación.
- Coordenadas para el mapa.
- Fotografía.
- Descripción del servicio.
- Disponibilidad para recibir citas.

La ruta `/talleres` muestra los talleres disponibles. Los usuarios autorizados pueden seleccionar horarios y reservar citas para revisar un vehículo.

El dashboard de talleres está en `/talleres/dashboard`. Solo pueden crear o editar inspecciones los usuarios autorizados como taller y los administradores.

Los reportes de inspección pueden vincularse a una publicación e incluyen:

- Identificación del vehículo.
- VIN, placa y kilometraje.
- Fecha de inspección.
- Nombre del mecánico.
- Dictamen general.
- Lista de comprobación.
- Notas técnicas.
- Evidencia fotográfica.

El informe puede descargarse en PDF mediante `jsPDF`.

### Financiamiento

La ruta `/credito` permite iniciar una solicitud de financiamiento relacionada con un vehículo. El formulario contempla:

- Nombre completo y número de identificación.
- Teléfono y correo.
- Tipo de empleo.
- Patrono o actividad económica.
- Ingreso mensual.
- Monto solicitado.
- Plazo en meses.
- Consentimiento para consulta crediticia.
- Formulario SUGEF firmado.
- Cédula.
- Orden patronal o comprobante de ingresos, según corresponda.

Las solicitudes pasan por estados administrativos y sus documentos se mantienen privados.

### Promociones

Después de enviar correctamente un vehículo y sus documentos, la persona propietaria puede seleccionar un paquete opcional:

| Paquete | Precio | Beneficio preparado |
| --- | ---: | --- |
| Gold | US$20 | Mayor visibilidad en el catálogo. Puede incluir video promocional cuando la publicación esté aprobada y el pago confirmado. |
| Platinum | US$30 | Prioridad sobre publicaciones estándar dentro del catálogo. |
| Black | US$50 | Presencia destacada en la portada y prioridad máxima preparada. |

Actualmente la selección se guarda como una orden `pendiente`. Ningún vehículo se marca como destacado mientras el pago no se capture y confirme en el servidor.

Consulta [`PAYPAL_ACTIVATION.md`](./PAYPAL_ACTIVATION.md) para el flujo requerido de PayPal, webhooks, credenciales y pruebas de Sandbox.

## Arquitectura técnica

Car Traders usa una aplicación full-stack con frontend React y backend Express.

| Capa | Tecnología |
| --- | --- |
| Frontend | React 19, Vite, TypeScript |
| Estilos | Tailwind CSS 4, componentes Radix UI |
| Navegación | Wouter |
| Estado y datos | TanStack React Query y tRPC 11 |
| Backend | Express 4, Node.js, TypeScript |
| Base de datos | MySQL/TiDB con Drizzle ORM |
| Validación | Zod y React Hook Form |
| Archivos | Almacenamiento S3 mediante referencias de archivo |
| Mapas | Google Maps mediante el componente de mapas del proyecto |
| PDFs | jsPDF |
| Autenticación | OAuth configurado para acceso con Google, correo y proveedores disponibles |
| Pruebas | Vitest y Playwright |
| Despliegue | Webdev de Manus con dominio personalizado |

El backend expone sus procedimientos bajo `/api/trpc`. Los tipos de entrada y salida se comparten entre cliente y servidor a través de tRPC.

## Estructura del repositorio

```text
client/
  src/
    components/       Componentes reutilizables y controles de interfaz
    pages/            Vistas públicas, dashboards y formularios
    contexts/         Contextos globales, incluido el tema
    hooks/            Hooks de React
    lib/              Cliente tRPC y utilidades
    App.tsx           Rutas principales de la aplicación
    index.css         Tokens y estilos globales

drizzle/
  schema.ts           Tablas y tipos de la base de datos
  relations.ts        Relaciones Drizzle
  migrations/         Migraciones generadas

server/
  db.ts               Consultas y operaciones persistentes
  routers.ts          Procedimientos tRPC
  storage.ts          Operaciones de almacenamiento
  _core/              Integración de servidor, OAuth, contexto y runtime

shared/
  Tipos y utilidades compartidos entre cliente y servidor

e2e/
  Pruebas Playwright de navegación, responsive y layout

PAYPAL_ACTIVATION.md  Guía para activar pagos reales
WHATSAPP_CHAT.md       Documentación del chat directo de WhatsApp
LOGO_REVIEW.md         Validación del logotipo responsive
todo.md                Registro de funcionalidades y tareas del proyecto
```

## Modelo de datos

Las tablas principales están definidas en `drizzle/schema.ts`:

- `users`: identidad, correo, método de inicio de sesión y rol.
- `vehicles`: información del vehículo, medios, documentos privados, estado y promoción.
- `inspectionReports`: reportes técnicos con checklist, dictamen y fotografías.
- `workshops`: perfiles de talleres, ubicación y disponibilidad.
- `workshopAvailability`: horarios habilitados por taller.
- `appointments`: citas de inspección y sus estados.
- `notifications`: notificaciones de citas, inspecciones, crédito y promociones.
- `creditApplications`: solicitudes de financiamiento y documentos asociados.
- `promotionOrders`: paquete elegido, precio, proveedor y estado de pago.
- `adminReviews`: estado y etapa de cada revisión administrativa.
- `adminReviewComments`: comentarios y eventos de auditoría.
- `contactSettings`: correo, teléfono y WhatsApp públicos administrables.

Las URLs de archivos se almacenan como referencias. Los bytes no se guardan dentro de las tablas de negocio.

## Seguridad y privacidad

La plataforma aplica estas reglas:

- Se requiere autenticación para publicar vehículos, consultar el área privada y usar dashboards.
- La publicación pública depende de una aprobación administrativa.
- La cédula, Dekra, personería, SUGEF y comprobantes de ingresos se manejan como documentos privados.
- El correo y los teléfonos de quien publica no aparecen en el catálogo.
- Los procedimientos administrativos están protegidos en el servidor por rol.
- El propietario solo puede consultar los documentos de sus propios vehículos.
- Los archivos se validan antes de registrarse.
- PayPal no puede activar una promoción desde el navegador. La activación depende de la captura confirmada y de un webhook validado.
- El chat actual de WhatsApp abre una conversación mediante `wa.me` y no almacena el contenido de los mensajes.
- Las credenciales y secretos deben vivir en variables de entorno o en el gestor de secretos del entorno. No deben entrar al repositorio.

## Requisitos

- Node.js compatible con el runtime del proyecto.
- pnpm 10.
- MySQL o TiDB accesible mediante `DATABASE_URL`.
- Variables de entorno de autenticación y runtime.
- Credenciales del almacenamiento para archivos cuando se ejecute fuera del entorno administrado.

## Instalación local

```bash
git clone <URL_DEL_REPOSITORIO>
cd autoseguro-cr
pnpm install
pnpm db:push
pnpm dev
```

La aplicación de desarrollo inicia el servidor en el puerto `3000` salvo que el entorno indique otro valor.

## Variables de entorno

El runtime administrado proporciona varias variables. Para un entorno local, configura como mínimo:

```bash
DATABASE_URL=mysql://usuario:password@host:3306/base_de_datos
JWT_SECRET=un_secreto_largo_y_aleatorio
VITE_APP_ID=identificador_de_la_aplicacion
OAUTH_SERVER_URL=https://api.manus.im
OWNER_OPEN_ID=identificador_del_propietario
OWNER_NAME=Nombre del propietario
BUILT_IN_FORGE_API_URL=https://...
BUILT_IN_FORGE_API_KEY=...
VITE_FRONTEND_FORGE_API_URL=https://...
VITE_FRONTEND_FORGE_API_KEY=...
```

No copies secretos reales en `.env`, el README, capturas ni commits. En producción, usa el administrador de secretos del proveedor.

Para activar pagos cuando exista una cuenta Business, agrega las credenciales únicamente del lado servidor:

```bash
PAYPAL_CLIENT_ID=...
PAYPAL_CLIENT_SECRET=...
PAYPAL_WEBHOOK_ID=...
PAYPAL_ENVIRONMENT=sandbox
```

Los nombres finales deben coincidir con la implementación de la pasarela al momento de activarla. Primero se debe validar el flujo en Sandbox.

## Comandos disponibles

```bash
pnpm dev       # Servidor de desarrollo con recarga
pnpm build     # Compilación de frontend y backend
pnpm start     # Ejecutar la compilación de producción
pnpm check     # Verificar tipos TypeScript
pnpm test      # Ejecutar pruebas Vitest
pnpm format    # Formatear archivos con Prettier
pnpm db:push   # Generar y aplicar migraciones Drizzle
```

Para ejecutar la prueba de layout del logo:

```bash
node e2e/logo-layout-check.mjs
```

Para comprobar el menú móvil:

```bash
node e2e/mobile-header-check.mjs
```

## Pruebas

La suite cubre contratos, autenticación, roles, visibilidad pública, privacidad de documentos, aprobación de vehículos, talleres, citas, promociones, WhatsApp, reportes PDF y dashboards.

Las pruebas de servidor y lógica compartida se ejecutan con Vitest:

```bash
pnpm test
```

Las comprobaciones E2E requieren una aplicación disponible y un navegador Playwright configurado. Las pruebas de layout verifican dimensiones, visibilidad y comportamiento responsive sin exponer documentos privados.

## Rutas de la aplicación

| Ruta | Acceso | Uso |
| --- | --- | --- |
| `/` | Público | Portada y búsqueda principal |
| `/vehiculos` | Público | Catálogo de vehículos aprobados |
| `/vehiculos/:id` | Público | Detalle y galería de un vehículo |
| `/vender` | Autenticado | Publicar un vehículo |
| `/mis-vehiculos` | Autenticado | Consultar publicaciones propias y documentos privados |
| `/inspecciones` | Público | Información y reportes de inspección |
| `/talleres` | Público | Directorio de talleres |
| `/talleres/registro` | Autenticado | Registrar un taller |
| `/talleres/dashboard` | Taller autorizado o admin | Gestionar inspecciones y citas |
| `/credito` | Autenticado | Solicitar financiamiento |
| `/admin` | Admin | Moderar solicitudes y administrar contacto |

## Configuración de contacto y WhatsApp

El administrador puede actualizar el correo, teléfono y número de WhatsApp desde el panel. La cabecera, el pie de página, los botones de contacto y el ícono flotante usan esos valores.

La integración actual es un enlace directo a WhatsApp. No requiere API de Meta ni guarda mensajes. Para automatización futura se necesitará WhatsApp Business Platform, credenciales de Meta, webhook verificado y consentimiento para mensajes.

Consulta [`WHATSAPP_CHAT.md`](./WHATSAPP_CHAT.md) para más detalles.

## Despliegue

El proyecto está preparado para despliegue en el entorno Webdev del proyecto. Antes de publicar una versión:

1. Ejecuta `pnpm check`.
2. Ejecuta `pnpm test`.
3. Ejecuta `pnpm build`.
4. Verifica que las migraciones de base de datos estén aplicadas.
5. Comprueba que no existan secretos en los archivos versionados.
6. Revisa el flujo de aprobación y la visibilidad pública de vehículos.
7. Verifica el menú móvil, el logo y el enlace de WhatsApp.
8. Si hay pagos activos, prueba creación, aprobación, captura, cancelación y webhook inválido en Sandbox.

El dominio productivo configurado para el proyecto es `cartraderscr.com` y su versión `www`.

## Activación futura de pagos

La activación real de PayPal requiere una cuenta PayPal Business, credenciales Sandbox, una cuenta compradora de pruebas, endpoints seguros para crear y capturar órdenes, y validación de firma de webhooks.

Google Pay no debe integrarse como un formulario aislado. Requiere una pasarela compatible, configuración de comerciante, dominio validado y pruebas de tokenización. La opción debe activarse junto con un procesador que confirme el pago en servidor.

Hasta completar esos pasos, los paquetes de promoción permanecen en modo preparado y no generan cobros.

## Licencia

El proyecto declara licencia MIT en `package.json`. Revisa las obligaciones de las dependencias de terceros antes de redistribuir una instancia comercial.
