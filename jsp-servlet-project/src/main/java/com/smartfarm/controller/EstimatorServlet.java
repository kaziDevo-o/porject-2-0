package com.smartfarm.controller;

import com.smartfarm.dao.AnimalDAO;
import com.smartfarm.model.Animal;

import javax.servlet.RequestDispatcher;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;

@WebServlet("/estimator")
public class EstimatorServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;
    private AnimalDAO animalDAO;

    @Override
    public void init() {
        animalDAO = new AnimalDAO();
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        List<Animal> animals = animalDAO.selectAllAnimals();

        // Default test values: Heart girth 185 cm, Body length 150 cm for cattle
        String girthParam = request.getParameter("girthCm");
        String lengthParam = request.getParameter("lengthCm");
        String speciesParam = request.getParameter("species");
        String bcsParam = request.getParameter("bcs");
        String selectedTag = request.getParameter("selectedTag");

        double girthCm = girthParam != null ? Double.parseDouble(girthParam) : 185.0;
        double lengthCm = lengthParam != null ? Double.parseDouble(lengthParam) : 150.0;
        String species = speciesParam != null ? speciesParam : "Cattle";
        double bcs = bcsParam != null ? Double.parseDouble(bcsParam) : 3.25;

        // Shaeffer's Metric Formula:
        // Cattle: Weight (kg) = (Girth^2 * Length) / 10840
        // Small ruminants (Goat/Sheep): Weight (kg) = (Girth^2 * Length) / 8750
        double divisor = ("Goat".equalsIgnoreCase(species) || "Sheep".equalsIgnoreCase(species)) ? 8750.0 : 10840.0;
        double estimatedWeightKg = (girthCm * girthCm * lengthCm) / divisor;
        estimatedWeightKg = Math.round(estimatedWeightKg * 10.0) / 10.0;

        // Estimated Dry Matter Intake (DMI): roughly 3.0% of live body weight
        double estimatedDailyDmiKg = Math.round(estimatedWeightKg * 0.030 * 10.0) / 10.0;

        // BCS Health Assessment
        String bcsEvaluation;
        String bcsColorClass;
        if (bcs < 2.5) {
            bcsEvaluation = "Underconditioned / Lean (Require Energy Supplementation)";
            bcsColorClass = "text-rose-700 bg-rose-50 border-rose-200";
        } else if (bcs <= 3.75) {
            bcsEvaluation = "Optimal Healthy Condition (Target Range for Peak Productivity)";
            bcsColorClass = "text-emerald-700 bg-emerald-50 border-emerald-200";
        } else {
            bcsEvaluation = "Overconditioned / Obese (Risk of Fatty Liver / Calving Difficulty)";
            bcsColorClass = "text-amber-700 bg-amber-50 border-amber-200";
        }

        request.setAttribute("animals", animals);
        request.setAttribute("girthCm", girthCm);
        request.setAttribute("lengthCm", lengthCm);
        request.setAttribute("species", species);
        request.setAttribute("bcs", bcs);
        request.setAttribute("selectedTag", selectedTag);
        request.setAttribute("estimatedWeightKg", estimatedWeightKg);
        request.setAttribute("estimatedDailyDmiKg", estimatedDailyDmiKg);
        request.setAttribute("bcsEvaluation", bcsEvaluation);
        request.setAttribute("bcsColorClass", bcsColorClass);

        RequestDispatcher dispatcher = request.getRequestDispatcher("/estimator.jsp");
        dispatcher.forward(request, response);
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        String action = request.getParameter("action");
        if ("saveToAnimal".equalsIgnoreCase(action)) {
            String tagId = request.getParameter("tagId");
            double weight = Double.parseDouble(request.getParameter("weightKg"));
            double bcs = Double.parseDouble(request.getParameter("bcs"));

            animalDAO.updateWeightAndBCS(tagId, weight, bcs);
            response.sendRedirect(request.getContextPath() + "/animals?action=view&tag=" + tagId + "&updated=true");
            return;
        }

        doGet(request, response);
    }
}
