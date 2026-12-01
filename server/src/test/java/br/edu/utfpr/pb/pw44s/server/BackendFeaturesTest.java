package br.edu.utfpr.pb.pw44s.server;

import br.edu.utfpr.pb.pw44s.server.dto.*;
import br.edu.utfpr.pb.pw44s.server.model.Address;
import br.edu.utfpr.pb.pw44s.server.model.Category;
import br.edu.utfpr.pb.pw44s.server.model.PaymentMethod;
import br.edu.utfpr.pb.pw44s.server.model.Product;
import br.edu.utfpr.pb.pw44s.server.model.User;
import br.edu.utfpr.pb.pw44s.server.repository.AddressRepository;
import br.edu.utfpr.pb.pw44s.server.repository.CategoryRepository;
import br.edu.utfpr.pb.pw44s.server.repository.ProductRepository;
import br.edu.utfpr.pb.pw44s.server.repository.UserRepository;
import br.edu.utfpr.pb.pw44s.server.security.dto.AuthenticationResponse;
import br.edu.utfpr.pb.pw44s.server.service.IShippingService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.resttestclient.TestRestTemplate;
import org.springframework.boot.resttestclient.autoconfigure.AutoConfigureTestRestTemplate;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@AutoConfigureTestRestTemplate
public class BackendFeaturesTest {

    @Autowired
    private TestRestTemplate restTemplate;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private AddressRepository addressRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    // O cálculo real consulta a BrasilAPI; nos testes o frete do servidor é fixo e conhecido.
    @MockitoBean
    private IShippingService shippingService;

    private static final BigDecimal SERVER_SHIPPING = new BigDecimal("17.50");

    private String authToken;
    private User testUser;
    private Category testCategory;
    private Product testProduct;

    @BeforeEach
    public void setup() {
        when(shippingService.quote(any())).thenReturn(
                ShippingQuoteDTO.builder().value(SERVER_SHIPPING).distanceKm(339).estimated(false).build());

        // Criar ou garantir usuário de teste
        testUser = userRepository.findUserByUsername("auth.user");
        if (testUser == null) {
            testUser = userRepository.save(User.builder()
                    .username("auth.user")
                    .email("auth.user@email.com")
                    .displayName("Auth User")
                    .password(passwordEncoder.encode("P4ssword"))
                    .build());
        }

        // Criar ou garantir categoria
        testCategory = categoryRepository.findAll().stream().findFirst().orElseGet(() ->
                categoryRepository.save(Category.builder().name("Macramê Test").build())
        );

        // Criar ou garantir produto
        testProduct = productRepository.findAll().stream().findFirst().orElseGet(() ->
                productRepository.save(Product.builder()
                        .name("Painel Teste")
                        .description("Descrição do painel de teste")
                        .price(new BigDecimal("150.00"))
                        .imageUrl("https://exemplo.com/imagem.png")
                        .category(testCategory)
                        .build())
        );

        // Realizar login para obter token JWT
        AuthRequestDTO loginRequest = new AuthRequestDTO();
        loginRequest.setUsername("auth.user");
        loginRequest.setPassword("P4ssword");

        ResponseEntity<AuthenticationResponse> loginResponse = restTemplate.postForEntity(
                "/login", loginRequest, AuthenticationResponse.class);

        if (loginResponse.getStatusCode() == HttpStatus.OK && loginResponse.getBody() != null) {
            this.authToken = loginResponse.getBody().getToken();
        }
    }

    // 1. Lista de categorias
    @Test
    public void test1_getCategoriesList_receiveOk() {
        ResponseEntity<List<CategoryDTO>> response = restTemplate.exchange(
                "/categories",
                HttpMethod.GET,
                null,
                new ParameterizedTypeReference<List<CategoryDTO>>() {}
        );
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody()).isNotEmpty();
    }

    // 2. Lista de produtos com URL de imagem
    @Test
    public void test2_getProductsList_receiveOk() {
        ResponseEntity<List<ProductDTO>> response = restTemplate.exchange(
                "/products",
                HttpMethod.GET,
                null,
                new ParameterizedTypeReference<List<ProductDTO>>() {}
        );
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody()).isNotEmpty();
        assertThat(response.getBody().getFirst().getImageUrl()).isNotNull();
    }

    // 3. Produto pelo ID
    @Test
    public void test3_getProductById_receiveOk() {
        ResponseEntity<ProductDTO> response = restTemplate.getForEntity(
                "/products/" + testProduct.getId(),
                ProductDTO.class
        );
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getId()).isEqualTo(testProduct.getId());
        assertThat(response.getBody().getName()).isEqualTo(testProduct.getName());
    }

    // 4. Cadastro de Usuário
    @Test
    public void test4_postUser_receiveCreated() {
        UserDTO newUser = UserDTO.builder()
                .username("new.client")
                .email("new.client@email.com")
                .displayName("New Client")
                .password("P4ssword")
                .build();

        ResponseEntity<Object> response = restTemplate.postForEntity("/users", newUser, Object.class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(userRepository.findUserByUsername("new.client")).isNotNull();
    }

    // 5. Autenticação (Login)
    @Test
    public void test5_postLogin_receiveToken() {
        AuthRequestDTO loginRequest = new AuthRequestDTO();
        loginRequest.setUsername("auth.user");
        loginRequest.setPassword("P4ssword");

        ResponseEntity<AuthenticationResponse> response = restTemplate.postForEntity(
                "/login", loginRequest, AuthenticationResponse.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getToken()).isNotBlank();
        assertThat(response.getBody().getUser().getUsername()).isEqualTo("auth.user");
    }

    // 6. Cadastro de Endereços (do usuário autenticado)
    @Test
    public void test6_postAddress_whenAuthenticated_receiveCreated() {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(authToken);

        AddressDTO addressDTO = AddressDTO.builder()
                .street("Rua das Palmeiras")
                .number("100")
                .neighborhood("Centro")
                .city("Pato Branco")
                .state("PR")
                .zipCode("85501-000")
                .build();

        HttpEntity<AddressDTO> request = new HttpEntity<>(addressDTO, headers);

        ResponseEntity<AddressDTO> response = restTemplate.postForEntity(
                "/addresses", request, AddressDTO.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getUserId()).isEqualTo(testUser.getId());
        assertThat(response.getBody().getStreet()).isEqualTo("Rua das Palmeiras");
    }

    // 7. Cadastro de Pedidos (do usuário autenticado)
    @Test
    public void test7_postOrder_whenAuthenticated_receiveCreated() {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(authToken);

        Address address = addressRepository.save(addressFor(testUser.getId()));

        OrderItemDTO item = OrderItemDTO.builder()
                .productId(testProduct.getId())
                .quantity(2)
                .build();

        OrderDTO orderDTO = OrderDTO.builder()
                .addressId(address.getId())
                .paymentMethod(PaymentMethod.PIX)
                .items(Collections.singletonList(item))
                .build();

        HttpEntity<OrderDTO> request = new HttpEntity<>(orderDTO, headers);

        ResponseEntity<OrderDTO> response = restTemplate.postForEntity(
                "/orders", request, OrderDTO.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getUserId()).isEqualTo(testUser.getId());
        assertThat(response.getBody().getAddressId()).isEqualTo(address.getId());
        assertThat(response.getBody().getPaymentMethod()).isEqualTo(PaymentMethod.PIX);
        assertThat(response.getBody().getItems()).hasSize(1);
        assertThat(response.getBody().getTotal()).isGreaterThan(BigDecimal.ZERO);
    }

    // 7.1 O preço e o frete enviados pelo cliente são ignorados; valem o preço do banco e o frete do servidor.
    @Test
    public void test7_1_postOrder_ignoresClientPriceAndShipping() {
        Address address = addressRepository.save(addressFor(testUser.getId()));

        OrderItemDTO item = OrderItemDTO.builder()
                .productId(testProduct.getId())
                .price(new BigDecimal("0.01"))   // tentativa de pagar centavos
                .quantity(2)
                .build();

        OrderDTO orderDTO = OrderDTO.builder()
                .addressId(address.getId())
                .paymentMethod(PaymentMethod.CREDIT_CARD)
                .shipping(new BigDecimal("12.50"))
                .items(Collections.singletonList(item))
                .build();

        ResponseEntity<OrderDTO> response = restTemplate.postForEntity(
                "/orders", new HttpEntity<>(orderDTO, authHeaders()), OrderDTO.class);

        BigDecimal subtotal = testProduct.getPrice().multiply(BigDecimal.valueOf(2));
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(response.getBody().getItems().get(0).getPrice()).isEqualByComparingTo(testProduct.getPrice());
        assertThat(response.getBody().getSubtotal()).isEqualByComparingTo(subtotal);
        assertThat(response.getBody().getShipping()).isEqualByComparingTo(SERVER_SHIPPING);
        assertThat(response.getBody().getTotal()).isEqualByComparingTo(subtotal.add(SERVER_SHIPPING));
    }

    // 7.7 Frete zero ou negativo enviado pelo cliente também é ignorado (não dá para "zerar" o frete)
    @Test
    public void test7_7_postOrder_whenClientSendsZeroOrNegativeShipping_serverStillCharges() {
        Address address = addressRepository.save(addressFor(testUser.getId()));

        for (String clientShipping : new String[]{"0.00", "-5.00"}) {
            OrderDTO orderDTO = validOrder(address.getId());
            orderDTO.setShipping(new BigDecimal(clientShipping));

            ResponseEntity<OrderDTO> response = restTemplate.postForEntity(
                    "/orders", new HttpEntity<>(orderDTO, authHeaders()), OrderDTO.class);

            assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
            assertThat(response.getBody().getShipping()).isEqualByComparingTo(SERVER_SHIPPING);
        }
    }

    // 6.1 CEP inválido é rejeitado no cadastro de endereço
    @Test
    public void test6_1_postAddress_withInvalidZipCode_receiveBadRequest() {
        for (String zipCode : new String[]{"123", "abcde-fgh", "85501-0000", null}) {
            AddressDTO addressDTO = AddressDTO.builder()
                    .street("Rua das Palmeiras")
                    .number("100")
                    .neighborhood("Centro")
                    .city("Pato Branco")
                    .state("PR")
                    .zipCode(zipCode)
                    .build();

            ResponseEntity<ApiErrorBody> response = restTemplate.postForEntity(
                    "/addresses", new HttpEntity<>(addressDTO, authHeaders()), ApiErrorBody.class);

            assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
            assertThat(response.getBody().getValidationErrors()).containsKey("zipCode");
        }
    }

    // 9. Cotação de frete: só para endereços do próprio usuário
    @Test
    public void test9_getShippingQuote_ownAddress_receiveOk() {
        Address address = addressRepository.save(addressFor(testUser.getId()));

        ResponseEntity<ShippingQuoteDTO> response = restTemplate.exchange(
                "/shipping/quote?addressId=" + address.getId(),
                HttpMethod.GET, new HttpEntity<>(authHeaders()), ShippingQuoteDTO.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody().getValue()).isEqualByComparingTo(SERVER_SHIPPING);
        assertThat(response.getBody().isEstimated()).isFalse();
    }

    @Test
    public void test9_1_getShippingQuote_addressOfAnotherUser_receiveBadRequest() {
        Address othersAddress = addressRepository.save(addressFor(testUser.getId() + 1000));

        ResponseEntity<Object> response = restTemplate.exchange(
                "/shipping/quote?addressId=" + othersAddress.getId(),
                HttpMethod.GET, new HttpEntity<>(authHeaders()), Object.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    public void test9_2_getShippingQuote_withoutToken_receiveUnauthorized() {
        ResponseEntity<Object> response = restTemplate.getForEntity("/shipping/quote?addressId=1", Object.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    }

    // formato mínimo de ApiError para ler validationErrors nos testes
    @lombok.Data
    private static class ApiErrorBody {
        private java.util.Map<String, String> validationErrors;
    }

    // 7.2 Endereço de outro usuário não pode ser usado
    @Test
    public void test7_2_postOrder_whenAddressBelongsToAnotherUser_receiveBadRequest() {
        Address othersAddress = addressRepository.save(addressFor(testUser.getId() + 1000));

        ResponseEntity<Object> response = restTemplate.postForEntity(
                "/orders",
                new HttpEntity<>(validOrder(othersAddress.getId()), authHeaders()),
                Object.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    }

    // 7.3 Endereço inexistente
    @Test
    public void test7_3_postOrder_whenAddressDoesNotExist_receiveBadRequest() {
        ResponseEntity<Object> response = restTemplate.postForEntity(
                "/orders",
                new HttpEntity<>(validOrder(999999L), authHeaders()),
                Object.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    }

    // 7.4 Produto inexistente
    @Test
    public void test7_4_postOrder_whenProductDoesNotExist_receiveBadRequest() {
        Address address = addressRepository.save(addressFor(testUser.getId()));
        OrderDTO orderDTO = validOrder(address.getId());
        orderDTO.setItems(Collections.singletonList(
                OrderItemDTO.builder().productId(999999L).quantity(1).build()));

        ResponseEntity<Object> response = restTemplate.postForEntity(
                "/orders", new HttpEntity<>(orderDTO, authHeaders()), Object.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    }

    // 7.5 Forma de pagamento e itens são obrigatórios
    @Test
    public void test7_5_postOrder_withoutPaymentMethodOrItems_receiveBadRequest() {
        Address address = addressRepository.save(addressFor(testUser.getId()));

        OrderDTO noPayment = validOrder(address.getId());
        noPayment.setPaymentMethod(null);
        assertThat(restTemplate.postForEntity("/orders",
                new HttpEntity<>(noPayment, authHeaders()), Object.class).getStatusCode())
                .isEqualTo(HttpStatus.BAD_REQUEST);

        OrderDTO noItems = validOrder(address.getId());
        noItems.setItems(Collections.emptyList());
        assertThat(restTemplate.postForEntity("/orders",
                new HttpEntity<>(noItems, authHeaders()), Object.class).getStatusCode())
                .isEqualTo(HttpStatus.BAD_REQUEST);
    }

    // 7.6 Sem token não é possível finalizar compra
    @Test
    public void test7_6_postOrder_withoutToken_receiveUnauthorized() {
        ResponseEntity<Object> response = restTemplate.postForEntity(
                "/orders", validOrder(1L), Object.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    }

    private HttpHeaders authHeaders() {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(authToken);
        return headers;
    }

    private Address addressFor(Long userId) {
        return Address.builder()
                .userId(userId)
                .street("Rua Teste")
                .number("10")
                .neighborhood("Centro")
                .city("Pato Branco")
                .state("PR")
                .zipCode("85501-000")
                .build();
    }

    private OrderDTO validOrder(Long addressId) {
        return OrderDTO.builder()
                .addressId(addressId)
                .paymentMethod(PaymentMethod.PIX)
                .items(Collections.singletonList(
                        OrderItemDTO.builder().productId(testProduct.getId()).quantity(1).build()))
                .build();
    }

    // 8. Lista de Pedidos (do usuário autenticado)
    @Test
    public void test8_getOrders_whenAuthenticated_receiveOk() {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(authToken);

        HttpEntity<Void> request = new HttpEntity<>(headers);

        ResponseEntity<List<OrderDTO>> response = restTemplate.exchange(
                "/orders",
                HttpMethod.GET,
                request,
                new ParameterizedTypeReference<List<OrderDTO>>() {}
        );

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
    }
}
