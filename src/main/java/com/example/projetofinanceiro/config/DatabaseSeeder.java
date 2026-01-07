package com.example.projetofinanceiro.config;

import com.example.projetofinanceiro.model.*;
import com.example.projetofinanceiro.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Random;

@Component
@RequiredArgsConstructor
public class DatabaseSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final AccountRepository accountRepository;
    private final CategoryRepository categoryRepository;
    private final TransactionRepository transactionRepository;
    private final AssetRepository assetRepository;
    private final RecurringTransactionRepository recurringRepository;
    private final BudgetRepository budgetRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        try {
            System.out.println("Iniciando DatabaseSeeder...");
            
            User existingUser = userRepository.findByEmail("demo@lume.com");

            if (existingUser != null) {
                System.out.println("Limpando dados antigos do usuário demo...");
                // Ordem de deleção importa por causa das chaves estrangeiras
                transactionRepository.deleteAll(transactionRepository.findByUser(existingUser));
                assetRepository.deleteAll(assetRepository.findByUser(existingUser));
                recurringRepository.deleteAll(recurringRepository.findByUser(existingUser));
                // Budgets também precisam ser deletados se existirem
                // budgetRepository.deleteAll(budgetRepository.findByUser(existingUser)); // Se tiver implementado
                
                // Contas e Categorias podem ter constraints, mas como deletamos transações antes, deve ser ok
                accountRepository.deleteAll(accountRepository.findByUser(existingUser));
                categoryRepository.deleteAll(categoryRepository.findByUser(existingUser));
                
                userRepository.delete(existingUser);
                userRepository.flush(); // Força a deleção no banco
            }

            System.out.println("Criando novo usuário demo...");
            User newUser = new User();
            newUser.setName("Usuário Demo");
            newUser.setEmail("demo@lume.com");
            newUser.setPassword(passwordEncoder.encode("demo123"));
            User demoUser = userRepository.save(newUser); // SALVA O USUÁRIO PRIMEIRO

            // 2. Criar Conta Bancária
            Account demoAccount = new Account();
            demoAccount.setName("Conta Principal");
            demoAccount.setBank("Nubank");
            demoAccount.setInitialBalance(new BigDecimal("1500.00"));
            demoAccount.setType("CHECKING");
            demoAccount.setUser(demoUser);
            demoAccount = accountRepository.save(demoAccount);

            // 3. Criar Categorias
            Category catSalario = new Category("Salário", TransactionType.INCOME, demoUser);
            Category catAlimentacao = new Category("Alimentação", TransactionType.EXPENSE, demoUser);
            Category catLazer = new Category("Lazer", TransactionType.EXPENSE, demoUser);
            Category catTransporte = new Category("Transporte", TransactionType.EXPENSE, demoUser);
            Category catMoradia = new Category("Moradia", TransactionType.EXPENSE, demoUser);
            
            List<Category> categories = Arrays.asList(catSalario, catAlimentacao, catLazer, catTransporte, catMoradia);
            categoryRepository.saveAll(categories);

            // 4. Criar Ativos (Patrimônio)
            Asset car = new Asset();
            car.setName("Honda Civic 2020");
            car.setValue(new BigDecimal("85000.00"));
            car.setType(AssetType.VEHICLE);
            car.setUser(demoUser);
            assetRepository.save(car);

            Asset investments = new Asset();
            investments.setName("Reserva de Emergência");
            investments.setValue(new BigDecimal("15000.00"));
            investments.setType(AssetType.INVESTMENT);
            investments.setUser(demoUser);
            assetRepository.save(investments);

            // 5. Criar Transações
            LocalDate now = LocalDate.now();
            Random random = new Random();

            // Mês Passado
            LocalDate lastMonth = now.minusMonths(1).withDayOfMonth(15);
            for (int i = 0; i < 15; i++) {
                LocalDate date = lastMonth.plusDays(random.nextInt(10) - 5);
                createTransaction(demoUser, demoAccount, catAlimentacao, "Mercado", new BigDecimal(50 + random.nextInt(200)), TransactionType.EXPENSE, date);
                if (i % 3 == 0) createTransaction(demoUser, demoAccount, catLazer, "Cinema/Jantar", new BigDecimal(30 + random.nextInt(100)), TransactionType.EXPENSE, date);
                if (i % 5 == 0) createTransaction(demoUser, demoAccount, catTransporte, "Uber", new BigDecimal(15 + random.nextInt(30)), TransactionType.EXPENSE, date);
            }
            createTransaction(demoUser, demoAccount, catSalario, "Salário", new BigDecimal("4500.00"), TransactionType.INCOME, lastMonth.withDayOfMonth(5));

            // Mês Atual
            createTransaction(demoUser, demoAccount, catSalario, "Salário", new BigDecimal("4500.00"), TransactionType.INCOME, now.withDayOfMonth(5));
            
            for (int i = 0; i < 20; i++) {
                LocalDate date = now.minusDays(i);
                if (random.nextDouble() > 0.3) {
                    createTransaction(demoUser, demoAccount, catAlimentacao, "Padaria/Almoço", new BigDecimal(20 + random.nextInt(50)), TransactionType.EXPENSE, date);
                }
                if (i == 2) createTransaction(demoUser, demoAccount, catTransporte, "Abastecimento", new BigDecimal("250.00"), TransactionType.EXPENSE, date);
                if (i == 10) createTransaction(demoUser, demoAccount, catMoradia, "Aluguel", new BigDecimal("1200.00"), TransactionType.EXPENSE, date);
                if (i == 15) createTransaction(demoUser, demoAccount, catLazer, "Assinaturas", new BigDecimal("89.90"), TransactionType.EXPENSE, date);
            }

            System.out.println("Usuário de demonstração criado com sucesso!");

        } catch (Exception e) {
            System.err.println("ERRO CRÍTICO NO DATABASE SEEDER:");
            e.printStackTrace();
        }
    }

    private void createTransaction(User user, Account account, Category category, String description, BigDecimal amount, TransactionType type, LocalDate date) {
        Transaction t = new Transaction();
        t.setUser(user);
        t.setAccount(account);
        t.setCategory(category);
        t.setDescription(description);
        t.setAmount(amount);
        t.setType(type);
        t.setDate(date);
        transactionRepository.save(t);
    }
}
