package com.hdfc.xpressway.loan;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = "com.hdfc.xpressway")
@EntityScan("com.hdfc.xpressway")
@EnableJpaRepositories("com.hdfc.xpressway")
public class LoanApplicationBackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(LoanApplicationBackendApplication.class, args);
    }
}
