package com.smartfarm.model;

import java.io.Serializable;

public class Vaccination implements Serializable {
    private static final long serialVersionUID = 1L;

    private int id;
    private String animalTag;
    private String vaccineName;
    private String diseaseTarget;
    private int doseNumber;
    private String administeredDate;
    private String nextDueDate;
    private String batchNumber;
    private String veterinarian;
    private String status;

    public Vaccination() {}

    public Vaccination(int id, String animalTag, String vaccineName, String diseaseTarget, int doseNumber,
                       String administeredDate, String nextDueDate, String batchNumber,
                       String veterinarian, String status) {
        this.id = id;
        this.animalTag = animalTag;
        this.vaccineName = vaccineName;
        this.diseaseTarget = diseaseTarget;
        this.doseNumber = doseNumber;
        this.administeredDate = administeredDate;
        this.nextDueDate = nextDueDate;
        this.batchNumber = batchNumber;
        this.veterinarian = veterinarian;
        this.status = status;
    }

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public String getAnimalTag() { return animalTag; }
    public void setAnimalTag(String animalTag) { this.animalTag = animalTag; }

    public String getVaccineName() { return vaccineName; }
    public void setVaccineName(String vaccineName) { this.vaccineName = vaccineName; }

    public String getDiseaseTarget() { return diseaseTarget; }
    public void setDiseaseTarget(String diseaseTarget) { this.diseaseTarget = diseaseTarget; }

    public int getDoseNumber() { return doseNumber; }
    public void setDoseNumber(int doseNumber) { this.doseNumber = doseNumber; }

    public String getAdministeredDate() { return administeredDate; }
    public void setAdministeredDate(String administeredDate) { this.administeredDate = administeredDate; }

    public String getNextDueDate() { return nextDueDate; }
    public void setNextDueDate(String nextDueDate) { this.nextDueDate = nextDueDate; }

    public String getBatchNumber() { return batchNumber; }
    public void setBatchNumber(String batchNumber) { this.batchNumber = batchNumber; }

    public String getVeterinarian() { return veterinarian; }
    public void setVeterinarian(String veterinarian) { this.veterinarian = veterinarian; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
