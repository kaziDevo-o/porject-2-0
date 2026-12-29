package com.smartfarm.dao;

import com.smartfarm.model.ProductionLog;
import com.smartfarm.util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class ProductionDAO {

    private static final List<ProductionLog> memoryLogs = new ArrayList<>();
    static {
        memoryLogs.add(new ProductionLog(1, "BD-COW-101", "Cattle", "Morning", 14.2, 3.9, 8.6, "Sujon Mia", "2026-10-06"));
        memoryLogs.add(new ProductionLog(2, "BD-COW-101", "Cattle", "Evening", 10.3, 4.1, 8.7, "Sujon Mia", "2026-10-06"));
        memoryLogs.add(new ProductionLog(3, "BD-COW-104", "Cattle", "Morning", 9.5, 4.6, 8.9, "Sujon Mia", "2026-10-06"));
        memoryLogs.add(new ProductionLog(4, "BD-COW-104", "Cattle", "Evening", 6.7, 4.7, 9.0, "Sujon Mia", "2026-10-06"));
        memoryLogs.add(new ProductionLog(5, "BD-COW-108", "Cattle", "Morning", 4.5, 3.2, 8.0, "Harun Rashid", "2026-10-06"));
        memoryLogs.add(new ProductionLog(6, "BD-GT-201", "Goat", "Morning", 0.9, 4.2, 8.5, "Harun Rashid", "2026-10-06"));
    }

    public List<ProductionLog> selectAllLogs() {
        Connection conn = DBConnection.getConnection();
        if (conn == null) return new ArrayList<>(memoryLogs);

        List<ProductionLog> list = new ArrayList<>();
        String sql = "SELECT * FROM production_logs ORDER BY id DESC";
        try (PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                list.add(new ProductionLog(
                    rs.getInt("id"),
                    rs.getString("animal_tag"),
                    rs.getString("species"),
                    rs.getString("session"),
                    rs.getDouble("yield_quantity"),
                    rs.getDouble("fat_percentage"),
                    rs.getDouble("snf_percentage"),
                    rs.getString("milker"),
                    rs.getString("log_date")
                ));
            }
        } catch (SQLException e) {
            System.err.println("ProductionDAO Error: " + e.getMessage());
            return new ArrayList<>(memoryLogs);
        }
        return list;
    }

    public List<ProductionLog> selectLogsByTag(String tagId) {
        List<ProductionLog> all = selectAllLogs();
        List<ProductionLog> filtered = new ArrayList<>();
        for (ProductionLog l : all) {
            if (l.getAnimalTag().equalsIgnoreCase(tagId)) {
                filtered.add(l);
            }
        }
        return filtered;
    }

    public boolean insertLog(ProductionLog log) {
        Connection conn = DBConnection.getConnection();
        if (conn == null) {
            log.setId(memoryLogs.size() + 1);
            memoryLogs.add(0, log);
            return true;
        }

        String sql = "INSERT INTO production_logs (animal_tag, species, session, yield_quantity, fat_percentage, snf_percentage, milker, log_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, log.getAnimalTag());
            ps.setString(2, log.getSpecies());
            ps.setString(3, log.getSession());
            ps.setDouble(4, log.getYieldQuantity());
            ps.setDouble(5, log.getFatPercentage());
            ps.setDouble(6, log.getSnfPercentage());
            ps.setString(7, log.getMilker());
            ps.setString(8, log.getLogDate());
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            System.err.println("ProductionDAO Error insert: " + e.getMessage());
            log.setId(memoryLogs.size() + 1);
            memoryLogs.add(0, log);
            return true;
        }
    }
}
