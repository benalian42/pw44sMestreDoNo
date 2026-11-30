package br.edu.utfpr.pb.pw44s.server.dto;

import br.edu.utfpr.pb.pw44s.server.model.PaymentMethod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Entrada (POST /orders): addressId, paymentMethod, shipping (opcional) e items (productId + quantity).
 * Saída: todos os campos; subtotal e total são calculados pelo servidor.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderDTO {

    private Long id;

    private LocalDateTime data;

    private Long userId;

    @NotNull
    private Long addressId;

    @NotNull
    private PaymentMethod paymentMethod;

    @DecimalMin("0.00")
    private BigDecimal shipping;

    @NotEmpty
    @Valid
    private List<OrderItemDTO> items;

    // soma dos itens (preço do banco x quantidade)
    private BigDecimal subtotal;

    // subtotal + frete
    private BigDecimal total;
}
