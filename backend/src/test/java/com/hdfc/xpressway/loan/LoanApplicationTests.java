package com.hdfc.xpressway.loan;

import static org.assertj.core.api.Assertions.assertThat;

import com.hdfc.xpressway.loan.model.EmploymentType;
import com.hdfc.xpressway.loan.model.LoanApplication;
import com.hdfc.xpressway.loan.model.LoanStatus;
import com.hdfc.xpressway.loan.service.LoanService;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.graphql.tester.AutoConfigureGraphQlTester;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.graphql.test.tester.GraphQlTester;

@SpringBootTest
@AutoConfigureGraphQlTester
class LoanApplicationTests {

    @Autowired
    private LoanService loanService;

    @Autowired
    private GraphQlTester graphQlTester;

    @Test
    void calculatesStandardReducingBalanceEmiAt10Point5Percent() {
        double emi = loanService.calculateMonthlyEmi(500000.0, 36);
        assertThat(emi).isEqualTo(16251.22);
    }

    @Test
    void determinesStatusBasedOnIncomeAndMultiplierCap() {
        assertThat(loanService.determineStatus(25000.0, 500000.0))
                .isEqualTo(LoanStatus.PRE_APPROVED);
        assertThat(loanService.determineStatus(24999.0, 100000.0))
                .isEqualTo(LoanStatus.UNDER_REVIEW);
        assertThat(loanService.determineStatus(30000.0, 600001.0))
                .isEqualTo(LoanStatus.UNDER_REVIEW);
    }

    @Test
    void submitsQueriesAndNormalizesPanViaGraphQl() {
        String submitMutation = """
                mutation Submit($input: LoanApplicationInput!) {
                  submitLoanApplication(input: $input) {
                    id
                    fullName
                    panNumber
                    emi
                    status
                    createdAt
                  }
                }
                """;

        Map<String, Object> input = Map.of(
                "fullName", "Aarav Sharma",
                "panNumber", "abcde1234f",
                "mobile", "9876543210",
                "email", "aarav@example.com",
                "employmentType", EmploymentType.SALARIED.name(),
                "companyName", "Infosys Limited",
                "monthlyIncome", 60000.0,
                "loanAmount", 500000.0,
                "tenureMonths", 36
        );

        LoanApplication saved = graphQlTester.document(submitMutation)
                .variable("input", input)
                .execute()
                .path("submitLoanApplication")
                .entity(LoanApplication.class)
                .get();

        assertThat(saved.getId()).isNotBlank();
        assertThat(saved.getPanNumber()).isEqualTo("ABCDE1234F");
        assertThat(saved.getStatus()).isEqualTo(LoanStatus.PRE_APPROVED);
        assertThat(saved.getEmi()).isEqualTo(16251.22);

        graphQlTester.document("""
                        query GetApp($id: ID!) {
                          getApplication(id: $id) {
                            id
                            panNumber
                            status
                          }
                        }
                        """)
                .variable("id", saved.getId())
                .execute()
                .path("getApplication.panNumber")
                .entity(String.class)
                .isEqualTo("ABCDE1234F");

        graphQlTester.document("""
                        query {
                          allApplications {
                            id
                          }
                        }
                        """)
                .execute()
                .path("allApplications")
                .entityList(LoanApplication.class)
                .hasSizeGreaterThan(0);
    }
}
