package com.smartfarm.dao;

import com.smartfarm.model.Animal;
import com.smartfarm.util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class AnimalDAO {

    private static final List<Animal> memoryList = new ArrayList<>();
    static {
        memoryList.add(new Animal(1, "BD-COW-101", "982000418291001", "Shurabhi", "Cattle", 
            "Holstein-Friesian Cross", "Female", "2022-04-15", 465.0, 3.25, "Lactating", 
            "Dairy Barn A - Stall 04", 24.5, 38.0, 
            "https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=600&q=80", 
            "High producer. Peak yield above 24L. In 2nd lactation cycle."));
        memoryList.add(new Animal(2, "BD-COW-104", "982000418291004", "Padma", "Cattle", 
            "Sahiwal Dairy", "Female", "2021-11-20", 420.0, 3.5, "Lactating", 
            "Dairy Barn A - Stall 07", 16.2, 32.0, 
            "https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=600&q=80", 
            "High heat tolerance, produces A2 beta-casein rich 4.6% butterfat milk."));
        memoryList.add(new Animal(3, "BD-COW-108", "982000418291008", "Rupomoti", "Cattle", 
            "Red Chittagong", "Female", "2023-02-14", 310.0, 3.0, "Under Treatment", 
            "Clinic Pen 02", 7.5, 22.0, 
            "https://images.unsplash.com/photo-1527153857715-3908f2ae5e81?auto=format&fit=crop&w=600&q=80", 
            "Subclinical mastitis in left front quarter. Intramammary antibiotic active. Milk withholding."));
        memoryList.add(new Animal(4, "BD-COW-112", "982000418291012", "Bijli", "Cattle", 
            "Jersey Cross", "Female", "2022-08-01", 390.0, 3.25, "Pregnant", 
            "Dry Cow Shed - Pen 01", 0.0, 26.0, 
            "https://images.unsplash.com/photo-1560493676-04071c5f467b?auto=format&fit=crop&w=600&q=80", 
            "Artificial Insemination confirmed pregnant. Expected calving in 60 days."));
        memoryList.add(new Animal(5, "BD-COW-115", "982000418291015", "Sultan", "Cattle", 
            "Brahman Cross", "Male", "2022-01-10", 580.0, 4.0, "Healthy", 
            "Breeding Stall 01", 0.0, 42.0, 
            "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80", 
            "Breeding stud bull with excellent muscular conformation."));
        memoryList.add(new Animal(6, "BD-GT-201", "982000418292201", "Kajoli", "Goat", 
            "Black Bengal", "Female", "2023-06-12", 28.5, 3.2, "Pregnant", 
            "Goat Shed B - Pen 03", 1.4, 3.2, 
            "https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=600&q=80", 
            "Twin gestation confirmed via ultrasound on Day 45."));
        memoryList.add(new Animal(7, "BD-GT-205", "982000418292205", "Titas", "Goat", 
            "Jamnapari Buck", "Male", "2022-09-05", 45.0, 3.5, "Healthy", 
            "Goat Shed B - Pen 01", 0.0, 4.5, 
            "https://images.unsplash.com/photo-1563281577-a7be47e20db9?auto=format&fit=crop&w=600&q=80", 
            "Pedigree sire for crossbreeding program."));
        memoryList.add(new Animal(8, "BD-SH-301", "982000418293301", "Meghna", "Sheep", 
            "Garole Native", "Female", "2023-01-20", 22.0, 3.0, "Healthy", 
            "Sheep Paddock C", 0.8, 2.5, 
            "https://images.unsplash.com/photo-1484557052118-f32bd25b45b5?auto=format&fit=crop&w=600&q=80", 
            "High prolificacy indigenous mutton sheep."));
    }

    public List<Animal> selectAllAnimals() {
        Connection conn = DBConnection.getConnection();
        if (conn == null) {
            return new ArrayList<>(memoryList);
        }

        List<Animal> animals = new ArrayList<>();
        String sql = "SELECT * FROM animals ORDER BY id DESC";
        try (PreparedStatement statement = conn.prepareStatement(sql);
             ResultSet rs = statement.executeQuery()) {
            while (rs.next()) {
                animals.add(mapResultSetToAnimal(rs));
            }
        } catch (SQLException e) {
            System.err.println("AnimalDAO Error selectAll: " + e.getMessage());
            return new ArrayList<>(memoryList);
        }
        return animals;
    }

    public Animal selectAnimalByTag(String tagId) {
        Connection conn = DBConnection.getConnection();
        if (conn == null) {
            for (Animal a : memoryList) {
                if (a.getTagId().equalsIgnoreCase(tagId)) return a;
            }
            return null;
        }

        String sql = "SELECT * FROM animals WHERE tag_id = ?";
        try (PreparedStatement statement = conn.prepareStatement(sql)) {
            statement.setString(1, tagId);
            try (ResultSet rs = statement.executeQuery()) {
                if (rs.next()) {
                    return mapResultSetToAnimal(rs);
                }
            }
        } catch (SQLException e) {
            System.err.println("AnimalDAO Error selectByTag: " + e.getMessage());
        }
        return null;
    }

    public List<Animal> filterAnimals(String species, String status, String keyword) {
        List<Animal> all = selectAllAnimals();
        List<Animal> filtered = new ArrayList<>();

        for (Animal a : all) {
            boolean matchSpecies = (species == null || species.isEmpty() || "All".equalsIgnoreCase(species) || a.getSpecies().equalsIgnoreCase(species));
            boolean matchStatus = (status == null || status.isEmpty() || "All".equalsIgnoreCase(status) || a.getStatus().equalsIgnoreCase(status));
            boolean matchKeyword = (keyword == null || keyword.trim().isEmpty() || 
                a.getTagId().toLowerCase().contains(keyword.toLowerCase()) || 
                a.getName().toLowerCase().contains(keyword.toLowerCase()) || 
                a.getBreed().toLowerCase().contains(keyword.toLowerCase()));

            if (matchSpecies && matchStatus && matchKeyword) {
                filtered.add(a);
            }
        }
        return filtered;
    }

    public boolean insertAnimal(Animal animal) {
        Connection conn = DBConnection.getConnection();
        if (conn == null) {
            animal.setId(memoryList.size() + 1);
            memoryList.add(0, animal);
            return true;
        }

        String sql = "INSERT INTO animals (tag_id, rfid_code, name, species, breed, gender, dob, weight_kg, bcs, status, shed_location, daily_milk_yield, daily_feed_intake, image_url, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        try (PreparedStatement statement = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            statement.setString(1, animal.getTagId());
            statement.setString(2, animal.getRfidCode());
            statement.setString(3, animal.getName());
            statement.setString(4, animal.getSpecies());
            statement.setString(5, animal.getBreed());
            statement.setString(6, animal.getGender());
            statement.setString(7, animal.getDateOfBirth());
            statement.setDouble(8, animal.getWeightKg());
            statement.setDouble(9, animal.getBodyConditionScore());
            statement.setString(10, animal.getStatus());
            statement.setString(11, animal.getShedLocation());
            statement.setDouble(12, animal.getDailyMilkYieldLiters());
            statement.setDouble(13, animal.getDailyFeedIntakeKg());
            statement.setString(14, animal.getImageUrl());
            statement.setString(15, animal.getNotes());

            int rows = statement.executeUpdate();
            if (rows > 0) {
                try (ResultSet generatedKeys = statement.getGeneratedKeys()) {
                    if (generatedKeys.next()) {
                        animal.setId(generatedKeys.getInt(1));
                    }
                }
                return true;
            }
        } catch (SQLException e) {
            System.err.println("AnimalDAO Error insert: " + e.getMessage());
            animal.setId(memoryList.size() + 1);
            memoryList.add(0, animal);
            return true;
        }
        return false;
    }

    public boolean updateWeightAndBCS(String tagId, double weight, double bcs) {
        Connection conn = DBConnection.getConnection();
        if (conn == null) {
            for (Animal a : memoryList) {
                if (a.getTagId().equalsIgnoreCase(tagId)) {
                    a.setWeightKg(weight);
                    a.setBodyConditionScore(bcs);
                    return true;
                }
            }
            return false;
        }

        String sql = "UPDATE animals SET weight_kg = ?, bcs = ? WHERE tag_id = ?";
        try (PreparedStatement statement = conn.prepareStatement(sql)) {
            statement.setDouble(1, weight);
            statement.setDouble(2, bcs);
            statement.setString(3, tagId);
            return statement.executeUpdate() > 0;
        } catch (SQLException e) {
            System.err.println("AnimalDAO Error update: " + e.getMessage());
            return false;
        }
    }

    public boolean updateAnimalProfile(Animal animal) {
        Connection conn = DBConnection.getConnection();
        if (conn == null) {
            for (int i = 0; i < memoryList.size(); i++) {
                if (memoryList.get(i).getTagId().equalsIgnoreCase(animal.getTagId())) {
                    memoryList.set(i, animal);
                    return true;
                }
            }
            return false;
        }

        String sql = "UPDATE animals SET name = ?, breed = ?, gender = ?, dob = ?, weight_kg = ?, bcs = ?, status = ?, shed_location = ?, daily_milk_yield = ?, daily_feed_intake = ?, image_url = ?, notes = ? WHERE tag_id = ?";
        try (PreparedStatement statement = conn.prepareStatement(sql)) {
            statement.setString(1, animal.getName());
            statement.setString(2, animal.getBreed());
            statement.setString(3, animal.getGender());
            statement.setString(4, animal.getDateOfBirth());
            statement.setDouble(5, animal.getWeightKg());
            statement.setDouble(6, animal.getBodyConditionScore());
            statement.setString(7, animal.getStatus());
            statement.setString(8, animal.getShedLocation());
            statement.setDouble(9, animal.getDailyMilkYieldLiters());
            statement.setDouble(10, animal.getDailyFeedIntakeKg());
            statement.setString(11, animal.getImageUrl());
            statement.setString(12, animal.getNotes());
            statement.setString(13, animal.getTagId());
            return statement.executeUpdate() > 0;
        } catch (SQLException e) {
            System.err.println("AnimalDAO Error updateProfile: " + e.getMessage());
            for (int i = 0; i < memoryList.size(); i++) {
                if (memoryList.get(i).getTagId().equalsIgnoreCase(animal.getTagId())) {
                    memoryList.set(i, animal);
                    return true;
                }
            }
            return false;
        }
    }

    private Animal mapResultSetToAnimal(ResultSet rs) throws SQLException {
        return new Animal(
            rs.getInt("id"),
            rs.getString("tag_id"),
            rs.getString("rfid_code"),
            rs.getString("name"),
            rs.getString("species"),
            rs.getString("breed"),
            rs.getString("gender"),
            rs.getString("dob") != null ? rs.getString("dob") : "2022-01-01",
            rs.getDouble("weight_kg"),
            rs.getDouble("bcs"),
            rs.getString("status"),
            rs.getString("shed_location"),
            rs.getDouble("daily_milk_yield"),
            rs.getDouble("daily_feed_intake"),
            rs.getString("image_url"),
            rs.getString("notes")
        );
    }
}
