# Capilar & Ropa

Catálogo público y panel de administración para productos, inventario, ventas y facturas. La publicación se hace con GitHub + Vercel + Supabase, sin contenedores.

## Diagrama de flujo

### Recorrido del cliente

```mermaid
flowchart LR
    A[Cliente] --> B[Abre el catálogo]
    B --> C[Supabase entrega productos disponibles]
    C --> D[Busca o filtra]
    D --> E{Elige una vista}
    E --> F[Tarjetas con fotos]
    E --> G[Tabla de productos]
```

### Recorrido del administrador

```mermaid
flowchart TD
    A[Abre /admin] --> B[Ingresa correo y contraseña]
    B --> C[Supabase Auth valida la cuenta]
    C --> D{¿Tiene permiso de administrador?}
    D -->|No| E[Se muestra acceso denegado]
    D -->|Sí| F[Entra al panel y dashboard]
    F --> G[Registra producto y foto]
    G --> H[(Supabase guarda producto e imagen)]
    F --> I[Registra una venta]
    I --> J{¿Hay suficiente stock?}
    J -->|No| K[La venta se rechaza]
    J -->|Sí| L[Guarda venta y descuenta stock]
    L --> M[Consulta o imprime la factura]
    L --> N[(Supabase guarda la venta y el stock actualizado)]
```

## Cuerpo de la aplicación

### Catálogo público

- Portada visual de la tienda Capilar & Ropa.
- Productos disponibles con foto, nombre, categoría y precio.
- Búsqueda por nombre y filtro por categoría.
- Vista en tarjetas o tabla, adaptable a celular y computador.
- Solo muestra productos que tienen unidades en stock.

### Panel de administración (`/admin`)

- Inicio de sesión con correo y contraseña de Supabase Auth.
- Dashboard con cantidad de productos, unidades en stock, ventas, ingresos y alertas de bajo inventario.
- Formulario para registrar productos con nombre, categoría, precio, cantidad e imagen.
- Tabla de inventario con fotos y existencias.
- Registro de ventas con validación de stock en la interfaz y en la base de datos.
- Historial de ventas y facturas consultables e imprimibles.

### Dónde se guardan los datos

- **Supabase PostgreSQL:** productos, existencias, usuarios administradores y ventas.
- **Supabase Storage:** imágenes de productos.
- **Vercel:** publica la interfaz web.
- **GitHub:** guarda el código fuente del proyecto.

El control de acceso se aplica en Supabase mediante políticas de seguridad (RLS). La venta se registra en una función de base de datos que bloquea la fila del producto, valida las existencias y descuenta el stock en una sola operación.

### Archivos principales

| Archivo o carpeta | Contenido |
| --- | --- |
| `public/index.html` | Catálogo público |
| `public/admin.html` | Panel de administración |
| `public/app.js` y `public/admin.js` | Interacción del catálogo y del panel |
| `public/style.css` | Diseño adaptable |
| `supabase/migrations/` | Tablas, permisos, almacenamiento y lógica de ventas |
| `vercel.json` | Configuración de publicación en Vercel |
| `scripts/build-vercel.mjs` | Genera la configuración pública de Supabase durante la compilación |

## Publicación

1. Conecta el repositorio `ulnexus1102007-bit/capilar-y-ropa` a Vercel. La configuración de `vercel.json` publica los archivos estáticos de `public/`.
2. Crea un proyecto Supabase y aplica `supabase/migrations/20261130000000_initial_schema.sql` desde el SQL Editor, o enlaza el proyecto con Supabase CLI y ejecuta `supabase db push`.
3. En Vercel, define `SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY` como variables de entorno para Production, Preview y Development. También se admite `SUPABASE_ANON_KEY` si el proyecto usa las claves heredadas. No configures la `service_role` en el navegador ni en variables públicas.
4. Despliega en Vercel. El build genera `public/config.js` a partir de esas variables; ese archivo está ignorado por Git.
5. Crea el usuario administrador en Supabase Auth (correo y contraseña). Después, en SQL Editor, asígnale acceso ejecutando:

```sql
insert into public.admin_users (user_id)
select id from auth.users where email = 'correo-del-admin@ejemplo.com'
on conflict (user_id) do nothing;
```

El panel queda en `/admin`. La tienda pública muestra productos con stock disponible; el panel registra artículos, sube sus fotos al bucket público `productos`, registra ventas, descuenta el stock de forma atómica y permite consultar e imprimir facturas.

## Desarrollo local Java

También se conserva el modo local original. Requiere Java 17+ y Maven 3.6.3+:

```powershell
mvn spring-boot:run
```

Abre `http://localhost:8080`. Este modo usa H2 local; el despliegue estático de Vercel usa Supabase.
