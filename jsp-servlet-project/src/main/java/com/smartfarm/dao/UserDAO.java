package com.smartfarm.dao;

import com.smartfarm.model.User;
import com.smartfarm.util.DBConnection;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

public class UserDAO {

    private static final List<User> memoryUsers = new ArrayList<>();
    static {
        memoryUsers.add(new User(1, "owner", "owner123", "Engr. Rafiqul Islam", "Farm Owner", "rafiq@greenvalleyagro.com"));
        memoryUsers.add(new User(2, "worker", "worker123", "Md. Sujon Mia", "Farm Worker", "sujon@greenvalleyagro.com"));
        memoryUsers.add(new User(3, "vet", "vet123", "Dr. Nusrat Jahan, DVM", "Veterinary Officer", "dr.nusrat@greenvalleyagro.com"));
        memoryUsers.add(new User(4, "manager", "manager123", "Md. Kamal Hossain", "Feed & Operations Lead", "kamal@greenvalleyagro.com"));
    }

    public User authenticate(String username, String password) {
        Connection conn = DBConnection.getConnection();
        if (conn == null) {
            for (User u : memoryUsers) {
                if (u.getUsername().equalsIgnoreCase(username) && u.getPassword().equals(password)) {
                    return u;
                }
            }
            return null;
        }

        String sql = "SELECT * FROM users WHERE username = ? AND password = ?";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, username);
            ps.setString(2, password);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return new User(
                        rs.getInt("id"),
                        rs.getString("username"),
                        rs.getString("password"),
                        rs.getString("full_name"),
                        rs.getString("role"),
                        rs.getString("email")
                    );
                }
            }
        } catch (SQLException e) {
            System.err.println("User authentication error: " + e.getMessage());
        }
        return null;
    }
}
