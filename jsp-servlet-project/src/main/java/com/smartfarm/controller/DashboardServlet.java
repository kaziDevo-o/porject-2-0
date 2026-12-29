package com.smartfarm.controller;

import com.smartfarm.dao.AlertDAO;
import com.smartfarm.dao.AnimalDAO;
import com.smartfarm.dao.FeedDAO;
import com.smartfarm.dao.ProductionDAO;
import com.smartfarm.model.Alert;
import com.smartfarm.model.Animal;
import com.smartfarm.model.FeedItem;
import com.smartfarm.model.ProductionLog;

import javax.servlet.RequestDispatcher;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;

@WebServlet("/dashboard")
public class DashboardServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;
    private AnimalDAO animalDAO;
    private AlertDAO alertDAO;
    private FeedDAO feedDAO;
    private ProductionDAO productionDAO;

    @Override
    public void init() {
        animalDAO = new AnimalDAO();
        alertDAO = new AlertDAO();
        feedDAO = new FeedDAO();
        productionDAO = new ProductionDAO();
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        List<Animal> animals = animalDAO.selectAllAnimals();
        List<Alert> alerts = alertDAO.selectAllAlerts();
        List<FeedItem> feeds = feedDAO.selectAllFeeds();
        List<ProductionLog> logs = productionDAO.selectAllLogs();

        // Calculate KPI metrics
        long totalCattle = animals.stream().filter(a -> "Cattle".equalsIgnoreCase(a.getSpecies())).count();
        long totalGoats = animals.stream().filter(a -> "Goat".equalsIgnoreCase(a.getSpecies())).count();
        long totalSheep = animals.stream().filter(a -> "Sheep".equalsIgnoreCase(a.getSpecies())).count();
        long sickCount = animals.stream().filter(a -> "Under Treatment".equalsIgnoreCase(a.getStatus()) || "Quarantined".equalsIgnoreCase(a.getStatus())).count();
        long lactatingCount = animals.stream().filter(a -> "Lactating".equalsIgnoreCase(a.getStatus())).count();
        long unreadAlerts = alerts.stream().filter(a -> !a.isResolved()).count();
        long lowFeedCount = feeds.stream().filter(FeedItem::isLowStock).count();

        double todayMilkLiters = logs.stream()
                .filter(l -> "Cattle".equalsIgnoreCase(l.getSpecies()))
                .mapToDouble(ProductionLog::getYieldQuantity).sum();

        // Biogas calculations: Cattle 28kg/day (0.040 m3/kg), Goats 1.5kg/day (0.055 m3/kg), 500 layers poultry 0.15kg/day (0.070 m3/kg)
        double dailyManureKg = totalCattle * 28 + (totalGoats + totalSheep) * 1.5 + 500 * 0.15;
        double dailyBiogasM3 = totalCattle * 28 * 0.040 + (totalGoats + totalSheep) * 1.5 * 0.055 + 500 * 0.15 * 0.070;
        double dailyElectricityKwh = dailyBiogasM3 * 2.14;
        double monthlyLpgKg = dailyBiogasM3 * 30 * 0.43;
        double monthlyBioFertilizerKg = dailyManureKg * 30 * 0.22;
        double monthlySavingsBdt = (monthlyLpgKg / 12.0) * 1500.0 + monthlyBioFertilizerKg * 18.0;

        // Barn Sensor defaults (THI Index = 74.2 Moderate Heat Stress)
        double barnTemp = 28.5;
        double barnHumidity = 72.0;
        double barnThi = 0.8 * barnTemp + (barnHumidity / 100.0) * (barnTemp - 14.4) + 46.4;

        // Set request attributes
        request.setAttribute("animals", animals);
        request.setAttribute("totalAnimals", animals.size());
        request.setAttribute("totalCattle", totalCattle);
        request.setAttribute("totalGoats", totalGoats);
        request.setAttribute("totalSheep", totalSheep);
        request.setAttribute("sickCount", sickCount);
        request.setAttribute("lactatingCount", lactatingCount);
        request.setAttribute("unreadAlerts", unreadAlerts);
        request.setAttribute("lowFeedCount", lowFeedCount);
        request.setAttribute("todayMilkLiters", todayMilkLiters);
        request.setAttribute("alerts", alerts);
        request.setAttribute("feeds", feeds);

        request.setAttribute("dailyManureKg", Math.round(dailyManureKg * 10.0) / 10.0);
        request.setAttribute("dailyBiogasM3", Math.round(dailyBiogasM3 * 100.0) / 100.0);
        request.setAttribute("dailyElectricityKwh", Math.round(dailyElectricityKwh * 10.0) / 10.0);
        request.setAttribute("monthlyLpgKg", Math.round(monthlyLpgKg * 10.0) / 10.0);
        request.setAttribute("monthlyBioFertilizerKg", Math.round(monthlyBioFertilizerKg * 10.0) / 10.0);
        request.setAttribute("monthlySavingsBdt", Math.round(monthlySavingsBdt * 100.0) / 100.0);

        request.setAttribute("barnTemp", barnTemp);
        request.setAttribute("barnHumidity", barnHumidity);
        request.setAttribute("barnThi", barnThi);

        RequestDispatcher dispatcher = request.getRequestDispatcher("/dashboard.jsp");
        dispatcher.forward(request, response);
    }
}
