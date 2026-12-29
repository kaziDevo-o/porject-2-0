package com.smartfarm.controller;

import com.smartfarm.dao.AlertDAO;
import com.smartfarm.dao.AnimalDAO;
import com.smartfarm.dao.HealthDAO;
import com.smartfarm.model.Alert;
import com.smartfarm.model.Animal;
import com.smartfarm.model.HealthRecord;
import com.smartfarm.model.Vaccination;

import javax.servlet.RequestDispatcher;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;

@WebServlet("/health")
public class HealthServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;
    private HealthDAO healthDAO;
    private AnimalDAO animalDAO;
    private AlertDAO alertDAO;

    @Override
    public void init() {
        healthDAO = new HealthDAO();
        animalDAO = new AnimalDAO();
        alertDAO = new AlertDAO();
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        List<HealthRecord> records = healthDAO.selectAllHealthRecords();
        List<Vaccination> vaccinations = healthDAO.selectAllVaccinations();
        List<Animal> animals = animalDAO.selectAllAnimals();

        request.setAttribute("healthRecords", records);
        request.setAttribute("vaccinations", vaccinations);
        request.setAttribute("animals", animals);

        RequestDispatcher dispatcher = request.getRequestDispatcher("/health.jsp");
        dispatcher.forward(request, response);
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        String formType = request.getParameter("formType");

        if ("vaccination".equalsIgnoreCase(formType)) {
            String tag = request.getParameter("animalTag");
            String vaccineName = request.getParameter("vaccineName");
            String disease = request.getParameter("diseaseTarget");
            int dose = 1;
            try { dose = Integer.parseInt(request.getParameter("doseNumber")); } catch (Exception ignored) {}
            String adminDate = request.getParameter("administeredDate");
            String dueDate = request.getParameter("nextDueDate");
            String batch = request.getParameter("batchNumber");
            String vet = request.getParameter("veterinarian");
            String status = request.getParameter("status");

            Vaccination v = new Vaccination(0, tag, vaccineName, disease, dose, adminDate, dueDate, batch, vet, status != null ? status : "Completed");
            healthDAO.insertVaccination(v);

            response.sendRedirect(request.getContextPath() + "/health?vaccineAdded=true");
            return;
        }

        // Add Health Clinical Record
        String animalTag = request.getParameter("animalTag");
        String diagnosis = request.getParameter("diagnosis");
        String symptoms = request.getParameter("symptoms");
        String treatment = request.getParameter("treatment");
        String medication = request.getParameter("medication");
        String withdrawalEnds = request.getParameter("withdrawalEnds");
        String veterinarian = request.getParameter("veterinarian");
        String severity = request.getParameter("severity");
        double cost = 0.0;
        try { cost = Double.parseDouble(request.getParameter("treatmentCost")); } catch (Exception ignored) {}
        String recordDate = request.getParameter("recordDate");
        if (recordDate == null || recordDate.isEmpty()) {
            recordDate = java.time.LocalDate.now().toString();
        }

        HealthRecord record = new HealthRecord(0, animalTag, diagnosis, symptoms, treatment, medication, 
                (withdrawalEnds != null && !withdrawalEnds.trim().isEmpty()) ? withdrawalEnds : null, 
                veterinarian, severity, cost, recordDate);
        healthDAO.insertHealthRecord(record);

        // If withdrawal period is set, generate automated alert
        if (withdrawalEnds != null && !withdrawalEnds.trim().isEmpty()) {
            Alert alert = new Alert(0, "Milk Withholding Mandatory: " + animalTag, 
                "Treatment (" + medication + ") requires milk discard until " + withdrawalEnds + ".", 
                "Health", "critical", animalTag, false, "Just now");
            alertDAO.insertAlert(alert);
        }

        response.sendRedirect(request.getContextPath() + "/health?recordAdded=true");
    }
}
