package com.auca.backend.config;

import com.auca.backend.budget.BudgetDtos;
import com.auca.backend.budget.BudgetService;
import com.auca.backend.expense.ExpenseService;
import com.auca.backend.material.MaterialDtos;
import com.auca.backend.material.MaterialService;
import com.auca.backend.project.ProjectDtos;
import com.auca.backend.project.ProjectService;
import com.auca.backend.project.ProjectStatus;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.hamcrest.Matchers.hasSize;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:securitytestdb;DB_CLOSE_DELAY=-1",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.flyway.enabled=false",
        "app.cors.allowed-origins=http://localhost:5173"
})
class SecurityConfigTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private ProjectService projectService;

    @MockBean
    private MaterialService materialService;

    @MockBean
    private BudgetService budgetService;

    @MockBean
    private ExpenseService expenseService;

    @Test
    void dashboardReadEndpointsRequireAuthentication() throws Exception {
        mockMvc.perform(get("/api/projects"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/materials"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/materials/low-stock"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/budgets"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "ENGINEER")
    void authenticatedUsersCanReadDashboardDataAcrossModules() throws Exception {
        when(projectService.getAll()).thenReturn(List.of(project()));
        when(materialService.getAll()).thenReturn(List.of(material(false)));
        when(materialService.getLowStock()).thenReturn(List.of(material(true)));
        when(budgetService.getAll()).thenReturn(List.of(budget()));
        when(expenseService.getAll()).thenReturn(List.of());

        mockMvc.perform(get("/api/projects"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data", hasSize(1)));

        mockMvc.perform(get("/api/materials"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data", hasSize(1)));

        mockMvc.perform(get("/api/materials/low-stock"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].lowStock").value(true));

        mockMvc.perform(get("/api/budgets"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data", hasSize(1)));

        mockMvc.perform(get("/api/expenses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @WithMockUser(roles = "ENGINEER")
    void engineersCannotCreateProjects() throws Exception {
        mockMvc.perform(post("/api/projects")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(projectRequest())))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "LEADER")
    void leadersCanCreateProjects() throws Exception {
        when(projectService.create(any(ProjectDtos.ProjectRequest.class))).thenReturn(project());

        mockMvc.perform(post("/api/projects")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(projectRequest())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.message").value("Project created"));
    }

    @Test
    @WithMockUser(roles = "ACCOUNTANT")
    void accountantsCannotCreateMaterials() throws Exception {
        mockMvc.perform(post("/api/materials")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(materialRequest())))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "ENGINEER")
    void engineersCanCreateMaterials() throws Exception {
        when(materialService.create(any(MaterialDtos.MaterialRequest.class))).thenReturn(material(false));

        mockMvc.perform(post("/api/materials")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(materialRequest())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.message").value("Material added"));
    }

    @Test
    @WithMockUser(roles = "ENGINEER")
    void engineersCanReadButCannotUpdateBudgets() throws Exception {
        when(budgetService.getAll()).thenReturn(List.of(budget()));

        mockMvc.perform(get("/api/budgets"))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/budgets/project/1/allocated")
                        .with(csrf())
                        .param("amount", "1500"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "ACCOUNTANT")
    void accountantsCanUpdateBudgets() throws Exception {
        when(budgetService.updateAllocated(eq(1L), any(BigDecimal.class))).thenReturn(budget());

        mockMvc.perform(patch("/api/budgets/project/1/allocated")
                        .with(csrf())
                        .param("amount", "1500"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Budget updated"));
    }

    @Test
    void corsPreflightIsAllowedForConfiguredFrontendOrigin() throws Exception {
        mockMvc.perform(options("/api/projects")
                        .header("Origin", "http://localhost:5173")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"));
    }

    private static ProjectDtos.ProjectRequest projectRequest() {
        return new ProjectDtos.ProjectRequest(
                "Site Upgrade",
                "Upgrade works",
                "Kigali",
                ProjectStatus.IN_PROGRESS,
                LocalDate.of(2026, 1, 1),
                LocalDate.of(2026, 6, 30),
                25
        );
    }

    private static ProjectDtos.ProjectResponse project() {
        return new ProjectDtos.ProjectResponse(
                1L,
                "Site Upgrade",
                "Upgrade works",
                "Kigali",
                ProjectStatus.IN_PROGRESS,
                LocalDate.of(2026, 1, 1),
                LocalDate.of(2026, 6, 30),
                25
        );
    }

    private static MaterialDtos.MaterialRequest materialRequest() {
        return new MaterialDtos.MaterialRequest(
                "Cement",
                "Cement",
                100,
                "bags",
                BigDecimal.valueOf(12000),
                20,
                "Supplier"
        );
    }

    private static MaterialDtos.MaterialResponse material(boolean lowStock) {
        return new MaterialDtos.MaterialResponse(
                1L,
                "Cement",
                "Cement",
                lowStock ? 10 : 100,
                "bags",
                BigDecimal.valueOf(12000),
                BigDecimal.valueOf(lowStock ? 120000 : 1200000),
                20,
                "Supplier",
                lowStock
        );
    }

    private static BudgetDtos.BudgetResponse budget() {
        return new BudgetDtos.BudgetResponse(
                1L,
                1L,
                "Site Upgrade",
                BigDecimal.valueOf(2000),
                BigDecimal.valueOf(500),
                BigDecimal.valueOf(1500),
                25.0
        );
    }
}
