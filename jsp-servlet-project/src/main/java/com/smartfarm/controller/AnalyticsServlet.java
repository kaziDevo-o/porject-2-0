package com.smartfarm.controller;

import com.smartfarm.dao.AnimalDAO;
import com.smartfarm.dao.FeedDAO;
import com.smartfarm.dao.ProductionDAO;
import com.smartfarm.model.Animal;
import com.smartfarm.model.FeedItem;
import com.smartfarm.model.ProductionLog;

import javax.servlet.RequestDispatcher;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import java.io.IOException;
import java.util.List;

@WebServlet("/analytics")
public class AnalyticsServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;
    private static final double MILK_PRICE_BDT_PER_L = 75.0;
    private static final double LPG_CYLINDER_BDT = 1500.0;
    private static final double FERTILIZER_BDT_PER_KG = 18.0;
    private static final double MONTHLY_VET_BDT = 18000.0;
    private static final double MONTHLY_LABOR_BDT = 24000.0;

    private AnimalDAO animalDAO;
    private FeedDAO feedDAO;
    private ProductionDAO productionDAO;

    @Override
    public void init() {
        animalDAO = new AnimalDAO();
        feedDAO = new FeedDAO();
        productionDAO = new ProductionDAO();
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        // Role-Based Access Control: Monthly Report is strictly Owner-only
        HttpSession session = request.getSession(false);
        if (session == null || session.getAttribute("userRole") == null) {
            response.sendRedirect(request.getContextPath() + "/login?authRequired=true");
            return;
        }
        String role = String.valueOf(session.getAttribute("userRole"));
        boolean isOwner = role.toLowerCase().contains("owner");
        if (!isOwner) {
            response.sendRedirect(request.getContextPath() + "/dashboard?accessDenied=report");
            return;
        }

        List<Animal> animals = animalDAO.selectAllAnimals();
        List<FeedItem> feeds = feedDAO.selectAllFeeds();
        List<ProductionLog> logs = productionDAO.selectAllLogs();

        // 1. Production Financials (BDT / ৳)
        double dailyMilkVolume = logs.stream()
                .filter(l -> "Cattle".equalsIgnoreCase(l.getSpecies()))
                .mapToDouble(ProductionLog::getYieldQuantity).sum();
        double monthlyMilkRevenue = dailyMilkVolume * 30.0 * MILK_PRICE_BDT_PER_L;

        // 2. Feed Costs (BDT / ৳)
        double dailyFeedCost = feeds.stream().mapToDouble(FeedItem::getDailyCost).sum();
        double monthlyFeedCost = dailyFeedCost * 30.0;

        // 3. Biogas Value (BDT / ৳)
        long cattleCount = animals.stream().filter(a -> "Cattle".equalsIgnoreCase(a.getSpecies())).count();
        long smallRuminants = animals.stream().filter(a -> "Goat".equalsIgnoreCase(a.getSpecies()) || "Sheep".equalsIgnoreCase(a.getSpecies())).count();
        double dailyBiogasM3 = cattleCount * 28.0 * 0.040 + smallRuminants * 1.5 * 0.055 + 500 * 0.15 * 0.070;
        double monthlyBiogasSavings = (dailyBiogasM3 * 30.0 * 0.43 / 12.0) * LPG_CYLINDER_BDT
                + (cattleCount * 28.0 + smallRuminants * 1.5 + 75.0) * 30.0 * 0.22 * FERTILIZER_BDT_PER_KG;

        // 4. Net Operating Margin (BDT / ৳)
        double monthlyNetIncome = (monthlyMilkRevenue + monthlyBiogasSavings) - monthlyFeedCost - (MONTHLY_VET_BDT + MONTHLY_LABOR_BDT);

        // 5. Herd Health Ratios
        long healthyCount = animals.stream().filter(a -> "Healthy".equalsIgnoreCase(a.getStatus())).count();
        long lactatingCount = animals.stream().filter(a -> "Lactating".equalsIgnoreCase(a.getStatus())).count();
        long pregnantCount = animals.stream().filter(a -> "Pregnant".equalsIgnoreCase(a.getStatus())).count();
        long treatmentCount = animals.stream().filter(a -> "Under Treatment".equalsIgnoreCase(a.getStatus()) || "Quarantined".equalsIgnoreCase(a.getStatus())).count();

        request.setAttribute("dailyMilkVolume", Math.round(dailyMilkVolume * 10.0) / 10.0);
        request.setAttribute("milkPriceBdt", MILK_PRICE_BDT_PER_L);
        request.setAttribute("monthlyMilkRevenue", Math.round(monthlyMilkRevenue * 100.0) / 100.0);
        request.setAttribute("dailyFeedCost", Math.round(dailyFeedCost * 100.0) / 100.0);
        request.setAttribute("monthlyFeedCost", Math.round(monthlyFeedCost * 100.0) / 100.0);
        request.setAttribute("monthlyBiogasSavings", Math.round(monthlyBiogasSavings * 100.0) / 100.0);
        request.setAttribute("monthlyVetCost", MONTHLY_VET_BDT);
        request.setAttribute("monthlyLaborCost", MONTHLY_LABOR_BDT);
        request.setAttribute("monthlyGrossRevenue", Math.round((monthlyMilkRevenue + monthlyBiogasSavings) * 100.0) / 100.0);
        request.setAttribute("monthlyNetIncome", Math.round(monthlyNetIncome * 100.0) / 100.0);

        request.setAttribute("healthyCount", healthyCount);
        request.setAttribute("lactatingCount", lactatingCount);
        request.setAttribute("pregnantCount", pregnantCount);
        request.setAttribute("treatmentCount", treatmentCount);
        request.setAttribute("totalHerd", animals.size());

        RequestDispatcher dispatcher = request.getRequestDispatcher("/analytics.jsp");
        dispatcher.forward(request, response);
    }
}
