package com.smartfarm.model;

import java.io.Serializable;

public class Alert implements Serializable {
    private static final long serialVersionUID = 1L;

    private int id;
    private String title;
    private String message;
    private String category;
    private String severity;
    private String relatedTag;
    private boolean resolved;
    private String createdAt;

    public Alert() {}

    public Alert(int id, String title, String message, String category, String severity,
                 String relatedTag, boolean resolved, String createdAt) {
        this.id = id;
        this.title = title;
        this.message = message;
        this.category = category;
        this.severity = severity;
        this.relatedTag = relatedTag;
        this.resolved = resolved;
        this.createdAt = createdAt;
    }

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getSeverity() { return severity; }
    public void setSeverity(String severity) { this.severity = severity; }

    public String getRelatedTag() { return relatedTag; }
    public void setRelatedTag(String relatedTag) { this.relatedTag = relatedTag; }

    public boolean isResolved() { return resolved; }
    public void setResolved(boolean resolved) { this.resolved = resolved; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
