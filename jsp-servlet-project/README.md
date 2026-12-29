# 🐄 Smart Livestock Farm Management System
### Enterprise Java EE MVC Web Application (JSP, Servlets, MySQL & Apache Tomcat)
**Full-Stack Academic Capstone / Final Year Project Submission Package**

---

## 🚀 Apache Tomcat-এ সরাসরি Deploy করার নিয়ম (Direct Tomcat Deployment)

এই প্রোজেক্টটির **Ready-to-Deploy WAR ফাইল** (`smart-livestock-farm.war`) ইতিমধ্যে তৈরি করা আছে। আপনাকে কোনো কোড কম্পাইল না করেও সরাসরি Tomcat-এ রান করতে পারবেন:

### ধাপ ১: Tomcat Server-এ WAR ফাইল কপি করুন
1. আপনার কম্পিউটারের **Apache Tomcat** ফোল্ডারে যান (যেমন: `C:\apache-tomcat-9.0.x\` বা `C:\Program Files\Apache Software Foundation\Tomcat 9.0\`).
2. `webapps` ফোল্ডারটি ওপেন করুন:
   ```
   C:\apache-tomcat-9.0.x\webapps\
   ```
3. এই প্রজেক্টের `jsp-servlet-project/smart-livestock-farm.war` ফাইলটি কপি করে Tomcat-এর `webapps/` ফোল্ডারে পেস্ট করে দিন।

### ধাপ ২: MySQL ডাটাবেস সেটআপ করুন
1. **MySQL Workbench** বা **phpMyAdmin** বা কমান্ড লাইনে ঢুকুন।
2. `jsp-servlet-project/database.sql` স্ক্রিপ্টটি রান করুন:
   ```bash
   mysql -u root -p < database.sql
   ```
   *(এটি `smart_livestock_db` ডাটাবেস, সব টেবিল এবং প্রয়োজনীয় টেস্ট ডাটা স্বয়ংক্রিয়ভাবে তৈরি করবে।)*
   *(উল্লেখ্য: ডাটাবেস কানেকশন না পেলেও সিস্টেম ক্র্যাশ করবে না; `DBConnection.java`-তে বিল্ট-ইন ইন-মেমোরি ফলব্যাক যুক্ত আছে, যা ভাইভা/প্রেজেন্টেশনে ১০০% সেইফ।)*

### ধাপ ৩: Tomcat সার্ভার স্টার্ট করুন
1. Tomcat-এর `bin` ফোল্ডারে গিয়ে `startup.bat` (Windows) অথবা `./startup.sh` (Linux/Mac) ডাবল ক্লিক করুন।
2. Tomcat স্বয়ংক্রিয়ভাবে `smart-livestock-farm.war` ফাইলটি এক্সট্র্যাক্ট করে ডিপ্লয় করে নিবে।
3. ব্রাউজার ওপেন করে এই লিংকে প্রবেশ করুন:
   ```
   http://localhost:8080/smart-livestock-farm/
   অথবা
   http://localhost:8080/smart-livestock-farm/dashboard
   ```

---

### ⚠️ HTTP Status 404 - "The requested resource [/smart-livestock-farm] is not available" সমাধান:
যদি Tomcat 9-এ এই এরর আসে, নিচের ধাপগুলো অনুসরণ করুন:

1. **পুরনো ফোল্ডার ও ক্যাশ ক্লিন করুন (সবচেয়ে গুরুত্বপূর্ণ):**
   - Tomcat বন্ধ করুন (`shutdown.bat` চালান)।
   - Tomcat-এর `webapps/` ফোল্ডারে যান এবং আগের আনপ্যাক হওয়া `smart-livestock-farm` ফোল্ডারটি ডিলিট করে দিন।
   - এবার নতুন আপডেট করা `smart-livestock-farm.war` ফাইলটি `webapps/` এ কপি করুন।
   - Tomcat-এর `work/Catalina/localhost/` ফোল্ডারের ভেতর `smart-livestock-farm` ফোল্ডার থাকলে ডিলিট করে দিন (ক্যাশ ফ্রেশ করার জন্য)।
   - এবার `startup.bat` দিয়ে Tomcat পুনরায় স্টার্ট করুন।

2. **Java Version ও Root Redirect ফিক্স (ইতিমধ্যে সমাধান করা হয়েছে):**
   - এই নতুন WAR প্যাকেজে রুটে অটোমেটিক রিডাইরেক্টের জন্য **`index.jsp`** যুক্ত করা হয়েছে (যাতে সরাসরি `http://localhost:8080/smart-livestock-farm` লিখলেও ড্যাশবোর্ডে চলে যায়)।
   - সকল জাভা ক্লাস ফাইল **Java 8 bytecode (Target 1.8)** দিয়ে কম্পাইল করা হয়েছে, ফলে আপনার কম্পিউটারে Java 8, Java 11, Java 17 বা 21 যাই থাকুক না কেন, কোনো `UnsupportedClassVersionError` ছাড়াই Tomcat 9.0.41-এ স্মুথলি রান হবে।

---

## 📌 1. Project Architecture (MVC Pattern)

This project strictly follows the **Model-View-Controller (MVC)** architectural design:

```
jsp-servlet-project/
├── smart-livestock-farm.war              # Pre-compiled deployable WAR package
├── pom.xml                               # Maven project dependencies & WAR plugin
├── database.sql                          # MySQL Database DDL & realistic seed data
└── src/
    └── main/
        ├── java/com/smartfarm/
        │   ├── model/                    # Model: JavaBeans / POJOs
        │   │   ├── User.java             # System user & role credentials
        │   │   ├── Animal.java           # Livestock ear tag & animal profile
        │   │   ├── HealthRecord.java     # Clinical diagnosis & treatment
        │   │   ├── Vaccination.java      # Immunization schedules
        │   │   ├── FeedItem.java         # Warehouse feed stocks & costs
        │   │   ├── ProductionLog.java    # Lactation & egg collection logs
        │   │   └── Alert.java            # System notifications & warnings
        │   ├── dao/                      # Data Access Objects (JDBC PreparedStatements)
        │   │   ├── UserDAO.java          # Authentication & sessions
        │   │   ├── AnimalDAO.java        # Animal CRUD, search & profile history update
        │   │   ├── HealthDAO.java        # Diagnoses & vaccine schedule
        │   │   ├── FeedDAO.java          # Warehouse stock & consumption
        │   │   ├── ProductionDAO.java    # Milk & yield logs
        │   │   └── AlertDAO.java         # Alert generation & resolution
        │   ├── controller/               # Controller: Java Servlets (HttpServlet)
        │   │   ├── LoginServlet.java     # /login, /logout (session management)
        │   │   ├── DashboardServlet.java # /dashboard (KPI aggregations & summary)
        │   │   ├── AnimalServlet.java    # /animals (filters, profile, history edit, add animal)
        │   │   ├── HealthServlet.java    # /health (diagnoses, withholding dates)
        │   │   ├── FeedServlet.java      # /feed (inventory & restock)
        │   │   ├── ProductionServlet.java# /production (AM/PM milking logs)
        │   │   ├── BiogasServlet.java    # /biogas (manure, energy & bio-fertilizer)
        │   │   ├── SensorServlet.java    # /sensors (IoT microclimate & THI automation)
        │   │   ├── EstimatorServlet.java # /estimator (Shaeffer biometric weight & BCS)
        │   │   ├── AlertServlet.java     # /alerts (critical issues & resolve)
        │   │   └── AnalyticsServlet.java # /analytics (production charts & P&L)
        │   └── util/
        │       └── DBConnection.java     # MySQL JDBC connection management & fallback
        └── webapp/                       # View: JavaServer Pages (JSP) + JSTL
            ├── WEB-INF/
            │   └── web.xml               # Deployment descriptor & URL mappings
            ├── includes/
            │   ├── navbar.jsp            # Shared navigation header & tabs
            │   └── footer.jsp            # Footer with project metadata
            ├── login.jsp                 # User authentication with demo roles
            ├── dashboard.jsp             # High-level KPIs, sensors & biogas snapshot
            ├── animals.jsp               # Animal cards, search & Add Animal modal
            ├── animal-profile.jsp        # Individual profile, history edit & health records
            ├── health.jsp                # Clinical records & vaccination calendar
            ├── feed.jsp                  # Feed warehouse silos & restock forms
            ├── production.jsp            # Milk collection logs & butterfat/SNF tests
            ├── biogas.jsp                # Waste & biogas circular economy calculator
            ├── sensors.jsp               # IoT Barn sensors, heat stress & ventilation actuators
            ├── estimator.jsp             # Biometric weight & BCS calculator
            ├── alerts.jsp                # Alert notifications with resolution actions
            └── analytics.jsp             # Chart.js graphs & monthly enterprise P&L
```

---

## 🛠️ 2. IDE-তে রান করার নিয়ম (NetBeans / Eclipse / IntelliJ)

### Option A: NetBeans IDE
1. Open **NetBeans IDE**.
2. Go to **File -> Open Project...** and select the `jsp-servlet-project` folder.
3. NetBeans will detect the `pom.xml` Maven Web Application.
4. Right-click the project -> **Properties -> Run**.
5. Select your **Apache Tomcat** server (Tomcat 9 or 10).
6. Press **F6** (or click **Run**). NetBeans will compile and launch your browser at:
   ```
   http://localhost:8080/smart-livestock-farm/dashboard
   ```

### Option B: Eclipse IDE (for Enterprise Java)
1. Open **Eclipse IDE for Enterprise Java and Web Developers**.
2. Click **File -> Import... -> Maven -> Existing Maven Projects**.
3. Browse to `jsp-servlet-project` and click **Finish**.
4. In the **Servers** tab, ensure Apache Tomcat is configured.
5. Right-click the project -> **Run As -> Run on Server** -> Select Tomcat -> **Finish**.

### Option C: IntelliJ IDEA (Ultimate)
1. Open **IntelliJ IDEA**.
2. Open the `jsp-servlet-project` directory.
3. Click **Add Configuration** -> **Tomcat Server** -> **Local**.
4. Under **Deployment**, click **+** -> **Artifact** -> `smart-livestock-farm:war exploded`.
5. Click **Run** (Shift+F10).

---

## 🔐 3. Default Demo Accounts

| Role | Username | Password | Access Level |
|---|---|---|---|
| Farm Owner / Farmer | `owner` | `owner123` | Full farm control, financials & P&L |
| Veterinary Officer | `vet` | `vet123` | Clinical diagnoses, prescriptions & vaccines |
| Feed & Operations Lead | `manager` | `manager123` | Silo restocking, rations & milking logs |

---

## 🎓 4. Teacher's Viva & Lab Defense Q&A (JSP & Servlet)

### Q1: What is the MVC pattern and how did you implement it?
**Answer:**
* **Model:** JavaBean classes (`Animal.java`, `FeedItem.java`) encapsulate properties, while DAO classes (`AnimalDAO.java`, `HealthDAO.java`) handle database queries using JDBC `PreparedStatement`.
* **Controller:** Java Servlets extending `HttpServlet` (`DashboardServlet`, `AnimalServlet`) intercept HTTP GET/POST requests, invoke DAO business logic, and forward data using `request.setAttribute()`.
* **View:** JSP pages (`dashboard.jsp`, `animals.jsp`) dynamically render the user interface using JSTL (`<c:forEach>`, `<c:if>`) and Expression Language (`${animal.name}`).

### Q2: Why is `PreparedStatement` preferred over `Statement`?
**Answer:**
`PreparedStatement` pre-compiles SQL statements on the database engine, providing significant performance benefits for repeated operations. Crucially, it parameterizes inputs using `?` placeholders, completely preventing **SQL Injection** vulnerabilities.

### Q3: What is the difference between `RequestDispatcher.forward()` and `response.sendRedirect()`?
**Answer:**
* `RequestDispatcher.forward()` executes entirely on the server side; the URL in the browser address bar does not change, and request-scoped attributes are preserved. Used when forwarding from a Controller Servlet to a JSP view.
* `response.sendRedirect()` issues an HTTP 302 redirect response to the client browser, causing a brand new GET request. Used in `doPost()` after saving data (Post/Redirect/Get pattern) to prevent duplicate submissions on browser refresh.
