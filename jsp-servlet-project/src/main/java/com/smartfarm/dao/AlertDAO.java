package com.smartfarm.dao;

import com.smartfarm.model.Alert;
import com.smartfarm.util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class AlertDAO {

    private static final List<Alert> memoryAlerts = new ArrayList<>();
    static {
        memoryAlerts.add(new Alert(1, "Antibiotic Milk Withholding Active",
            "BD-COW-108 undergoing Cloxacillin treatment. Discard all milk until 2026-10-12.",
            "Health", "critical", "BD-COW-108", false, "10 mins ago"));
        memoryAlerts.add(new Alert(2, "Feed Inventory Low: Dairy Compound Mash",
            "Stock at 420 kg (safety buffer threshold 500 kg). Order restock within 48 hours.",
            "Feed", "warning", null, false, "1 hour ago"));
        memoryAlerts.add(new Alert(3, "Vaccination Booster Due in 9 Days",
            "BD-COW-112 Bovine Viral Diarrhea (BVD) Booster due on 2026-10-15.",
            "Vaccination", "info", "BD-COW-112", false, "3 hours ago"));
        memoryAlerts.add(new Alert(4, "Barn THI Heat Stress Warning",
            "Temperature-Humidity Index at 74.2. Turn on cooling exhaust fans and misters.",
            "Environment", "warning", null, false, "4 hours ago"));
    }

    public List<Alert> selectAllAlerts() {
        Connection conn = DBConnection.getConnection();
        if (conn == null) return new ArrayList<>(memoryAlerts);

        List<Alert> list = new ArrayList<>();
        String sql = "SELECT * FROM alerts ORDER BY id DESC";
        try (PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                list.add(new Alert(
                    rs.getInt("id"),
                    rs.getString("title"),
                    rs.getString("message"),
                    rs.getString("category"),
                    rs.getString("severity"),
                    rs.getString("related_tag"),
                    rs.getBoolean("is_resolved"),
                    rs.getString("created_at")
                ));
            }
        } catch (SQLException e) {
            System.err.println("AlertDAO Error: " + e.getMessage());
            return new ArrayList<>(memoryAlerts);
        }
        return list;
    }

    public boolean resolveAlert(int id) {
        Connection conn = DBConnection.getConnection();
        if (conn == null) {
            for (Alert a : memoryAlerts) {
                if (a.getId() == id) {
                    a.setResolved(true);
                    return true;
                }
            }
            return false;
        }

        String sql = "UPDATE alerts SET is_resolved = TRUE WHERE id = ?";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, id);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            System.err.println("AlertDAO Error resolve: " + e.getMessage());
            return false;
        }
    }

    public boolean insertAlert(Alert alert) {
        Connection conn = DBConnection.getConnection();
        if (conn == null) {
            alert.setId(memoryAlerts.size() + 1);
            memoryAlerts.add(0, alert);
            return true;
        }

        String sql = "INSERT INTO alerts (title, message, category, severity, related_tag, is_resolved) VALUES (?, ?, ?, ?, ?, ?)";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, alert.getTitle());
            ps.setString(2, alert.getMessage());
            ps.setString(3, alert.getCategory());
            ps.setString(4, alert.getSeverity());
            ps.setString(5, alert.getRelatedTag());
            ps.setBoolean(6, alert.isResolved());
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            System.err.println("AlertDAO Error insert: " + e.getMessage());
            alert.setId(memoryAlerts.size() + 1);
            memoryAlerts.add(0, alert);
            return true;
        }
    }
}
