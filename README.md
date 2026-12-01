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
