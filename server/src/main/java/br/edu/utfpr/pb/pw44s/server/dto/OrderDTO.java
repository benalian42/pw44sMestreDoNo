package br.edu.utfpr.pb.pw44s.server.dto;

import br.edu.utfpr.pb.pw44s.server.model.PaymentMethod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Entrada (POST /orders): addressId, paymentMethod e items (productId + quantity).
 * Saída: todos os campos; frete, subtotal e total são calculados pelo servidor
 * (o shipping enviado pelo cliente é ignorado).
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

    // Somente saída: na entrada o valor enviado é ignorado e o frete é calculado pelo servidor.
    private BigDecimal shipping;

    @NotEmpty
    @Valid
    private List<OrderItemDTO> items;

    // soma dos itens (preço do banco x quantidade)
    private BigDecimal subtotal;

    // subtotal + frete
    private BigDecimal total;
}
