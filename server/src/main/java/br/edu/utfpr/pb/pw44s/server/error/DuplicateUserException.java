package br.edu.utfpr.pb.pw44s.server.error;

import java.util.Map;

/**
 * Lançada ao cadastrar um usuário cujo username e/ou e-mail já existem.
 * Guarda um mapa campo -> mensagem, no mesmo formato de ApiError.validationErrors.
 */
public class DuplicateUserException extends RuntimeException {

    private final Map<String, String> duplicatedFields;

    public DuplicateUserException(Map<String, String> duplicatedFields) {
        super("Usuário já cadastrado");
        this.duplicatedFields = duplicatedFields;
    }

    public Map<String, String> getDuplicatedFields() {
        return duplicatedFields;
    }
}
