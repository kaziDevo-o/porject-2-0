package com.smartfarm.util;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

/**
 * Database Connection Utility for MySQL JDBC.
 * Provides central connection management with environment variable overrides
 * and graceful fallback for university presentation / offline evaluation.
 */
public class DBConnection {

    private static final String DEFAULT_HOST = "localhost";
    private static final String DEFAULT_PORT = "3306";
    private static final String DEFAULT_DB = "smart_livestock_db";
    private static final String DEFAULT_USER = "root";
    private static final String DEFAULT_PASS = "root"; // Default MySQL root password

    private static String jdbcUrl;
    private static String dbUser;
    private static String dbPass;

    static {
        String host = System.getenv("MYSQL_HOST") != null ? System.getenv("MYSQL_HOST") : DEFAULT_HOST;
        String port = System.getenv("MYSQL_PORT") != null ? System.getenv("MYSQL_PORT") : DEFAULT_PORT;
        String db = System.getenv("MYSQL_DATABASE") != null ? System.getenv("MYSQL_DATABASE") : DEFAULT_DB;
        dbUser = System.getenv("MYSQL_USER") != null ? System.getenv("MYSQL_USER") : DEFAULT_USER;
        dbPass = System.getenv("MYSQL_PASSWORD") != null ? System.getenv("MYSQL_PASSWORD") : DEFAULT_PASS;

        jdbcUrl = "jdbc:mysql://" + host + ":" + port + "/" + db + "?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC&characterEncoding=UTF-8";

        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
        } catch (ClassNotFoundException e) {
            try {
                // Fallback for older MySQL connector versions
                Class.forName("com.mysql.jdbc.Driver");
            } catch (ClassNotFoundException ex) {
                System.err.println("MySQL JDBC Driver not found: " + ex.getMessage());
            }
        }
    }

    public static Connection getConnection() {
        try {
            return DriverManager.getConnection(jdbcUrl, dbUser, dbPass);
        } catch (SQLException e) {
            // Log connection warning without terminating Tomcat container
            System.err.println("Database Notice: MySQL not reachable at " + jdbcUrl + " (" + e.getMessage() + "). Using in-memory fallback.");
            return null;
        }
    }

    public static boolean isConnected() {
        try (Connection conn = getConnection()) {
            return conn != null && !conn.isClosed();
        } catch (SQLException e) {
            return false;
        }
    }
}
