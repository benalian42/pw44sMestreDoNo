package br.edu.utfpr.pb.pw44s.server.service.impl;

import br.edu.utfpr.pb.pw44s.server.dto.OrderDTO;
import br.edu.utfpr.pb.pw44s.server.dto.OrderItemDTO;
import br.edu.utfpr.pb.pw44s.server.error.InvalidOrderException;
import br.edu.utfpr.pb.pw44s.server.model.Address;
import br.edu.utfpr.pb.pw44s.server.model.Order;
import br.edu.utfpr.pb.pw44s.server.model.OrderItems;
import br.edu.utfpr.pb.pw44s.server.model.Product;
import br.edu.utfpr.pb.pw44s.server.model.User;
import br.edu.utfpr.pb.pw44s.server.repository.AddressRepository;
import br.edu.utfpr.pb.pw44s.server.repository.OrderItemsRepository;
import br.edu.utfpr.pb.pw44s.server.repository.OrderRepository;
import br.edu.utfpr.pb.pw44s.server.repository.ProductRepository;
import br.edu.utfpr.pb.pw44s.server.repository.UserRepository;
import br.edu.utfpr.pb.pw44s.server.service.IOrderService;
import br.edu.utfpr.pb.pw44s.server.service.IShippingService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
public class OrderServiceImpl implements IOrderService {

    private final OrderRepository orderRepository;
    private final OrderItemsRepository orderItemsRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final AddressRepository addressRepository;
    private final IShippingService shippingService;

    public OrderServiceImpl(OrderRepository orderRepository,
                            OrderItemsRepository orderItemsRepository,
                            ProductRepository productRepository,
                            UserRepository userRepository,
                            AddressRepository addressRepository,
                            IShippingService shippingService) {
        this.orderRepository = orderRepository;
        this.orderItemsRepository = orderItemsRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.addressRepository = addressRepository;
        this.shippingService = shippingService;
    }

    @Override
    @Transactional
    public OrderDTO createOrder(OrderDTO orderDTO, String username) {
        User user = userRepository.findUserByUsername(username);
        if (user == null) {
            throw new IllegalArgumentException("Usuário não encontrado!");
        }

        // Validações de negócio: todos os problemas são coletados e devolvidos juntos.
        Map<String, String> errors = new HashMap<>();

        // 1) O endereço precisa existir E ser do usuário logado.
        //    A mesma mensagem nos dois casos, para não revelar endereços de outros usuários.
        Address address = addressRepository.findById(orderDTO.getAddressId()).orElse(null);
        if (address == null || !Objects.equals(address.getUserId(), user.getId())) {
            errors.put("addressId", "Endereço inválido");
        }

        // 2) Itens repetidos do mesmo produto são somados (a chave do item é pedido+produto).
        Map<Long, Integer> quantities = new LinkedHashMap<>();
        for (OrderItemDTO item : orderDTO.getItems()) {
            quantities.merge(item.getProductId(), item.getQuantity(), Integer::sum);
        }

        // 3) Todos os produtos precisam existir. O preço vem SEMPRE do banco.
        Map<Long, Product> products = productRepository.findAllById(quantities.keySet()).stream()
                .collect(Collectors.toMap(Product::getId, product -> product));
        List<Long> missing = quantities.keySet().stream()
                .filter(productId -> !products.containsKey(productId))
                .toList();
        if (!missing.isEmpty()) {
            errors.put("items", "Produto inexistente: " + missing);
        }

        if (!errors.isEmpty()) {
            throw new InvalidOrderException(errors);
        }

        // O frete recalculado
        BigDecimal shipping = shippingService.quote(address.getZipCode()).getValue();

        Order order = orderRepository.save(Order.builder()
                .data(LocalDateTime.now())
                .userId(user.getId())
                .addressId(address.getId())
                .paymentMethod(orderDTO.getPaymentMethod())
                .shipping(shipping)
                .build());

        for (Map.Entry<Long, Integer> entry : quantities.entrySet()) {
            Product product = products.get(entry.getKey());
            orderItemsRepository.save(OrderItems.builder()
                    .id(OrderItems.ItensDoPedidoId.builder()
                            .orderId(order.getId())
                            .productId(product.getId())
                            .build())
                    .price(product.getPrice())
                    .quantity(entry.getValue())
                    .build());
        }

        return buildOrderDTO(order);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderDTO> findOrdersByUser(String username) {
        User user = userRepository.findUserByUsername(username);
        if (user == null) {
            return Collections.emptyList();
        }
        // pedidos mais recentes primeiro
        return orderRepository.findByUserId(user.getId()).stream()
                .sorted(Comparator.comparing(Order::getId).reversed())
                .map(this::buildOrderDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public OrderDTO findOrderById(Long id, String username) {
        User user = userRepository.findUserByUsername(username);
        if (user == null) {
            return null;
        }
        Order order = orderRepository.findById(id).orElse(null);
        if (order == null || !order.getUserId().equals(user.getId())) {
            return null;
        }
        return buildOrderDTO(order);
    }

    private OrderDTO buildOrderDTO(Order order) {
        List<OrderItems> items = orderItemsRepository.findByIdOrderId(order.getId());
        List<OrderItemDTO> itemDTOs = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;

        for (OrderItems item : items) {
            Product product = productRepository.findById(item.getId().getProductId()).orElse(null);
            String productName = product != null ? product.getName() : null;
            subtotal = subtotal.add(item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())));
            itemDTOs.add(OrderItemDTO.builder()
                    .productId(item.getId().getProductId())
                    .productName(productName)
                    .price(item.getPrice())
                    .quantity(item.getQuantity())
                    .build());
        }

        // pedidos antigos podem não ter frete gravado
        BigDecimal shipping = order.getShipping() != null ? order.getShipping() : BigDecimal.ZERO;

        return OrderDTO.builder()
                .id(order.getId())
                .data(order.getData())
                .userId(order.getUserId())
                .addressId(order.getAddressId())
                .paymentMethod(order.getPaymentMethod())
                .shipping(shipping)
                .items(itemDTOs)
                .subtotal(subtotal)
                .total(subtotal.add(shipping))
                .build();
    }
}
