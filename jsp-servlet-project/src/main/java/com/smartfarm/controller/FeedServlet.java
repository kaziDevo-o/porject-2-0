package com.smartfarm.controller;

import com.smartfarm.dao.FeedDAO;
import com.smartfarm.model.FeedItem;

import javax.servlet.RequestDispatcher;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;

@WebServlet("/feed")
public class FeedServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;
    private FeedDAO feedDAO;

    @Override
    public void init() {
        feedDAO = new FeedDAO();
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        List<FeedItem> feeds = feedDAO.selectAllFeeds();

        double totalStockKg = feeds.stream().mapToDouble(FeedItem::getCurrentStockKg).sum();
        double totalDailyConsumptionKg = feeds.stream().mapToDouble(FeedItem::getDailyConsumptionKg).sum();
        double totalDailyFeedCost = feeds.stream().mapToDouble(FeedItem::getDailyCost).sum();
        long lowStockCount = feeds.stream().filter(FeedItem::isLowStock).count();

        request.setAttribute("feeds", feeds);
        request.setAttribute("totalStockKg", Math.round(totalStockKg * 10.0) / 10.0);
        request.setAttribute("totalDailyConsumptionKg", Math.round(totalDailyConsumptionKg * 10.0) / 10.0);
        request.setAttribute("totalDailyFeedCost", Math.round(totalDailyFeedCost * 100.0) / 100.0);
        request.setAttribute("lowStockCount", lowStockCount);

        RequestDispatcher dispatcher = request.getRequestDispatcher("/feed.jsp");
        dispatcher.forward(request, response);
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        String action = request.getParameter("action");

        if ("restock".equalsIgnoreCase(action)) {
            int id = Integer.parseInt(request.getParameter("feedId"));
            double addedKg = Double.parseDouble(request.getParameter("addedStockKg"));
            
            // Find current stock and add
            List<FeedItem> list = feedDAO.selectAllFeeds();
            for (FeedItem f : list) {
                if (f.getId() == id) {
                    feedDAO.updateStock(id, f.getCurrentStockKg() + addedKg);
                    break;
                }
            }
            response.sendRedirect(request.getContextPath() + "/feed?restocked=true");
            return;
        }

        // Add new feed item
        String name = request.getParameter("name");
        String category = request.getParameter("category");
        double stock = Double.parseDouble(request.getParameter("currentStockKg"));
        double threshold = Double.parseDouble(request.getParameter("minThresholdKg"));
        double cost = Double.parseDouble(request.getParameter("costPerKg"));
        double consumption = Double.parseDouble(request.getParameter("dailyConsumptionKg"));
        String supplier = request.getParameter("supplier");
        String date = java.time.LocalDate.now().toString();

        FeedItem item = new FeedItem(0, name, category, stock, threshold, cost, consumption, supplier, date);
        feedDAO.insertFeedItem(item);

        response.sendRedirect(request.getContextPath() + "/feed?itemAdded=true");
    }
}
