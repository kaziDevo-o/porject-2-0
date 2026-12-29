package com.smartfarm.controller;

import com.smartfarm.dao.AlertDAO;
import com.smartfarm.model.Alert;

import javax.servlet.RequestDispatcher;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import java.util.stream.Collectors;

@WebServlet("/alerts")
public class AlertServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;
    private AlertDAO alertDAO;

    @Override
    public void init() {
        alertDAO = new AlertDAO();
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        List<Alert> allAlerts = alertDAO.selectAllAlerts();

        String category = request.getParameter("category");
        String severity = request.getParameter("severity");

        List<Alert> filtered = allAlerts;
        if (category != null && !category.isEmpty() && !"All".equalsIgnoreCase(category)) {
            filtered = filtered.stream().filter(a -> a.getCategory().equalsIgnoreCase(category)).collect(Collectors.toList());
        }
        if (severity != null && !severity.isEmpty() && !"All".equalsIgnoreCase(severity)) {
            filtered = filtered.stream().filter(a -> a.getSeverity().equalsIgnoreCase(severity)).collect(Collectors.toList());
        }

        long unreadCount = allAlerts.stream().filter(a -> !a.isResolved()).count();

        request.setAttribute("alerts", filtered);
        request.setAttribute("unreadCount", unreadCount);
        request.setAttribute("selectedCategory", category != null ? category : "All");
        request.setAttribute("selectedSeverity", severity != null ? severity : "All");

        RequestDispatcher dispatcher = request.getRequestDispatcher("/alerts.jsp");
        dispatcher.forward(request, response);
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        String alertIdStr = request.getParameter("alertId");
        if (alertIdStr != null && !alertIdStr.isEmpty()) {
            int alertId = Integer.parseInt(alertIdStr);
            alertDAO.resolveAlert(alertId);
        }

        response.sendRedirect(request.getContextPath() + "/alerts?resolved=true");
    }
}
