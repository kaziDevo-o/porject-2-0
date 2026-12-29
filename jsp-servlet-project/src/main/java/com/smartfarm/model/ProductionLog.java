package com.smartfarm.model;

import java.io.Serializable;

public class ProductionLog implements Serializable {
    private static final long serialVersionUID = 1L;

    private int id;
    private String animalTag;
    private String species;
    private String session;
    private double yieldQuantity;
    private double fatPercentage;
    private double snfPercentage;
    private String milker;
    private String logDate;

    public ProductionLog() {}

    public ProductionLog(int id, String animalTag, String species, String session,
                         double yieldQuantity, double fatPercentage, double snfPercentage,
                         String milker, String logDate) {
        this.id = id;
        this.animalTag = animalTag;
        this.species = species;
        this.session = session;
        this.yieldQuantity = yieldQuantity;
        this.fatPercentage = fatPercentage;
        this.snfPercentage = snfPercentage;
        this.milker = milker;
        this.logDate = logDate;
    }

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public String getAnimalTag() { return animalTag; }
    public void setAnimalTag(String animalTag) { this.animalTag = animalTag; }

    public String getSpecies() { return species; }
    public void setSpecies(String species) { this.species = species; }

    public String getSession() { return session; }
    public void setSession(String session) { this.session = session; }

    public double getYieldQuantity() { return yieldQuantity; }
    public void setYieldQuantity(double yieldQuantity) { this.yieldQuantity = yieldQuantity; }

    public double getFatPercentage() { return fatPercentage; }
    public void setFatPercentage(double fatPercentage) { this.fatPercentage = fatPercentage; }

    public double getSnfPercentage() { return snfPercentage; }
    public void setSnfPercentage(double snfPercentage) { this.snfPercentage = snfPercentage; }

    public String getMilker() { return milker; }
    public void setMilker(String milker) { this.milker = milker; }

    public String getLogDate() { return logDate; }
    public void setLogDate(String logDate) { this.logDate = logDate; }

    public double getEstimatedRevenue(double pricePerLiter) {
        return yieldQuantity * pricePerLiter;
    }
}
