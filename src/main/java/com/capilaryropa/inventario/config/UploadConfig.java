package com.capilaryropa.inventario.config;

import java.nio.file.Path;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class UploadConfig implements WebMvcConfigurer {
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String uploads = Path.of("data", "uploads").toAbsolutePath().toUri().toString();
        if (!uploads.endsWith("/")) uploads += "/";
        registry.addResourceHandler("/uploads/**").addResourceLocations(uploads);
    }
}
