# Capilar & Ropa

Catálogo público y panel de administración para productos, inventario, ventas y facturas. La publicación se hace con GitHub + Vercel + Supabase, sin contenedores.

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
