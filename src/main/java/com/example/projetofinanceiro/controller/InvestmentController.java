package com.example.projetofinanceiro.controller;

import com.example.projetofinanceiro.model.Investment;
import com.example.projetofinanceiro.repository.InvestmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/investments")
@RequiredArgsConstructor
public class InvestmentController {

    private final InvestmentRepository investmentRepository;

    @GetMapping
    public List<Investment> getAllInvestments() {
        return investmentRepository.findAll();
    }

    @PostMapping
    public Investment createInvestment(@RequestBody Investment investment) {
        return investmentRepository.save(investment);
    }
}
