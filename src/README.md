# 🐄 Smart Livestock Farm: Java JSP & Servlet MVC Project
**Student Capstone / Final Year Academic Submission Package**

---

## 📌 1. Project Architecture (MVC Pattern)
This project strictly implements the **Model-View-Controller (MVC)** architectural pattern required by academic university curriculums:

* **Model (JavaBeans & DAO):**
  * `com.smartfarm.model.Animal.java`: Plain Old Java Object (POJO) / JavaBean encapsulating animal attributes.
  * `com.smartfarm.dao.AnimalDAO.java`: Data Access Object managing JDBC PreparedStatement queries (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) with MySQL and zero-config in-memory fallback.
* **Controller (Java Servlets):**
  * `com.smartfarm.controller.DashboardServlet.java`: Handles `/dashboard`, calculates KPI aggregations, biogas metrics, and forwards request.
  * `com.smartfarm.controller.AnimalServlet.java`: Handles `doGet()` for filtering/searching and `doPost()` for registering animals.
* **View (JavaServer Pages - JSP):**
  * `webapp/dashboard.jsp`: Uses JSTL (`<c:forEach>`, `<c:if>`, `<c:out>`) and EL expressions (`${animal.name}`) with matching Tailwind CSS styling.
  * `webapp/animals.jsp`: Digital ear tag cards, search filters, and Add Animal HTML form.
  * `webapp/WEB-INF/web.xml`: Deployment descriptor mapping servlets to URLs.

---

## 🚀 2. How to Run in Eclipse / NetBeans / IntelliJ

### Option A: NetBeans IDE
1. Open **NetBeans IDE**.
2. Go to **File -> Open Project** and select `jsp-servlet-project`.
3. Right-click the project -> **Properties -> Run**.
4. Choose your **Apache Tomcat Server** (Tomcat 9 or 10).
5. Click **Run Project** (F6). NetBeans will compile the `.war` and launch your browser at `http://localhost:8080/smart-livestock-farm/dashboard`.

### Option B: Eclipse IDE (Enterprise Java Edition)
1. In Eclipse, go to **File -> Import -> Maven -> Existing Maven Projects**.
2. Select the `jsp-servlet-project` directory and click **Finish**.
3. Right-click project -> **Run As -> Run on Server**.
4. Select **Apache Tomcat v9.0 Server** and click **Finish**.

---

## 🗄️ 3. MySQL Database Script (`database.sql`)
Run this in MySQL Workbench, phpMyAdmin, or command line:

```sql
CREATE DATABASE IF NOT EXISTS smart_livestock_db;
USE smart_livestock_db;

CREATE TABLE IF NOT EXISTS animals (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tag_id VARCHAR(50) NOT NULL UNIQUE,
    rfid_code VARCHAR(100),
    name VARCHAR(100) NOT NULL,
    species VARCHAR(50) NOT NULL,
    breed VARCHAR(100),
    gender VARCHAR(20),
    dob DATE,
    weight_kg DOUBLE,
    bcs DOUBLE,
    status VARCHAR(50),
    shed_location VARCHAR(100),
    milk_yield DOUBLE DEFAULT 0.0,
    feed_intake DOUBLE DEFAULT 0.0,
    image_url TEXT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO animals (tag_id, rfid_code, name, species, breed, gender, dob, weight_kg, bcs, status, shed_location, milk_yield, feed_intake, image_url, notes) VALUES
('BD-COW-101', '982000418291001', 'Shurabhi', 'Cattle', 'Holstein-Friesian Cross', 'Female', '2022-04-15', 465.0, 3.25, 'Lactating', 'Dairy Barn A - Stall 04', 24.5, 38.0, 'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=600&q=80', 'High producer'),
('BD-COW-104', '982000418291004', 'Padma', 'Cattle', 'Sahiwal Dairy', 'Female', '2021-11-20', 420.0, 3.50, 'Lactating', 'Dairy Barn A - Stall 07', 16.2, 32.0, 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=600&q=80', 'Heat tolerant'),
('BD-COW-108', '982000418291008', 'Rupomoti', 'Cattle', 'Red Chittagong', 'Female', '2023-02-14', 310.0, 3.00, 'Under Treatment', 'Clinic Pen 02', 7.5, 22.0, 'https://images.unsplash.com/photo-1527153857715-3908f2ae5e81?auto=format&fit=crop&w=600&q=80', 'Mastitis treatment');
```

---

## 🎓 4. Teacher's Viva / Defense Questions & Answers (JSP & Servlet)

### Q1: What is the lifecycle of a Servlet?
**Answer:**
A Servlet's lifecycle has three main phases:
1. `init()`: Called once when the servlet is first loaded into container memory.
2. `service()` / `doGet()` / `doPost()`: Called repeatedly on each client HTTP request to handle logic.
3. `destroy()`: Called once when the server shuts down or context unloads.

### Q2: What is the difference between RequestDispatcher.forward() and response.sendRedirect()?
**Answer:**
- `RequestDispatcher.forward()` happens entirely on the server-side. The URL in the browser address bar does not change, and request attributes are preserved. Used when forwarding from Controller Servlet to JSP View.
- `response.sendRedirect()` sends an HTTP 302 redirect response back to the client browser, causing a brand new GET request. Used in `doPost()` after saving data to prevent duplicate form submissions.

### Q3: Why is JSTL preferred over Java scriptlets (`<% ... %>`) in JSP?
**Answer:**
Scriptlets mix business logic into presentation, creating messy code that is hard to maintain. JSTL (`<c:forEach>`, `<c:if>`) and Expression Language (`${animal.name}`) enforce clean separation of concerns and prevent XSS vulnerabilities.
