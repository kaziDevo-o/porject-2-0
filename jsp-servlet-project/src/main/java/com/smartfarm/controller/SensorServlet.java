package com.smartfarm.controller;

import javax.servlet.RequestDispatcher;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;

@WebServlet("/sensors")
public class SensorServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;

    // Default simulated live sensor states
    private static double temperature = 28.5;
    private static double humidity = 74.0;
    private static double ammoniaPpm = 14.2;
    private static double carbonDioxidePpm = 1150.0;
    private static double airVelocityMps = 1.2;
    private static boolean exhaustFanActive = true;
    private static boolean coolingMistersActive = false;

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        String action = request.getParameter("action");
        if ("toggleFan".equalsIgnoreCase(action)) {
            exhaustFanActive = !exhaustFanActive;
            response.sendRedirect(request.getContextPath() + "/sensors?fanUpdated=true");
            return;
        } else if ("toggleMisters".equalsIgnoreCase(action)) {
            coolingMistersActive = !coolingMistersActive;
            response.sendRedirect(request.getContextPath() + "/sensors?misterUpdated=true");
            return;
        } else if ("simulate".equalsIgnoreCase(action)) {
            String tempParam = request.getParameter("temperature");
            String humParam = request.getParameter("humidity");
            String nh3Param = request.getParameter("ammonia");
            if (tempParam != null) try { temperature = Double.parseDouble(tempParam); } catch (Exception ignored) {}
            if (humParam != null) try { humidity = Double.parseDouble(humParam); } catch (Exception ignored) {}
            if (nh3Param != null) try { ammoniaPpm = Double.parseDouble(nh3Param); } catch (Exception ignored) {}
            response.sendRedirect(request.getContextPath() + "/sensors?simulated=true");
            return;
        }

        // Calculate Temperature-Humidity Index (THI)
        // Standard NRC / Thom formula for cattle:
        // THI = (0.8 * T) + [(RH / 100) * (T - 14.4)] + 46.4
        double thi = (0.8 * temperature) + ((humidity / 100.0) * (temperature - 14.4)) + 46.4;
        thi = Math.round(thi * 10.0) / 10.0;

        String heatStressCategory;
        String stressBadgeClass;
        if (thi < 68.0) {
            heatStressCategory = "Optimal Comfort";
            stressBadgeClass = "bg-emerald-100 text-emerald-800 border-emerald-300";
        } else if (thi <= 74.0) {
            heatStressCategory = "Mild Heat Stress";
            stressBadgeClass = "bg-yellow-100 text-yellow-800 border-yellow-300";
        } else if (thi <= 79.0) {
            heatStressCategory = "Moderate Heat Stress";
            stressBadgeClass = "bg-amber-100 text-amber-800 border-amber-300";
        } else {
            heatStressCategory = "Severe Heat Stress";
            stressBadgeClass = "bg-rose-100 text-rose-800 border-rose-300";
        }

        // Ammonia status (Safe threshold < 20 ppm)
        String nh3Status = ammoniaPpm < 20.0 ? "Safe Air Quality" : "Excessive Ammonia Warning";

        request.setAttribute("temperature", temperature);
        request.setAttribute("humidity", humidity);
        request.setAttribute("ammoniaPpm", ammoniaPpm);
        request.setAttribute("carbonDioxidePpm", carbonDioxidePpm);
        request.setAttribute("airVelocityMps", airVelocityMps);
        request.setAttribute("exhaustFanActive", exhaustFanActive);
        request.setAttribute("coolingMistersActive", coolingMistersActive);
        request.setAttribute("thi", thi);
        request.setAttribute("heatStressCategory", heatStressCategory);
        request.setAttribute("stressBadgeClass", stressBadgeClass);
        request.setAttribute("nh3Status", nh3Status);

        RequestDispatcher dispatcher = request.getRequestDispatcher("/sensors.jsp");
        dispatcher.forward(request, response);
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        doGet(request, response);
    }
}
