package com.smartfarm.model;

import java.io.Serializable;

public class Animal implements Serializable {
    private static final long serialVersionUID = 1L;

    private int id;
    private String tagId;
    private String rfidCode;
    private String name;
    private String species; // Cattle, Goat, Sheep, Poultry
    private String breed;
    private String gender;
    private String dateOfBirth;
    private double weightKg;
    private double bodyConditionScore;
    private String status; // Lactating, Healthy, Under Treatment, Quarantined, Pregnant
    private String shedLocation;
    private double dailyMilkYieldLiters;
    private double dailyFeedIntakeKg;
    private String imageUrl;
    private String notes;

    public Animal() {}

    public Animal(int id, String tagId, String rfidCode, String name, String species, 
                  String breed, String gender, String dateOfBirth, double weightKg, 
                  double bodyConditionScore, String status, String shedLocation, 
                  double dailyMilkYieldLiters, double dailyFeedIntakeKg, String imageUrl, String notes) {
        this.id = id;
        this.tagId = tagId;
        this.rfidCode = rfidCode;
        this.name = name;
        this.species = species;
        this.breed = breed;
        this.gender = gender;
        this.dateOfBirth = dateOfBirth;
        this.weightKg = weightKg;
        this.bodyConditionScore = bodyConditionScore;
        this.status = status;
        this.shedLocation = shedLocation;
        this.dailyMilkYieldLiters = dailyMilkYieldLiters;
        this.dailyFeedIntakeKg = dailyFeedIntakeKg;
        this.imageUrl = imageUrl;
        this.notes = notes;
    }

    // Getters and Setters
    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public String getTagId() { return tagId; }
    public void setTagId(String tagId) { this.tagId = tagId; }

    public String getRfidCode() { return rfidCode; }
    public void setRfidCode(String rfidCode) { this.rfidCode = rfidCode; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getSpecies() { return species; }
    public void setSpecies(String species) { this.species = species; }

    public String getBreed() { return breed; }
    public void setBreed(String breed) { this.breed = breed; }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }

    public String getDateOfBirth() { return dateOfBirth; }
    public void setDateOfBirth(String dateOfBirth) { this.dateOfBirth = dateOfBirth; }

    public double getWeightKg() { return weightKg; }
    public void setWeightKg(double weightKg) { this.weightKg = weightKg; }

    public double getBodyConditionScore() { return bodyConditionScore; }
    public void setBodyConditionScore(double bodyConditionScore) { this.bodyConditionScore = bodyConditionScore; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getShedLocation() { return shedLocation; }
    public void setShedLocation(String shedLocation) { this.shedLocation = shedLocation; }

    public double getDailyMilkYieldLiters() { return dailyMilkYieldLiters; }
    public void setDailyMilkYieldLiters(double dailyMilkYieldLiters) { this.dailyMilkYieldLiters = dailyMilkYieldLiters; }

    public double getDailyFeedIntakeKg() { return dailyFeedIntakeKg; }
    public void setDailyFeedIntakeKg(double dailyFeedIntakeKg) { this.dailyFeedIntakeKg = dailyFeedIntakeKg; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
