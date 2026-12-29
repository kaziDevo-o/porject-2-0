package com.smartfarm.dao;

import com.smartfarm.model.HealthRecord;
import com.smartfarm.model.Vaccination;
import com.smartfarm.util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class HealthDAO {

    private static final List<HealthRecord> memoryRecords = new ArrayList<>();
    private static final List<Vaccination> memoryVaccines = new ArrayList<>();

    static {
        memoryRecords.add(new HealthRecord(1, "BD-COW-108", "Subclinical Mastitis (Streptococcus)",
            "High somatic cell count, mild swelling in left front quarter",
            "Intramammary antibiotic infusion & anti-inflammatory",
            "Cloxacillin + Meloxicam", "2026-10-12", "Dr. Nusrat Jahan", "severe", 5400.0, "2026-10-04"));

        memoryRecords.add(new HealthRecord(2, "BD-COW-101", "Subacute Ruminal Acidosis (SARA)",
            "Reduced rumination rate, loose manure consistency",
            "Sodium bicarbonate buffer drench & high roughage diet",
            "Oral Rumen Buffer 250g", null, "Dr. Nusrat Jahan", "moderate", 2200.0, "2026-09-22"));

        memoryRecords.add(new HealthRecord(3, "BD-GT-201", "Gastrointestinal Nematode Infection",
            "Pale mucous membranes, mild lethargy, rough hair coat",
            "Broad spectrum anthelmintic drench",
            "Albendazole 10% drench", null, "Dr. Nusrat Jahan", "mild", 1000.0, "2026-09-15"));

        memoryVaccines.add(new Vaccination(1, "BD-COW-101", "Aftovaxpur (Trivalent)", "Foot and Mouth Disease (FMD)", 3,
            "2026-08-10", "2027-02-10", "FMD-2026-B88", "Dr. Nusrat Jahan", "Completed"));
        memoryVaccines.add(new Vaccination(2, "BD-COW-104", "Aftovaxpur (Trivalent)", "Foot and Mouth Disease (FMD)", 2,
            "2026-08-10", "2027-02-10", "FMD-2026-B88", "Dr. Nusrat Jahan", "Completed"));
        memoryVaccines.add(new Vaccination(3, "BD-COW-108", "Anthravax Live Spore", "Anthrax (Bacillus anthracis)", 1,
            "2026-05-15", "2027-05-15", "ANT-9041", "Dr. Nusrat Jahan", "Completed"));
        memoryVaccines.add(new Vaccination(4, "BD-GT-201", "PPR-VAC Live Attenuated", "Peste des Petits Ruminants (PPR)", 1,
            "2026-07-20", "2027-07-20", "PPR-2026-03", "Dr. Nusrat Jahan", "Completed"));
        memoryVaccines.add(new Vaccination(5, "BD-COW-112", "Bovilis BVD", "Bovine Viral Diarrhea (BVD)", 1,
            "2026-09-01", "2026-10-15", "BVD-4412", "Dr. Nusrat Jahan", "Upcoming"));
    }

    public List<HealthRecord> selectAllHealthRecords() {
        Connection conn = DBConnection.getConnection();
        if (conn == null) return new ArrayList<>(memoryRecords);

        List<HealthRecord> list = new ArrayList<>();
        String sql = "SELECT * FROM health_records ORDER BY id DESC";
        try (PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                list.add(new HealthRecord(
                    rs.getInt("id"),
                    rs.getString("animal_tag"),
                    rs.getString("diagnosis"),
                    rs.getString("symptoms"),
                    rs.getString("treatment"),
                    rs.getString("medication"),
                    rs.getString("withdrawal_ends"),
                    rs.getString("veterinarian"),
                    rs.getString("severity"),
                    rs.getDouble("treatment_cost"),
                    rs.getString("record_date")
                ));
            }
        } catch (SQLException e) {
            System.err.println("HealthDAO Error: " + e.getMessage());
            return new ArrayList<>(memoryRecords);
        }
        return list;
    }

    public List<HealthRecord> selectRecordsByTag(String tagId) {
        List<HealthRecord> all = selectAllHealthRecords();
        List<HealthRecord> filtered = new ArrayList<>();
        for (HealthRecord r : all) {
            if (r.getAnimalTag().equalsIgnoreCase(tagId)) {
                filtered.add(r);
            }
        }
        return filtered;
    }

    public boolean insertHealthRecord(HealthRecord record) {
        Connection conn = DBConnection.getConnection();
        if (conn == null) {
            record.setId(memoryRecords.size() + 1);
            memoryRecords.add(0, record);
            return true;
        }

        String sql = "INSERT INTO health_records (animal_tag, diagnosis, symptoms, treatment, medication, withdrawal_ends, veterinarian, severity, treatment_cost, record_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        try (PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setString(1, record.getAnimalTag());
            ps.setString(2, record.getDiagnosis());
            ps.setString(3, record.getSymptoms());
            ps.setString(4, record.getTreatment());
            ps.setString(5, record.getMedication());
            ps.setString(6, record.getWithdrawalEnds());
            ps.setString(7, record.getVeterinarian());
            ps.setString(8, record.getSeverity());
            ps.setDouble(9, record.getTreatmentCost());
            ps.setString(10, record.getRecordDate());
            int affected = ps.executeUpdate();
            if (affected > 0) {
                return true;
            }
        } catch (SQLException e) {
            System.err.println("HealthDAO Error insert: " + e.getMessage());
            record.setId(memoryRecords.size() + 1);
            memoryRecords.add(0, record);
            return true;
        }
        return false;
    }

    public List<Vaccination> selectAllVaccinations() {
        Connection conn = DBConnection.getConnection();
        if (conn == null) return new ArrayList<>(memoryVaccines);

        List<Vaccination> list = new ArrayList<>();
        String sql = "SELECT * FROM vaccinations ORDER BY id DESC";
        try (PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                list.add(new Vaccination(
                    rs.getInt("id"),
                    rs.getString("animal_tag"),
                    rs.getString("vaccine_name"),
                    rs.getString("disease_target"),
                    rs.getInt("dose_number"),
                    rs.getString("administered_date"),
                    rs.getString("next_due_date"),
                    rs.getString("batch_number"),
                    rs.getString("veterinarian"),
                    rs.getString("status")
                ));
            }
        } catch (SQLException e) {
            System.err.println("HealthDAO Error selectVaccines: " + e.getMessage());
            return new ArrayList<>(memoryVaccines);
        }
        return list;
    }

    public boolean insertVaccination(Vaccination v) {
        Connection conn = DBConnection.getConnection();
        if (conn == null) {
            v.setId(memoryVaccines.size() + 1);
            memoryVaccines.add(0, v);
            return true;
        }

        String sql = "INSERT INTO vaccinations (animal_tag, vaccine_name, disease_target, dose_number, administered_date, next_due_date, batch_number, veterinarian, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, v.getAnimalTag());
            ps.setString(2, v.getVaccineName());
            ps.setString(3, v.getDiseaseTarget());
            ps.setInt(4, v.getDoseNumber());
            ps.setString(5, v.getAdministeredDate());
            ps.setString(6, v.getNextDueDate());
            ps.setString(7, v.getBatchNumber());
            ps.setString(8, v.getVeterinarian());
            ps.setString(9, v.getStatus());
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            System.err.println("HealthDAO Error insertVaccine: " + e.getMessage());
            v.setId(memoryVaccines.size() + 1);
            memoryVaccines.add(0, v);
            return true;
        }
    }
}
