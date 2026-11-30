package br.edu.utfpr.pb.pw44s.server.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.*;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderItemDTO {

    @NotNull
    private Long productId;

    private String productName;

    // Somente saída: na entrada o valor enviado é ignorado e o preço vem do produto no banco.
    private BigDecimal price;

    @NotNull
    @Positive
    private Integer quantity;
}
