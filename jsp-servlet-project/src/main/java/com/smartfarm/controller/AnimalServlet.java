package com.smartfarm.controller;

import com.smartfarm.dao.AnimalDAO;
import com.smartfarm.dao.HealthDAO;
import com.smartfarm.dao.ProductionDAO;
import com.smartfarm.model.Animal;
import com.smartfarm.model.HealthRecord;
import com.smartfarm.model.ProductionLog;
import com.smartfarm.model.Vaccination;

import javax.servlet.RequestDispatcher;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;

@WebServlet("/animals")
public class AnimalServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;
    private AnimalDAO animalDAO;
    private HealthDAO healthDAO;
    private ProductionDAO productionDAO;

    @Override
    public void init() {
        animalDAO = new AnimalDAO();
        healthDAO = new HealthDAO();
        productionDAO = new ProductionDAO();
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        String action = request.getParameter("action");
        String tag = request.getParameter("tag");

        if ("view".equalsIgnoreCase(action) && tag != null && !tag.isEmpty()) {
            // View detailed animal profile
            Animal animal = animalDAO.selectAnimalByTag(tag);
            if (animal != null) {
                List<HealthRecord> healthRecords = healthDAO.selectRecordsByTag(tag);
                List<ProductionLog> productionLogs = productionDAO.selectLogsByTag(tag);

                request.setAttribute("animal", animal);
                request.setAttribute("healthRecords", healthRecords);
                request.setAttribute("productionLogs", productionLogs);

                RequestDispatcher dispatcher = request.getRequestDispatcher("/animal-profile.jsp");
                dispatcher.forward(request, response);
                return;
            }
        }

        // List animals with optional filters
        String species = request.getParameter("species");
        String status = request.getParameter("status");
        String keyword = request.getParameter("search");

        List<Animal> animals = animalDAO.filterAnimals(species, status, keyword);
        request.setAttribute("animals", animals);
        request.setAttribute("selectedSpecies", species != null ? species : "All");
        request.setAttribute("selectedStatus", status != null ? status : "All");
        request.setAttribute("searchKeyword", keyword != null ? keyword : "");

        RequestDispatcher dispatcher = request.getRequestDispatcher("/animals.jsp");
        dispatcher.forward(request, response);
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        String action = request.getParameter("action");

        if ("updateWeight".equalsIgnoreCase(action)) {
            String tagId = request.getParameter("tagId");
            double weight = Double.parseDouble(request.getParameter("weightKg"));
            double bcs = Double.parseDouble(request.getParameter("bcs"));
            animalDAO.updateWeightAndBCS(tagId, weight, bcs);
            response.sendRedirect(request.getContextPath() + "/animals?action=view&tag=" + tagId + "&updated=true");
            return;
        }

        if ("editProfile".equalsIgnoreCase(action)) {
            String tagId = request.getParameter("tagId");
            Animal existing = animalDAO.selectAnimalByTag(tagId);
            if (existing != null) {
                existing.setName(request.getParameter("name"));
                existing.setBreed(request.getParameter("breed"));
                existing.setGender(request.getParameter("gender"));
                existing.setDateOfBirth(request.getParameter("dob"));
                try { existing.setWeightKg(Double.parseDouble(request.getParameter("weightKg"))); } catch (Exception ignored) {}
                try { existing.setBodyConditionScore(Double.parseDouble(request.getParameter("bcs"))); } catch (Exception ignored) {}
                existing.setStatus(request.getParameter("status"));
                existing.setShedLocation(request.getParameter("shedLocation"));
                try { existing.setDailyMilkYieldLiters(Double.parseDouble(request.getParameter("dailyMilkYield"))); } catch (Exception ignored) {}
                try { existing.setDailyFeedIntakeKg(Double.parseDouble(request.getParameter("dailyFeedIntake"))); } catch (Exception ignored) {}
                String img = request.getParameter("imageUrl");
                if (img != null && !img.trim().isEmpty()) existing.setImageUrl(img);
                existing.setNotes(request.getParameter("notes"));

                animalDAO.updateAnimalProfile(existing);
            }
            response.sendRedirect(request.getContextPath() + "/animals?action=view&tag=" + tagId + "&profileEdited=true");
            return;
        }

        // Add Animal
        String tagId = request.getParameter("tagId");
        String rfidCode = request.getParameter("rfidCode");
        String name = request.getParameter("name");
        String species = request.getParameter("species");
        String breed = request.getParameter("breed");
        String gender = request.getParameter("gender");
        String dob = request.getParameter("dob");
        double weight = 0.0;
        try { weight = Double.parseDouble(request.getParameter("weightKg")); } catch (Exception ignored) {}
        double bcs = 3.0;
        try { bcs = Double.parseDouble(request.getParameter("bcs")); } catch (Exception ignored) {}
        String status = request.getParameter("status");
        String shedLocation = request.getParameter("shedLocation");
        double dailyMilk = 0.0;
        try { dailyMilk = Double.parseDouble(request.getParameter("dailyMilkYield")); } catch (Exception ignored) {}
        double dailyFeed = 0.0;
        try { dailyFeed = Double.parseDouble(request.getParameter("dailyFeedIntake")); } catch (Exception ignored) {}
        String imageUrl = request.getParameter("imageUrl");
        if (imageUrl == null || imageUrl.trim().isEmpty()) {
            imageUrl = "https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=600&q=80";
        }
        String notes = request.getParameter("notes");

        Animal newAnimal = new Animal(0, tagId, rfidCode, name, species, breed, gender, dob, weight, bcs, status, shedLocation, dailyMilk, dailyFeed, imageUrl, notes);
        animalDAO.insertAnimal(newAnimal);

        response.sendRedirect(request.getContextPath() + "/animals?added=true");
    }
}
