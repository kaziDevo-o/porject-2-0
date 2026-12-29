package com.smartfarm.model;

import java.io.Serializable;

public class FeedItem implements Serializable {
    private static final long serialVersionUID = 1L;

    private int id;
    private String name;
    private String category;
    private double currentStockKg;
    private double minThresholdKg;
    private double costPerKg;
    private double dailyConsumptionKg;
    private String supplier;
    private String lastRestocked;

    public FeedItem() {}

    public FeedItem(int id, String name, String category, double currentStockKg, double minThresholdKg,
                    double costPerKg, double dailyConsumptionKg, String supplier, String lastRestocked) {
        this.id = id;
        this.name = name;
        this.category = category;
        this.currentStockKg = currentStockKg;
        this.minThresholdKg = minThresholdKg;
        this.costPerKg = costPerKg;
        this.dailyConsumptionKg = dailyConsumptionKg;
        this.supplier = supplier;
        this.lastRestocked = lastRestocked;
    }

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public double getCurrentStockKg() { return currentStockKg; }
    public void setCurrentStockKg(double currentStockKg) { this.currentStockKg = currentStockKg; }

    public double getMinThresholdKg() { return minThresholdKg; }
    public void setMinThresholdKg(double minThresholdKg) { this.minThresholdKg = minThresholdKg; }

    public double getCostPerKg() { return costPerKg; }
    public void setCostPerKg(double costPerKg) { this.costPerKg = costPerKg; }

    public double getDailyConsumptionKg() { return dailyConsumptionKg; }
    public void setDailyConsumptionKg(double dailyConsumptionKg) { this.dailyConsumptionKg = dailyConsumptionKg; }

    public String getSupplier() { return supplier; }
    public void setSupplier(String supplier) { this.supplier = supplier; }

    public String getLastRestocked() { return lastRestocked; }
    public void setLastRestocked(String lastRestocked) { this.lastRestocked = lastRestocked; }

    public boolean isLowStock() {
        return currentStockKg <= minThresholdKg;
    }

    public double getDaysRemaining() {
        if (dailyConsumptionKg <= 0) return 999.0;
        return currentStockKg / dailyConsumptionKg;
    }

    public double getDailyCost() {
        return dailyConsumptionKg * costPerKg;
    }
}
