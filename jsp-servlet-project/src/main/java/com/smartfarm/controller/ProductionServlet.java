package com.smartfarm.controller;

import com.smartfarm.dao.AnimalDAO;
import com.smartfarm.dao.ProductionDAO;
import com.smartfarm.model.Animal;
import com.smartfarm.model.ProductionLog;

import javax.servlet.RequestDispatcher;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;

@WebServlet("/production")
public class ProductionServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;
    private ProductionDAO productionDAO;
    private AnimalDAO animalDAO;

    @Override
    public void init() {
        productionDAO = new ProductionDAO();
        animalDAO = new AnimalDAO();
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        List<ProductionLog> logs = productionDAO.selectAllLogs();
        List<Animal> animals = animalDAO.selectAllAnimals();

        double todayMilkLiters = logs.stream()
                .filter(l -> "Cattle".equalsIgnoreCase(l.getSpecies()))
                .mapToDouble(ProductionLog::getYieldQuantity).sum();

        double todayGoatMilkLiters = logs.stream()
                .filter(l -> "Goat".equalsIgnoreCase(l.getSpecies()))
                .mapToDouble(ProductionLog::getYieldQuantity).sum();

        double avgFat = logs.stream()
                .filter(l -> l.getFatPercentage() > 0)
                .mapToDouble(ProductionLog::getFatPercentage)
                .average().orElse(4.1);

        double avgSnf = logs.stream()
                .filter(l -> l.getSnfPercentage() > 0)
                .mapToDouble(ProductionLog::getSnfPercentage)
                .average().orElse(8.6);

        // Standard milk rate ৳75.00/L (BDT)
        double milkRateBdt = 75.0;
        double dailyMilkRevenue = (todayMilkLiters + todayGoatMilkLiters) * milkRateBdt;

        request.setAttribute("logs", logs);
        request.setAttribute("animals", animals);
        request.setAttribute("todayMilkLiters", todayMilkLiters);
        request.setAttribute("todayGoatMilkLiters", todayGoatMilkLiters);
        request.setAttribute("avgFat", Math.round(avgFat * 100.0) / 100.0);
        request.setAttribute("avgSnf", Math.round(avgSnf * 100.0) / 100.0);
        request.setAttribute("milkRateBdt", milkRateBdt);
        request.setAttribute("dailyMilkRevenue", Math.round(dailyMilkRevenue * 100.0) / 100.0);

        RequestDispatcher dispatcher = request.getRequestDispatcher("/production.jsp");
        dispatcher.forward(request, response);
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        String animalTag = request.getParameter("animalTag");
        String species = request.getParameter("species");
        String session = request.getParameter("session");
        double yieldQuantity = Double.parseDouble(request.getParameter("yieldQuantity"));
        double fat = 0.0;
        try { fat = Double.parseDouble(request.getParameter("fatPercentage")); } catch (Exception ignored) {}
        double snf = 0.0;
        try { snf = Double.parseDouble(request.getParameter("snfPercentage")); } catch (Exception ignored) {}
        String milker = request.getParameter("milker");
        String logDate = request.getParameter("logDate");
        if (logDate == null || logDate.isEmpty()) {
            logDate = java.time.LocalDate.now().toString();
        }

        ProductionLog log = new ProductionLog(0, animalTag, species, session, yieldQuantity, fat, snf, milker, logDate);
        productionDAO.insertLog(log);

        response.sendRedirect(request.getContextPath() + "/production?logged=true");
    }
}
