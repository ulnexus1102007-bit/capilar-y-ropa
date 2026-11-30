package com.capilaryropa.inventario.service;

import com.capilaryropa.inventario.model.Producto;
import com.capilaryropa.inventario.model.Venta;
import com.capilaryropa.inventario.repository.ProductoRepository;
import com.capilaryropa.inventario.repository.VentaRepository;
import java.math.BigDecimal;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class VentaService {
    private final ProductoRepository productos;
    private final VentaRepository ventas;

    public VentaService(ProductoRepository productos, VentaRepository ventas) {
        this.productos = productos;
        this.ventas = ventas;
    }

    @Transactional
    public Venta registrar(Long productoId, Integer cantidad) {
        if (cantidad == null || cantidad < 1) {
            throw new IllegalArgumentException("La cantidad debe ser al menos 1.");
        }

        Producto producto = productos.buscarParaVenta(productoId)
                .orElseThrow(() -> new IllegalArgumentException("El producto seleccionado ya no está disponible."));
        if (producto.getStock() < cantidad) {
            throw new IllegalArgumentException("No hay suficiente stock. Disponible: " + producto.getStock() + ".");
        }

        BigDecimal precio = producto.getPrecio();
        Venta venta = new Venta();
        venta.setProducto(producto);
        venta.setCantidad(cantidad);
        venta.setPrecioUnitario(precio);
        venta.setTotal(precio.multiply(BigDecimal.valueOf(cantidad)));

        producto.setStock(producto.getStock() - cantidad);
        return ventas.save(venta);
    }
}
