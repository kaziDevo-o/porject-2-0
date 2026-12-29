package com.smartfarm.model;

import java.io.Serializable;

public class HealthRecord implements Serializable {
    private static final long serialVersionUID = 1L;

    private int id;
    private String animalTag;
    private String diagnosis;
    private String symptoms;
    private String treatment;
    private String medication;
    private String withdrawalEnds;
    private String veterinarian;
    private String severity;
    private double treatmentCost;
    private String recordDate;

    public HealthRecord() {}

    public HealthRecord(int id, String animalTag, String diagnosis, String symptoms, String treatment,
                        String medication, String withdrawalEnds, String veterinarian, String severity,
                        double treatmentCost, String recordDate) {
        this.id = id;
        this.animalTag = animalTag;
        this.diagnosis = diagnosis;
        this.symptoms = symptoms;
        this.treatment = treatment;
        this.medication = medication;
        this.withdrawalEnds = withdrawalEnds;
        this.veterinarian = veterinarian;
        this.severity = severity;
        this.treatmentCost = treatmentCost;
        this.recordDate = recordDate;
    }

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public String getAnimalTag() { return animalTag; }
    public void setAnimalTag(String animalTag) { this.animalTag = animalTag; }

    public String getDiagnosis() { return diagnosis; }
    public void setDiagnosis(String diagnosis) { this.diagnosis = diagnosis; }

    public String getSymptoms() { return symptoms; }
    public void setSymptoms(String symptoms) { this.symptoms = symptoms; }

    public String getTreatment() { return treatment; }
    public void setTreatment(String treatment) { this.treatment = treatment; }

    public String getMedication() { return medication; }
    public void setMedication(String medication) { this.medication = medication; }

    public String getWithdrawalEnds() { return withdrawalEnds; }
    public void setWithdrawalEnds(String withdrawalEnds) { this.withdrawalEnds = withdrawalEnds; }

    public String getVeterinarian() { return veterinarian; }
    public void setVeterinarian(String veterinarian) { this.veterinarian = veterinarian; }

    public String getSeverity() { return severity; }
    public void setSeverity(String severity) { this.severity = severity; }

    public double getTreatmentCost() { return treatmentCost; }
    public void setTreatmentCost(double treatmentCost) { this.treatmentCost = treatmentCost; }

    public String getRecordDate() { return recordDate; }
    public void setRecordDate(String recordDate) { this.recordDate = recordDate; }
}
