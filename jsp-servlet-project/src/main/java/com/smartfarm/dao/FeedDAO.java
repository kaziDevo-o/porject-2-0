package com.smartfarm.dao;

import com.smartfarm.model.FeedItem;
import com.smartfarm.util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class FeedDAO {

    private static final List<FeedItem> memoryFeeds = new ArrayList<>();
    static {
        memoryFeeds.add(new FeedItem(1, "Super Napier Grass (Fresh Green)", "Roughage", 1250.0, 500.0, 5.0, 180.0, "Farm Fodder Plot 01", "2026-10-04"));
        memoryFeeds.add(new FeedItem(2, "Whole Plant Corn / Maize Silage", "Silage", 3400.0, 1000.0, 10.0, 120.0, "Agro Feeds Ltd.", "2026-09-28"));
        memoryFeeds.add(new FeedItem(3, "High-Lactation Compound Dairy Mash (18% CP)", "Concentrate", 420.0, 500.0, 46.0, 75.0, "Mega Feeds Bangladesh", "2026-09-25"));
        memoryFeeds.add(new FeedItem(4, "De-oiled Rice Bran (DORB)", "Concentrate", 850.0, 300.0, 26.0, 45.0, "Sultana Rice Mills", "2026-10-01"));
        memoryFeeds.add(new FeedItem(5, "Chelated Multi-Mineral & Vitamin Pre-mix", "Supplement", 35.0, 40.0, 250.0, 3.5, "Square Pharmaceuticals Agro", "2026-09-18"));
    }

    public List<FeedItem> selectAllFeeds() {
        Connection conn = DBConnection.getConnection();
        if (conn == null) return new ArrayList<>(memoryFeeds);

        List<FeedItem> list = new ArrayList<>();
        String sql = "SELECT * FROM feed_inventory ORDER BY id ASC";
        try (PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                list.add(new FeedItem(
                    rs.getInt("id"),
                    rs.getString("name"),
                    rs.getString("category"),
                    rs.getDouble("current_stock_kg"),
                    rs.getDouble("min_threshold_kg"),
                    rs.getDouble("cost_per_kg"),
                    rs.getDouble("daily_consumption_kg"),
                    rs.getString("supplier"),
                    rs.getString("last_restocked")
                ));
            }
        } catch (SQLException e) {
            System.err.println("FeedDAO Error: " + e.getMessage());
            return new ArrayList<>(memoryFeeds);
        }
        return list;
    }

    public boolean updateStock(int id, double newStockKg) {
        Connection conn = DBConnection.getConnection();
        if (conn == null) {
            for (FeedItem f : memoryFeeds) {
                if (f.getId() == id) {
                    f.setCurrentStockKg(newStockKg);
                    return true;
                }
            }
            return false;
        }

        String sql = "UPDATE feed_inventory SET current_stock_kg = ?, last_restocked = CURDATE() WHERE id = ?";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setDouble(1, newStockKg);
            ps.setInt(2, id);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            System.err.println("FeedDAO Error update: " + e.getMessage());
            return false;
        }
    }

    public boolean insertFeedItem(FeedItem item) {
        Connection conn = DBConnection.getConnection();
        if (conn == null) {
            item.setId(memoryFeeds.size() + 1);
            memoryFeeds.add(item);
            return true;
        }

        String sql = "INSERT INTO feed_inventory (name, category, current_stock_kg, min_threshold_kg, cost_per_kg, daily_consumption_kg, supplier, last_restocked) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, item.getName());
            ps.setString(2, item.getCategory());
            ps.setDouble(3, item.getCurrentStockKg());
            ps.setDouble(4, item.getMinThresholdKg());
            ps.setDouble(5, item.getCostPerKg());
            ps.setDouble(6, item.getDailyConsumptionKg());
            ps.setString(7, item.getSupplier());
            ps.setString(8, item.getLastRestocked());
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            System.err.println("FeedDAO Error insert: " + e.getMessage());
            item.setId(memoryFeeds.size() + 1);
            memoryFeeds.add(item);
            return true;
        }
    }
}
