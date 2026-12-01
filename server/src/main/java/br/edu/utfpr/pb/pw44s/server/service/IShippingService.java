package br.edu.utfpr.pb.pw44s.server.service;

import br.edu.utfpr.pb.pw44s.server.dto.ShippingQuoteDTO;

public interface IShippingService {

    /**
     * Calcula o frete até o CEP informado. Nunca lança exceção por falha da API externa:
     * nesse caso devolve o valor padrão com estimated = true.
     */
    ShippingQuoteDTO quote(String zipCode);
}
