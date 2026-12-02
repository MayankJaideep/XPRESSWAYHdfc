package com.hdfc.xpressway.loan;

import static org.assertj.core.api.Assertions.assertThat;

import com.hdfc.xpressway.loan.model.EmploymentType;
import com.hdfc.xpressway.loan.model.JourneyMode;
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
        assertThat(loanService.determineStatus(25000.0, 500000.0)).isEqualTo(LoanStatus.PRE_APPROVED);
        assertThat(loanService.determineStatus(24999.0, 100000.0)).isEqualTo(LoanStatus.UNDER_REVIEW);
        assertThat(loanService.determineStatus(30000.0, 600001.0)).isEqualTo(LoanStatus.UNDER_REVIEW);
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
                    journeyMode
                    rmCode
                    callbackRequested
                    createdAt
                  }
                }
                """;

        Map<String, Object> input = Map.ofEntries(
                Map.entry("fullName", "Aarav Sharma"),
                Map.entry("panNumber", "abcde1234f"),
                Map.entry("mobile", "9876543210"),
                Map.entry("email", "aarav@example.com"),
                Map.entry("employmentType", EmploymentType.SALARIED.name()),
                Map.entry("companyName", "Infosys Limited"),
                Map.entry("monthlyIncome", 60000.0),
                Map.entry("loanAmount", 500000.0),
                Map.entry("tenureMonths", 36),
                Map.entry("journeyMode", JourneyMode.UNASSISTED.name()),
                Map.entry("callbackRequested", false)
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
        assertThat(saved.getJourneyMode()).isEqualTo(JourneyMode.UNASSISTED);
        assertThat(saved.getEmi()).isEqualTo(16251.22);

        graphQlTester.document("""
                        query GetApp($id: ID!) {
                          getApplication(id: $id) { id panNumber status journeyMode }
                        }
                        """)
                .variable("id", saved.getId())
                .execute()
                .path("getApplication.panNumber")
                .entity(String.class)
                .isEqualTo("ABCDE1234F");
    }

    @Test
    void assistedDraftAndCallbackFlowWorks() {
        String draftMutation = """
                mutation SaveDraft($input: LoanApplicationInput!) {
                  saveAssistedDraft(input: $input) { id status journeyMode rmCode callbackRequested }
                }
                """;
        Map<String, Object> input = Map.ofEntries(
                Map.entry("fullName", "Riya Sen"),
                Map.entry("panNumber", "pqrst1234k"),
                Map.entry("mobile", "9998887776"),
                Map.entry("email", "riya@example.com"),
                Map.entry("employmentType", EmploymentType.SALARIED.name()),
                Map.entry("companyName", "HDFC Ltd"),
                Map.entry("monthlyIncome", 30000.0),
                Map.entry("loanAmount", 700000.0),
                Map.entry("tenureMonths", 48),
                Map.entry("journeyMode", JourneyMode.ASSISTED.name()),
                Map.entry("rmCode", "hdfc-rm-1042"),
                Map.entry("assistedNotes", "Prefilled by RM"),
                Map.entry("callbackRequested", false)
        );
        LoanApplication draft = graphQlTester.document(draftMutation).variable("input", input).execute()
                .path("saveAssistedDraft").entity(LoanApplication.class).get();
        assertThat(draft.getStatus()).isEqualTo(LoanStatus.DRAFT_ASSISTED);
        assertThat(draft.getRmCode()).isEqualTo("HDFC-RM-1042");

        graphQlTester.document("""
                mutation Req($id: ID, $mobile: String!, $rmCode: String) {
                  requestCallback(applicationId: $id, mobile: $mobile, rmCode: $rmCode)
                }
                """)
                .variable("id", draft.getId())
                .variable("mobile", "9998887776")
                .variable("rmCode", "HDFC-RM-1042")
                .execute()
                .path("requestCallback")
                .entity(Boolean.class)
                .isEqualTo(true);
    }
}
