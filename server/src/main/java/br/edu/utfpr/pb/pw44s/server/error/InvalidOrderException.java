package br.edu.utfpr.pb.pw44s.server.error;

import java.util.Map;

/**
 * Lançada quando um pedido não pode ser criado por regra de negócio
 * (endereço de outro usuário, produto inexistente...).
 * Guarda um mapa campo -> mensagem, no mesmo formato de ApiError.validationErrors.
 */
public class InvalidOrderException extends RuntimeException {

    private final Map<String, String> errors;

    public InvalidOrderException(Map<String, String> errors) {
        super("Pedido inválido");
        this.errors = errors;
    }

    public Map<String, String> getErrors() {
        return errors;
    }
}
