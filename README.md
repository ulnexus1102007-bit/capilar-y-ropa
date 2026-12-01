# Capilar y Ropa — Control de inventario

Aplicación web en Java con una vitrina pública de productos y un área privada de administración. La vitrina tiene búsqueda, filtro por categoría, vista de tarjetas y tabla. El administrador consulta el panel, registra productos y ventas, y ve/imprime una factura por venta. Cada venta revisa el stock disponible con bloqueo transaccional y descuenta las unidades; el historial y las facturas se guardan en una base de datos H2 local persistente, dentro de `data/`.

## Requisitos

- Java 17 o superior
- Maven 3.6.3 o superior

## Ejecutar

Desde esta carpeta, en PowerShell:

```powershell
mvn spring-boot:run
```

Después abre <http://localhost:8080> para ver el catálogo público. El panel privado del administrador está en <http://localhost:8080/admin>.

El acceso inicial es `admin` con contraseña `Admin123!`. Antes de usarlo fuera de tu computadora, define credenciales propias en PowerShell y vuelve a iniciar la aplicación:

```powershell
$env:APP_USER = "tu_usuario"
$env:APP_PASSWORD = "tu_contraseña"
mvn spring-boot:run
```

Los datos se mantienen al cerrar la aplicación y se guardan en `data/inventario.mv.db`.

## Desplegar en Vercel

El archivo `Dockerfile.vercel` empaqueta la aplicación Java para Vercel. Configura `SUPABASE_DB_URL` con la cadena PostgreSQL de Supabase, `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` para guardar las fotos en Supabase Storage. El bucket público `productos` se crea al iniciar si todavía no existe. Define `APP_USER` y `APP_PASSWORD` con credenciales propias antes del despliegue. Guarda las claves únicamente como variables de entorno privadas en Vercel.

Desde esta carpeta, con Vercel CLI autenticado y el proyecto enlazado:

```powershell
vercel deploy --prod
```

En producción, PostgreSQL y las sesiones JDBC conservan el inventario, las ventas y el inicio de sesión entre instancias. Las fotos se guardan en Storage y cada producto conserva la URL de su imagen.
