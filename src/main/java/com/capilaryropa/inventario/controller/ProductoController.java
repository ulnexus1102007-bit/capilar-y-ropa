package com.capilaryropa.inventario.controller;

import com.capilaryropa.inventario.model.Producto;
import com.capilaryropa.inventario.repository.ProductoRepository;
import com.capilaryropa.inventario.service.ImagenStorageService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Locale;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
public class ProductoController {
    private final ProductoRepository productos;
    private final ImagenStorageService imagenes;

    public ProductoController(ProductoRepository productos, ImagenStorageService imagenes) {
        this.productos = productos;
        this.imagenes = imagenes;
    }

    @GetMapping("/")
    public String inicio() {
        return "redirect:/catalogo";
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

    @GetMapping("/catalogo")
    public String catalogo(@RequestParam(defaultValue = "") String busqueda,
                           @RequestParam(defaultValue = "") String categoria, Model model) {
        List<Producto> disponibles = productos.findByStockGreaterThanOrderByNombreAsc(0);
        List<String> categorias = disponibles.stream().map(Producto::getCategoria).distinct()
                .sorted(String.CASE_INSENSITIVE_ORDER).toList();
        String termino = busqueda.trim().toLowerCase(Locale.ROOT);
        List<Producto> filtrados = disponibles.stream()
                .filter(producto -> categoria.isBlank() || producto.getCategoria().equalsIgnoreCase(categoria))
                .filter(producto -> termino.isBlank()
                        || producto.getNombre().toLowerCase(Locale.ROOT).contains(termino)
                        || producto.getCategoria().toLowerCase(Locale.ROOT).contains(termino))
                .toList();

        model.addAttribute("productos", filtrados);
        model.addAttribute("categorias", categorias);
        model.addAttribute("busqueda", busqueda);
        model.addAttribute("categoriaSeleccionada", categoria);
        model.addAttribute("totalCatalogo", disponibles.size());
        model.addAttribute("totalCategorias", categorias.size());
        return "catalogo";
    }

    @PostMapping("/productos")
    public String guardar(@Valid Producto producto, BindingResult errores, Model model,
                          @RequestParam(value = "imagen", required = false) MultipartFile imagen,
                          RedirectAttributes redirectAttributes) {
        if (errores.hasErrors()) {
            model.addAttribute("productos", productos.findAll());
            return "productos";
        }
        try {
            producto.setImagenUrl(imagenes.guardar(imagen));
            productos.save(producto);
            redirectAttributes.addFlashAttribute("mensaje", "Producto guardado correctamente.");
        } catch (IllegalArgumentException | IllegalStateException error) {
            model.addAttribute("productos", productos.findAll());
            model.addAttribute("errorImagen", error.getMessage());
            return "productos";
        }
        return "redirect:/productos";
    }
}
