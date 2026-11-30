package br.edu.utfpr.pb.pw44s.server.service.impl;

import br.edu.utfpr.pb.pw44s.server.error.DuplicateUserException;
import br.edu.utfpr.pb.pw44s.server.model.User;
import br.edu.utfpr.pb.pw44s.server.repository.UserRepository;
import br.edu.utfpr.pb.pw44s.server.service.IUserService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class UserServiceImpl implements IUserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserServiceImpl(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public User save(User user) {
        // E-mail é guardado em minúsculas: "Joao@x.com" e "joao@x.com" são o mesmo e-mail.
        user.setEmail(user.getEmail().toLowerCase());

        // Coleta todos os campos duplicados para o cliente mostrar os erros de uma vez.
        Map<String, String> duplicates = new HashMap<>();
        if (userRepository.existsByUsername(user.getUsername())) {
            duplicates.put("username", "Nome de usuário já cadastrado");
        }
        if (userRepository.existsByEmail(user.getEmail())) {
            duplicates.put("email", "E-mail já cadastrado");
        }
        if (!duplicates.isEmpty()) {
            throw new DuplicateUserException(duplicates);
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        return userRepository.save(user);
    }
}
