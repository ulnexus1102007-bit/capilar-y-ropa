package com.capilaryropa.inventario.repository;

import com.capilaryropa.inventario.model.Producto;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProductoRepository extends JpaRepository<Producto, Long> {
    List<Producto> findByStockGreaterThanOrderByNombreAsc(Integer stock);
    List<Producto> findByStockLessThanEqualOrderByStockAscNombreAsc(Integer stock);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Producto p where p.id = :id")
    Optional<Producto> buscarParaVenta(@Param("id") Long id);
}
