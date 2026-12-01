package br.edu.utfpr.pb.pw44s.server;

import br.edu.utfpr.pb.pw44s.server.dto.ShippingQuoteDTO;
import br.edu.utfpr.pb.pw44s.server.service.impl.ShippingServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

/**
 * Testa o cálculo de frete sem acessar a internet: a BrasilAPI é simulada com MockRestServiceServer.
 */
public class ShippingServiceImplTest {

    private static final String API = "http://brasilapi.test/api/cep/v2";
    private static final BigDecimal FALLBACK = new BigDecimal("35.00");

    private MockRestServiceServer server;
    private ShippingServiceImpl service;

    @BeforeEach
    public void setup() {
        RestClient.Builder builder = RestClient.builder().baseUrl(API);
        server = MockRestServiceServer.bindTo(builder).build();
        service = new ShippingServiceImpl(builder.build());
    }

    private void respondWith(String cep, String json) {
        server.expect(requestTo(API + "/" + cep))
                .andExpect(method(HttpMethod.GET))
                .andRespond(withSuccess(json, MediaType.APPLICATION_JSON));
    }

    @Test
    public void quote_withCoordinates_calculatesBasePlusDistance() {
        respondWith("01001000", """
                {"cep":"01001000","state":"SP","location":{"type":"Point",
                 "coordinates":{"longitude":"-46.63611","latitude":"-23.5475"}}}""");

        ShippingQuoteDTO quote = service.quote("01001-000");

        // Curitiba -> São Paulo: ~339 km => 10,00 + 339 x 0,02 = 16,78
        assertThat(quote.isEstimated()).isFalse();
        assertThat(quote.getDistanceKm()).isBetween(335, 345);
        assertThat(quote.getValue()).isEqualByComparingTo(new BigDecimal("16.78"));
        server.verify();
    }

    @Test
    public void quote_inCuritiba_costsOnlyTheBasePrice() {
        respondWith("80230901", """
                {"location":{"coordinates":{"longitude":"-49.27306","latitude":"-25.42778"}}}""");

        ShippingQuoteDTO quote = service.quote("80230-901");

        assertThat(quote.isEstimated()).isFalse();
        assertThat(quote.getValue()).isEqualByComparingTo(new BigDecimal("10.00"));
    }

    @Test
    public void quote_whenCoordinatesAreMissing_returnsEstimatedFallback() {
        respondWith("85660000", "{\"location\":{\"coordinates\":{}}}");
        respondWith("85660001", "{\"cep\":\"85660001\"}");
        respondWith("85660002", "{\"location\":{\"coordinates\":{\"latitude\":null,\"longitude\":\"\"}}}");

        for (String cep : new String[]{"85660-000", "85660-001", "85660-002"}) {
            ShippingQuoteDTO quote = service.quote(cep);
            assertThat(quote.isEstimated()).isTrue();
            assertThat(quote.getValue()).isEqualByComparingTo(FALLBACK);
        }
    }

    @Test
    public void quote_whenCoordinatesAreInvalid_returnsEstimatedFallback() {
        respondWith("11111111", "{\"location\":{\"coordinates\":{\"latitude\":\"abc\",\"longitude\":\"-46\"}}}");
        respondWith("22222222", "{\"location\":{\"coordinates\":{\"latitude\":\"999\",\"longitude\":\"-46\"}}}");

        assertThat(service.quote("11111-111").isEstimated()).isTrue();
        assertThat(service.quote("22222-222").isEstimated()).isTrue();
    }

    @Test
    public void quote_whenApiReturnsError_returnsEstimatedFallback() {
        server.expect(requestTo(API + "/00000000")).andRespond(withStatus(HttpStatus.NOT_FOUND));
        server.expect(requestTo(API + "/99999999")).andRespond(withStatus(HttpStatus.INTERNAL_SERVER_ERROR));

        for (String cep : new String[]{"00000-000", "99999-999"}) {
            ShippingQuoteDTO quote = service.quote(cep);
            assertThat(quote.isEstimated()).isTrue();
            assertThat(quote.getValue()).isEqualByComparingTo(FALLBACK);
        }
    }

    @Test
    public void quote_withMalformedZipCode_doesNotCallTheApi() {
        // nenhuma expectativa registrada: qualquer chamada à API faria o teste falhar
        for (String zipCode : new String[]{null, "", "123", "abcde-fgh", "85501-0000", "../etc/passwd"}) {
            ShippingQuoteDTO quote = service.quote(zipCode);
            assertThat(quote.isEstimated()).isTrue();
            assertThat(quote.getValue()).isEqualByComparingTo(FALLBACK);
        }
        server.verify();
    }
}
