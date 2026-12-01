package com.capilaryropa.inventario.service;

import java.io.IOException;
import java.net.URI;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.multipart.MultipartFile;

@Service
public class ImagenStorageService implements ApplicationRunner {
    private static final long MAX_BYTES = 5L * 1024 * 1024;
    private static final Map<String, String> EXTENSIONES = Map.of(
            "image/jpeg", ".jpg",
            "image/png", ".png",
            "image/webp", ".webp",
            "image/gif", ".gif");

    private final RestClient http = RestClient.create();
    private final String supabaseUrl;
    private final String serviceRoleKey;
    private final String bucket;

    public ImagenStorageService(
            @Value("${supabase.url:}") String supabaseUrl,
            @Value("${supabase.service-role-key:}") String serviceRoleKey,
            @Value("${supabase.storage-bucket:productos}") String bucket) {
        this.supabaseUrl = supabaseUrl == null ? "" : supabaseUrl.replaceAll("/+$", "");
        this.serviceRoleKey = serviceRoleKey == null ? "" : serviceRoleKey;
        this.bucket = bucket;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!usaSupabase()) return;
        try {
            http.post()
                    .uri(URI.create(supabaseUrl + "/storage/v1/bucket"))
                    .header("Authorization", "Bearer " + serviceRoleKey)
                    .header("apikey", serviceRoleKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("id", bucket, "name", bucket, "public", true,
                            "file_size_limit", MAX_BYTES,
                            "allowed_mime_types", EXTENSIONES.keySet()))
                    .retrieve()
                    .toBodilessEntity();
        } catch (RestClientResponseException error) {
            if (error.getStatusCode().value() != 409) {
                throw new IllegalStateException("No se pudo preparar el almacenamiento de imágenes en Supabase.", error);
            }
        }
    }

    public String guardar(MultipartFile archivo) {
        if (archivo == null || archivo.isEmpty()) return null;
        if (archivo.getSize() > MAX_BYTES) {
            throw new IllegalArgumentException("La imagen debe pesar 5 MB o menos.");
        }
        String contentType = archivo.getContentType();
        String extension = EXTENSIONES.get(contentType);
        if (extension == null) {
            throw new IllegalArgumentException("Usa una imagen JPG, PNG, WEBP o GIF.");
        }

        String nombre = UUID.randomUUID() + extension;
        if (usaSupabase()) return guardarEnSupabase(archivo, contentType, nombre);
        return guardarLocal(archivo, nombre);
    }

    private String guardarEnSupabase(MultipartFile archivo, String contentType, String nombre) {
        String objectPath = "productos/" + nombre;
        try {
            http.put()
                    .uri(URI.create(supabaseUrl + "/storage/v1/object/" + bucket + "/" + objectPath))
                    .header("Authorization", "Bearer " + serviceRoleKey)
                    .header("apikey", serviceRoleKey)
                    .header("x-upsert", "true")
                    .contentType(MediaType.parseMediaType(contentType))
                    .body(archivo.getBytes())
                    .retrieve()
                    .toBodilessEntity();
            return supabaseUrl + "/storage/v1/object/public/" + bucket + "/" + objectPath;
        } catch (RestClientResponseException | IOException error) {
            throw new IllegalStateException("No se pudo subir la imagen a Supabase Storage.", error);
        }
    }

    private String guardarLocal(MultipartFile archivo, String nombre) {
        try {
            Path carpeta = Path.of("data", "uploads", "productos");
            Files.createDirectories(carpeta);
            Path destino = carpeta.resolve(nombre);
            Files.copy(archivo.getInputStream(), destino, StandardCopyOption.REPLACE_EXISTING);
            return "/uploads/productos/" + nombre;
        } catch (IOException error) {
            throw new IllegalStateException("No se pudo guardar la imagen en el equipo.", error);
        }
    }

    private boolean usaSupabase() {
        return !supabaseUrl.isBlank() && !serviceRoleKey.isBlank();
    }
}
