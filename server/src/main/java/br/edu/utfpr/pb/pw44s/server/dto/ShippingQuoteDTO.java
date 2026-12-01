package br.edu.utfpr.pb.pw44s.server.dto;

import lombok.*;

import java.math.BigDecimal;

/**
 * Resultado do cálculo de frete.
 * value: valor do frete; distanceKm: distância usada no cálculo (nulo quando estimado);
 * estimated: true quando a API externa não pôde ser usada e o valor é o padrão.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ShippingQuoteDTO {

    private BigDecimal value;

    private Integer distanceKm;

    private boolean estimated;
}
