package com.example.projetofinanceiro.controller;

import com.example.projetofinanceiro.dto.AuthenticationDTO;
import com.example.projetofinanceiro.dto.LoginResponseDTO;
import com.example.projetofinanceiro.dto.RegisterDTO;
import com.example.projetofinanceiro.model.Category;
import com.example.projetofinanceiro.model.TransactionType;
import com.example.projetofinanceiro.model.User;
import com.example.projetofinanceiro.repository.CategoryRepository;
import com.example.projetofinanceiro.repository.UserRepository;
import com.example.projetofinanceiro.service.TokenService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("auth")
public class AuthenticationController {
    @Autowired
    private AuthenticationManager authenticationManager;
    @Autowired
    private UserRepository repository;
    @Autowired
    private TokenService tokenService;
    @Autowired
    private CategoryRepository categoryRepository;

    @PostMapping("/login")
    public ResponseEntity login(@RequestBody @Valid AuthenticationDTO data){
        var usernamePassword = new UsernamePasswordAuthenticationToken(data.email(), data.password());
        var auth = this.authenticationManager.authenticate(usernamePassword);

        var token = tokenService.generateToken((User) auth.getPrincipal());

        return ResponseEntity.ok(new LoginResponseDTO(token));
    }

    @PostMapping("/register")
    public ResponseEntity register(@RequestBody @Valid RegisterDTO data){
        if(this.repository.findByEmail(data.email()) != null) return ResponseEntity.badRequest().build();

        String encryptedPassword = new BCryptPasswordEncoder().encode(data.password());
        User newUser = new User(data.name(), data.email(), encryptedPassword);

        this.repository.save(newUser);
        createDefaultCategories(newUser);

        return ResponseEntity.ok().build();
    }

    private void createDefaultCategories(User user) {
        List<Category> defaultCategories = Arrays.asList(
            new Category("Moradia", TransactionType.EXPENSE, user),
            new Category("Alimentação", TransactionType.EXPENSE, user),
            new Category("Transporte", TransactionType.EXPENSE, user),
            new Category("Lazer", TransactionType.EXPENSE, user),
            new Category("Estudos", TransactionType.EXPENSE, user),
            new Category("Salário", TransactionType.INCOME, user),
            new Category("Investimentos", TransactionType.EXPENSE, user)
        );
        categoryRepository.saveAll(defaultCategories);
    }
}
