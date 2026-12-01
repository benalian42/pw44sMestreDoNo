package br.edu.utfpr.pb.pw44s.server.controller;

import br.edu.utfpr.pb.pw44s.server.dto.ShippingQuoteDTO;
import br.edu.utfpr.pb.pw44s.server.error.InvalidOrderException;
import br.edu.utfpr.pb.pw44s.server.model.Address;
import br.edu.utfpr.pb.pw44s.server.service.IAddressService;
import br.edu.utfpr.pb.pw44s.server.service.IShippingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.util.Map;

@RestController
@RequestMapping("shipping")
public class ShippingController {

    private final IShippingService shippingService;
    private final IAddressService addressService;

    public ShippingController(IShippingService shippingService, IAddressService addressService) {
        this.shippingService = shippingService;
        this.addressService = addressService;
    }

    /**
     * Cotação de frete para um endereço do usuário autenticado.
     * O mesmo cálculo é refeito pelo servidor ao criar o pedido.
     */
    @GetMapping("quote")
    public ResponseEntity<ShippingQuoteDTO> quote(@RequestParam Long addressId, Principal principal) {
        // só endereços do próprio usuário; mesma mensagem para "não existe" e "é de outro"
        Address address = addressService.findByUser(principal.getName()).stream()
                .filter(item -> item.getId().equals(addressId))
                .findFirst()
                .orElseThrow(() -> new InvalidOrderException(Map.of("addressId", "Endereço inválido")));
        return ResponseEntity.ok(shippingService.quote(address.getZipCode()));
    }
}
