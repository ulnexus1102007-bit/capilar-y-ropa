package com.capilaryropa.inventario.controller;

import com.capilaryropa.inventario.repository.ProductoRepository;
import com.capilaryropa.inventario.repository.VentaRepository;
import com.capilaryropa.inventario.service.VentaService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
public class VentaController {
    private final ProductoRepository productos;
    private final VentaRepository ventas;
    private final VentaService ventaService;

    public VentaController(ProductoRepository productos, VentaRepository ventas, VentaService ventaService) {
        this.productos = productos;
        this.ventas = ventas;
        this.ventaService = ventaService;
    }

    @GetMapping("/ventas")
    public String listar(Model model) {
        model.addAttribute("productos", productos.findByStockGreaterThanOrderByNombreAsc(0));
        model.addAttribute("ventas", ventas.findAllConProducto());
        return "ventas";
    }

    @PostMapping("/ventas")
    public String registrar(@RequestParam Long productoId, @RequestParam Integer cantidad,
                            RedirectAttributes redirectAttributes) {
        try {
            ventaService.registrar(productoId, cantidad);
            redirectAttributes.addFlashAttribute("mensaje", "Venta registrada y stock actualizado.");
        } catch (IllegalArgumentException error) {
            redirectAttributes.addFlashAttribute("error", error.getMessage());
        }
        return "redirect:/ventas";
    }

    @GetMapping("/ventas/{id}/factura")
    public String factura(@PathVariable Long id, Model model) {
        var venta = ventas.findConProductoById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        model.addAttribute("venta", venta);
        return "factura";
    }
}
