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

@WebServlet("/biogas")
public class BiogasServlet extends HttpServlet {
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

        long defaultCattle = animals.stream().filter(a -> "Cattle".equalsIgnoreCase(a.getSpecies())).count();
        long defaultGoats = animals.stream().filter(a -> "Goat".equalsIgnoreCase(a.getSpecies()) || "Sheep".equalsIgnoreCase(a.getSpecies())).count();
        long defaultPoultry = 500;

        // Custom parameters from sliders/form if submitted
        String cParam = request.getParameter("cattleCount");
        String gParam = request.getParameter("goatCount");
        String pParam = request.getParameter("poultryCount");

        long cattle = (cParam != null && !cParam.isEmpty()) ? Long.parseLong(cParam) : defaultCattle;
        long goats = (gParam != null && !gParam.isEmpty()) ? Long.parseLong(gParam) : defaultGoats;
        long poultry = (pParam != null && !pParam.isEmpty()) ? Long.parseLong(pParam) : defaultPoultry;

        // Scientific formulas:
        // Cattle manure: 28 kg/day, biogas yield: 0.040 m3/kg
        // Goats/sheep manure: 1.5 kg/day, biogas yield: 0.055 m3/kg
        // Poultry manure: 0.15 kg/day, biogas yield: 0.070 m3/kg
        double dailyManureKg = cattle * 28.0 + goats * 1.5 + poultry * 0.15;
        double dailyBiogasM3 = cattle * 28.0 * 0.040 + goats * 1.5 * 0.055 + poultry * 0.15 * 0.070;
        double dailyMethaneM3 = dailyBiogasM3 * 0.60;
        double dailyElectricityKwh = dailyBiogasM3 * 2.14;
        double monthlyLpgKg = dailyBiogasM3 * 30.0 * 0.43;
        double monthlyBioFertilizerKg = dailyManureKg * 30.0 * 0.22;
        double monthlyLpgSavingsBdt = (monthlyLpgKg / 12.0) * 1500.0;
        double monthlyFertilizerSavingsBdt = monthlyBioFertilizerKg * 18.0;
        double monthlySavingsBdt = monthlyLpgSavingsBdt + monthlyFertilizerSavingsBdt;
        double co2OffsetKgMonthly = dailyBiogasM3 * 30.0 * 2.30;

        request.setAttribute("cattleCount", cattle);
        request.setAttribute("goatCount", goats);
        request.setAttribute("poultryCount", poultry);
        request.setAttribute("dailyManureKg", Math.round(dailyManureKg * 10.0) / 10.0);
        request.setAttribute("dailyBiogasM3", Math.round(dailyBiogasM3 * 100.0) / 100.0);
        request.setAttribute("dailyMethaneM3", Math.round(dailyMethaneM3 * 100.0) / 100.0);
        request.setAttribute("dailyElectricityKwh", Math.round(dailyElectricityKwh * 10.0) / 10.0);
        request.setAttribute("monthlyLpgKg", Math.round(monthlyLpgKg * 10.0) / 10.0);
        request.setAttribute("monthlyLpgCylinders", Math.round((monthlyLpgKg / 12.0) * 100.0) / 100.0);
        request.setAttribute("monthlyBioFertilizerKg", Math.round(monthlyBioFertilizerKg * 10.0) / 10.0);
        request.setAttribute("monthlyLpgSavingsBdt", Math.round(monthlyLpgSavingsBdt * 100.0) / 100.0);
        request.setAttribute("monthlyFertilizerSavingsBdt", Math.round(monthlyFertilizerSavingsBdt * 100.0) / 100.0);
        request.setAttribute("monthlySavingsBdt", Math.round(monthlySavingsBdt * 100.0) / 100.0);
        request.setAttribute("co2OffsetKgMonthly", Math.round(co2OffsetKgMonthly * 10.0) / 10.0);

        RequestDispatcher dispatcher = request.getRequestDispatcher("/biogas.jsp");
        dispatcher.forward(request, response);
    }
}
