package br.edu.utfpr.pb.pw44s.server.service.impl;

import br.edu.utfpr.pb.pw44s.server.dto.ShippingQuoteDTO;
import br.edu.utfpr.pb.pw44s.server.service.IShippingService;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.net.http.HttpClient;
import java.time.Duration;

/**
 * Frete = valor base + valor por km, onde km é a distância (Haversine) entre a origem (Curitiba-PR)
 * e as coordenadas do CEP de destino, obtidas na BrasilAPI.
 * Sem resposta útil da API (erro, CEP desconhecido, sem coordenadas), usa o valor padrão estimado.
 */
@Service
public class ShippingServiceImpl implements IShippingService {

    private static final Logger log = LoggerFactory.getLogger(ShippingServiceImpl.class);

    // origem do envio: Curitiba - PR
    private static final double ORIGIN_LATITUDE = -25.4284;
    private static final double ORIGIN_LONGITUDE = -49.2733;
    private static final double EARTH_RADIUS_KM = 6371.0;

    private static final BigDecimal BASE_PRICE = new BigDecimal("10.00");
    private static final BigDecimal PRICE_PER_KM = new BigDecimal("0.02");
    private static final BigDecimal FALLBACK_PRICE = new BigDecimal("35.00");

    private static final Duration TIMEOUT = Duration.ofSeconds(3);

    private final RestClient restClient;

    @Autowired
    public ShippingServiceImpl(
            @Value("${shipping.coordinates-api-url:https://brasilapi.com.br/api/cep/v2}") String apiUrl) {
        this(buildRestClient(apiUrl));
    }

    // usado nos testes, com um RestClient ligado a um servidor simulado
    public ShippingServiceImpl(RestClient restClient) {
        this.restClient = restClient;
    }

    private static RestClient buildRestClient(String apiUrl) {
        HttpClient httpClient = HttpClient.newBuilder().connectTimeout(TIMEOUT).build();
        JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory(httpClient);
        requestFactory.setReadTimeout(TIMEOUT);
        return RestClient.builder().baseUrl(apiUrl).requestFactory(requestFactory).build();
    }

    @Override
    public ShippingQuoteDTO quote(String zipCode) {
        // o CEP vem do cliente: só dígitos, exatamente 8, antes de ser usado na URL externa
        String digits = zipCode == null ? "" : zipCode.replaceAll("\\D", "");
        if (digits.length() != 8) {
            return estimatedQuote();
        }

        try {
            CepResponse body = restClient.get()
                    .uri("/{cep}", digits)
                    .retrieve()
                    .body(CepResponse.class);

            Coordinates coordinates = body == null || body.location() == null
                    ? null : body.location().coordinates();
            Double latitude = coordinates == null ? null : parseCoordinate(coordinates.latitude(), 90);
            Double longitude = coordinates == null ? null : parseCoordinate(coordinates.longitude(), 180);
            if (latitude == null || longitude == null) {
                return estimatedQuote();
            }

            double km = distanceKm(ORIGIN_LATITUDE, ORIGIN_LONGITUDE, latitude, longitude);
            BigDecimal value = BASE_PRICE
                    .add(PRICE_PER_KM.multiply(BigDecimal.valueOf(km)))
                    .setScale(2, RoundingMode.HALF_UP);
            return ShippingQuoteDTO.builder()
                    .value(value)
                    .distanceKm((int) Math.round(km))
                    .estimated(false)
                    .build();
        } catch (RuntimeException e) {
            // timeout, 404, JSON inesperado...: o pedido não pode falhar por causa do frete
            log.warn("Falha ao consultar a API de frete para o CEP {}: {}", digits, e.getMessage());
            return estimatedQuote();
        }
    }

    private ShippingQuoteDTO estimatedQuote() {
        return ShippingQuoteDTO.builder().value(FALLBACK_PRICE).estimated(true).build();
    }

    // aceita só números finitos dentro do intervalo válido; qualquer outra coisa vira null
    private Double parseCoordinate(String raw, double limit) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        try {
            double value = Double.parseDouble(raw.trim());
            return Double.isFinite(value) && Math.abs(value) <= limit ? value : null;
        } catch (NumberFormatException e) {
            return null;
        }
    }

    // fórmula de Haversine: distância em km entre dois pontos de latitude/longitude
    private double distanceKm(double lat1, double lon1, double lat2, double lon2) {
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.pow(Math.sin(dLat / 2), 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.pow(Math.sin(dLon / 2), 2);
        return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    // formato mínimo da resposta da BrasilAPI (v2) que interessa ao cálculo
    @JsonIgnoreProperties(ignoreUnknown = true)
    private record CepResponse(Location location) { }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record Location(Coordinates coordinates) { }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record Coordinates(String latitude, String longitude) { }
}
