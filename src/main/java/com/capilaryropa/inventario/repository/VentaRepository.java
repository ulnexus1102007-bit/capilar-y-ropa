package com.capilaryropa.inventario.repository;

import com.capilaryropa.inventario.model.Venta;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface VentaRepository extends JpaRepository<Venta, Long> {
    @Query("select v from Venta v join fetch v.producto order by v.fecha desc, v.id desc")
    List<Venta> findAllConProducto();

    @Query("select v from Venta v join fetch v.producto where v.id = :id")
    Optional<Venta> findConProductoById(@Param("id") Long id);

    @Query("select sum(v.total) from Venta v")
    java.math.BigDecimal sumarTotalVentas();
}
