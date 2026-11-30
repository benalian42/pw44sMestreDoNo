package br.edu.utfpr.pb.pw44s.server.model; // Ajuste o pacote conforme sua estrutura

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "orders")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDateTime data;

    private Long userId;

    // Endereço de entrega (sempre um endereço do próprio usuário)
    private Long addressId;

    @Enumerated(EnumType.STRING)
    private PaymentMethod paymentMethod;

    // Frete calculado no cliente (API externa) e gravado junto com o pedido
    private BigDecimal shipping;
}