package com.capilaryropa.inventario.controller;

import com.capilaryropa.inventario.model.Producto;
import com.capilaryropa.inventario.repository.ProductoRepository;
import jakarta.validation.Valid;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
public class ProductoController {
    private final ProductoRepository productos;

    public ProductoController(ProductoRepository productos) {
        this.productos = productos;
    }

    @GetMapping("/")
    public String inicio() {
        return "redirect:/admin";
    }

    @GetMapping("/login")
    public String login() {
        return "login";
    }

    @GetMapping("/productos")
    public String listar(Model model) {
        model.addAttribute("producto", new Producto());
        model.addAttribute("productos", productos.findAll());
        return "productos";
    }

    @PostMapping("/productos")
    public String guardar(@Valid Producto producto, BindingResult errores, Model model,
                          RedirectAttributes redirectAttributes) {
        if (errores.hasErrors()) {
            model.addAttribute("productos", productos.findAll());
            return "productos";
        }
        productos.save(producto);
        redirectAttributes.addFlashAttribute("mensaje", "Producto guardado correctamente.");
        return "redirect:/productos";
    }
}
