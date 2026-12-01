package br.edu.utfpr.pb.pw44s.server.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AddressDTO {

    private Long id;

    private Long userId;

    @NotNull
    private String street;

    @NotNull
    private String number;

    private String complement;

    @NotNull
    private String neighborhood;

    @NotNull
    private String city;

    @NotNull
    private String state;

    // CEP com 8 dígitos, com ou sem hífen (00000-000)
    @NotNull
    @Pattern(regexp = "^\\d{5}-?\\d{3}$", message = "CEP inválido")
    private String zipCode;
}
