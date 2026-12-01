package com.capilaryropa.inventario.config;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import javax.sql.DataSource;
import org.springframework.boot.autoconfigure.jdbc.DataSourceProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

@Configuration(proxyBeanMethods = false)
public class DataSourceConfig {
    @Bean
    @Primary
    DataSource dataSource(DataSourceProperties properties) {
        String configuredUrl = properties.getUrl();
        if (configuredUrl == null || configuredUrl.startsWith("jdbc:")) {
            return properties.initializeDataSourceBuilder().build();
        }

        String normalizedUrl = configuredUrl.startsWith("postgres://")
                ? configuredUrl.replaceFirst("^postgres://", "postgresql://")
                : configuredUrl;
        URI databaseUri = URI.create(normalizedUrl);
        if (!"postgresql".equalsIgnoreCase(databaseUri.getScheme())) {
            throw new IllegalArgumentException("DATABASE_URL debe ser una URL JDBC o PostgreSQL.");
        }

        String path = databaseUri.getPath();
        if (path == null || path.length() < 2) {
            throw new IllegalArgumentException("DATABASE_URL no indica el nombre de la base de datos.");
        }
        String query = databaseUri.getRawQuery();
        if (query == null || !query.toLowerCase().contains("sslmode=")) {
            query = query == null || query.isBlank() ? "sslmode=require" : query + "&sslmode=require";
        }

        String host = databaseUri.getHost();
        if (host == null) {
            throw new IllegalArgumentException("DATABASE_URL no contiene un host válido.");
        }
        int port = databaseUri.getPort() > 0 ? databaseUri.getPort() : 5432;
        properties.setUrl("jdbc:postgresql://" + host + ":" + port + path + "?" + query);
        properties.setDriverClassName("org.postgresql.Driver");

        String userInfo = databaseUri.getRawUserInfo();
        if (userInfo != null) {
            String[] credentials = userInfo.split(":", 2);
            properties.setUsername(URLDecoder.decode(credentials[0], StandardCharsets.UTF_8));
            if (credentials.length == 2) {
                properties.setPassword(URLDecoder.decode(credentials[1], StandardCharsets.UTF_8));
            }
        }
        return properties.initializeDataSourceBuilder().build();
    }
}
