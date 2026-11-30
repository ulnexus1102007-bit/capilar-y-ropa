package com.capilaryropa.inventario.controller;

import com.capilaryropa.inventario.model.Producto;
import com.capilaryropa.inventario.repository.ProductoRepository;
import com.capilaryropa.inventario.repository.VentaRepository;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class AdminController {
    private final ProductoRepository productos;
    private final VentaRepository ventas;

    public AdminController(ProductoRepository productos, VentaRepository ventas) {
        this.productos = productos;
        this.ventas = ventas;
    }

    @GetMapping("/admin")
    public String dashboard(Model model) {
        List<Producto> inventario = productos.findAll();
        int unidadesEnStock = inventario.stream().mapToInt(Producto::getStock).sum();
        model.addAttribute("totalProductos", inventario.size());
        model.addAttribute("unidadesEnStock", unidadesEnStock);
        model.addAttribute("totalVentas", ventas.count());
        BigDecimal ingresos = ventas.sumarTotalVentas();
        model.addAttribute("ingresos", ingresos == null ? BigDecimal.ZERO : ingresos);
        model.addAttribute("stockBajo", productos.findByStockLessThanEqualOrderByStockAscNombreAsc(5));
        model.addAttribute("ventasRecientes", ventas.findAllConProducto().stream().limit(5).toList());
        return "admin";
    }
}
