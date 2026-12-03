package com.hdfc.xpressway.loan;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.mongodb.config.EnableMongoAuditing;
import org.springframework.data.mongodb.repository.config.EnableMongoRepositories;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication(scanBasePackages = "com.hdfc.xpressway")
@EnableMongoRepositories(basePackages = "com.hdfc.xpressway")
@EnableScheduling
@EnableMongoAuditing
public class LoanApplicationBackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(LoanApplicationBackendApplication.class, args);
    }
}
