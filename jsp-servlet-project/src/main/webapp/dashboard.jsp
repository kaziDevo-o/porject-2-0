<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard - Smart Livestock Farm (JSP Servlet MVC)</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-stone-100 text-stone-900 min-h-screen flex flex-col justify-between relative">

    <jsp:include page="includes/navbar.jsp">
        <jsp:param name="activeTab" value="dashboard" />
    </jsp:include>

    <!-- Main Container -->
    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 relative z-10">

        <c:if test="${param.accessDenied == 'report'}">
            <div data-i18n="accessDeniedBanner" class="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-xl text-xs font-bold shadow-xs">
                Access Denied: Monthly Report &amp; financial analytics are restricted to Farm Owners only.
            </div>
        </c:if>

        <!-- Welcome Hero Banner with Blended Pasture Cows Background -->
        <div class="relative rounded-2xl overflow-hidden border border-emerald-200/80 shadow-sm bg-white/95">
            <img src="${pageContext.request.contextPath}/images/farm_pasture_cows.jpg" alt=""
                 onerror="this.style.display='none'"
                 class="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none select-none" />
            <div class="absolute inset-0 bg-gradient-to-r from-white via-white/95 to-white/65 pointer-events-none"></div>

            <div class="relative z-10 p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div class="max-w-2xl">
                    <span data-i18n="dashBadge" class="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                        Green Valley Precision Agro-Farm #01
                    </span>
                    <h1 data-i18n="dashTitle" class="text-2xl sm:text-3xl font-extrabold mt-1 text-stone-900 tracking-tight">
                        Smart Livestock Farm Dashboard
                    </h1>
                    <p data-i18n="dashSubtitle" class="text-stone-600 text-xs sm:text-sm mt-1">
                        Live herd records, daily milk yields, feed warehouse stock in Taka (৳), and biogas waste conversion.
                    </p>
                </div>
                <div class="flex flex-wrap gap-2">
                    <a href="${pageContext.request.contextPath}/animals" data-i18n="btnRegisterAnimal"
                       class="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl transition-all shadow-xs">
                        + Register Animal
                    </a>
                    <a href="${pageContext.request.contextPath}/production" data-i18n="btnLogMilk"
                       class="px-3.5 py-2 bg-white hover:bg-emerald-50 text-emerald-800 font-bold text-xs rounded-xl border border-emerald-200 transition-all">
                        Log Milk
                    </a>
                    <c:if test="${sessionScope.isOwner == true}">
                        <a href="${pageContext.request.contextPath}/analytics" data-i18n="btnMonthlyReport"
                           class="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs rounded-xl transition-all shadow-xs">
                            Monthly Report (৳)
                        </a>
                    </c:if>
                </div>
            </div>
        </div>

        <!-- KPI Cards Grid -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="bg-white/95 p-5 rounded-2xl border border-stone-200 shadow-xs">
                <span data-i18n="kpiTotalHerd" class="text-stone-500 text-xs font-semibold">Total Registered Herd</span>
                <div class="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1 tabular-nums">
                    <c:out value="${totalAnimals}" default="8" /> <span class="text-xs font-normal text-stone-500">heads</span>
                </div>
                <div class="text-[11px] text-stone-600 mt-2 font-medium">
                    <strong class="text-emerald-800"><c:out value="${totalCattle}"/> Cattle</strong>
                    <span class="mx-1 text-stone-300">|</span>
                    <strong class="text-amber-800"><c:out value="${totalGoats + totalSheep}"/> Goats/Sheep</strong>
                </div>
            </div>

            <div class="bg-white/95 p-5 rounded-2xl border border-stone-200 shadow-xs">
                <span data-i18n="kpiMilkYield" class="text-stone-500 text-xs font-semibold">Today's Milk Yield</span>
                <div class="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-1 tabular-nums">
                    <c:out value="${todayMilkLiters}" default="48.2" /> <span class="text-xs font-normal text-stone-500">Liters</span>
                </div>
                <div class="text-[11px] text-stone-600 mt-2 font-medium">
                    <strong class="text-emerald-700"><c:out value="${lactatingCount}"/> cows</strong> actively lactating today
                </div>
            </div>

            <div class="bg-white/95 p-5 rounded-2xl border border-stone-200 shadow-xs">
                <span data-i18n="kpiClinic" class="text-stone-500 text-xs font-semibold">Clinic &amp; Treatment Pen</span>
                <div class="text-2xl sm:text-3xl font-extrabold ${sickCount > 0 ? 'text-amber-600' : 'text-emerald-700'} mt-1 tabular-nums">
                    <c:out value="${sickCount}" default="1" /> <span class="text-xs font-normal text-stone-500">under care</span>
                </div>
                <div class="text-[11px] text-stone-600 mt-2 font-medium">
                    <a href="${pageContext.request.contextPath}/health" class="text-amber-700 hover:underline font-bold">
                        View treatment protocols &rarr;
                    </a>
                </div>
            </div>

            <div class="bg-white/95 p-5 rounded-2xl border border-stone-200 shadow-xs">
                <span data-i18n="kpiBiogas" class="text-stone-500 text-xs font-semibold">Biogas Renewable Energy</span>
                <div class="text-2xl sm:text-3xl font-extrabold text-teal-700 mt-1 tabular-nums">
                    <c:out value="${dailyBiogasM3}" default="4.7" /> <span class="text-xs font-normal text-stone-500">m³/day</span>
                </div>
                <div class="text-[11px] text-stone-600 mt-2 font-medium">
                    Eq: <strong class="text-teal-800"><c:out value="${monthlyLpgKg}"/> kg</strong> LPG/mo saving
                </div>
            </div>
        </div>

        <!-- Field Spotlight Photo + Operational Snapshots -->
        <div class="grid grid-cols-1 md:grid-cols-12 gap-6">
            <!-- Livestock Field Spotlight Card -->
            <div class="md:col-span-4 relative rounded-2xl overflow-hidden border border-stone-200 shadow-xs min-h-[220px] bg-emerald-950 flex flex-col justify-end p-5 text-white">
                <img src="${pageContext.request.contextPath}/images/farm_goats_poultry.jpg" alt="Goats and free-range hens in a sunlit paddock"
                     onerror="this.style.display='none'"
                     class="absolute inset-0 w-full h-full object-cover" />
                <div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/45 to-slate-900/15"></div>
                <div class="relative z-10 space-y-1.5">
                    <h2 data-i18n="spotlightTitle" class="text-base font-extrabold leading-snug">Healthy Pastures &amp; Balanced Care</h2>
                    <p data-i18n="spotlightDesc" class="text-xs text-stone-100/90 leading-relaxed">
                        Daily herd tracking, timely FMD/PPR vaccinations, and Taka-based feed control across cattle, goat, and poultry sheds.
                    </p>
                </div>
            </div>

            <!-- Circular Biogas & Fertilizer Snapshot (BDT ৳) -->
            <div class="md:col-span-4 bg-white/95 rounded-2xl border border-stone-200 shadow-xs p-5 space-y-4">
                <div class="flex items-center justify-between border-b border-stone-100 pb-3">
                    <h2 data-i18n="biogasCardTitle" class="text-sm font-extrabold text-stone-900">Biogas Circular Economy (৳)</h2>
                    <a href="${pageContext.request.contextPath}/biogas" class="text-xs text-emerald-700 font-bold hover:underline">
                        Calculator &rarr;
                    </a>
                </div>
                <div class="space-y-2 text-xs tabular-nums">
                    <div class="flex justify-between py-1 border-b border-stone-100">
                        <span class="text-stone-500">Daily Manure Yield:</span>
                        <strong class="text-stone-800"><c:out value="${dailyManureKg}"/> kg/day</strong>
                    </div>
                    <div class="flex justify-between py-1 border-b border-stone-100">
                        <span class="text-stone-500">Daily Electricity Potential:</span>
                        <strong class="text-stone-800"><c:out value="${dailyElectricityKwh}"/> kWh/day</strong>
                    </div>
                    <div class="flex justify-between py-1 border-b border-stone-100">
                        <span class="text-stone-500">Monthly Bio-fertilizer Slurry:</span>
                        <strong class="text-stone-800"><c:out value="${monthlyBioFertilizerKg}"/> kg/month</strong>
                    </div>
                    <div class="flex justify-between py-1 text-emerald-800 font-bold">
                        <span>Monthly Savings (৳):</span>
                        <span>৳<c:out value="${monthlySavingsBdt}"/> / mo</span>
                    </div>
                </div>
            </div>

            <!-- Feed Warehouse Status -->
            <div class="md:col-span-4 bg-white/95 rounded-2xl border border-stone-200 shadow-xs p-5 space-y-4">
                <div class="flex items-center justify-between border-b border-stone-100 pb-3">
                    <h2 data-i18n="feedCardTitle" class="text-sm font-extrabold text-stone-900">Feed Warehouse Stock</h2>
                    <a href="${pageContext.request.contextPath}/feed" class="text-xs text-emerald-700 font-bold hover:underline">
                        Manage &rarr;
                    </a>
                </div>
                <div class="space-y-2.5 text-xs">
                    <c:forEach var="feed" items="${feeds}" begin="0" end="3">
                        <div>
                            <div class="flex justify-between text-[11px] mb-1">
                                <span class="font-bold text-stone-800"><c:out value="${feed.name}"/></span>
                                <span class="${feed.lowStock ? 'text-rose-600 font-bold' : 'text-stone-500'} tabular-nums">
                                    <c:out value="${feed.currentStockKg}"/> kg
                                </span>
                            </div>
                            <div class="w-full bg-stone-100 h-1.5 rounded-full overflow-hidden">
                                <div class="${feed.lowStock ? 'bg-rose-500' : 'bg-emerald-500'} h-1.5 rounded-full"
                                     style="width: ${feed.currentStockKg / 35.0}%"></div>
                            </div>
                        </div>
                    </c:forEach>
                </div>
            </div>
        </div>

        <!-- Barn Environment Card -->
        <div class="bg-white/95 rounded-2xl border border-stone-200 shadow-xs p-5">
            <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-100">
                <h2 data-i18n="barnCardTitle" class="text-sm font-extrabold text-stone-900">Barn IoT Conditions (Live)</h2>
                <span class="text-xs font-bold text-amber-800">THI: <c:out value="${barnThi}"/></span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3 text-xs">
                <div class="p-3 rounded-xl bg-stone-50 border border-stone-100">
                    <span class="text-stone-500 block">Temperature</span>
                    <span class="text-lg font-extrabold text-stone-900 tabular-nums"><c:out value="${barnTemp}"/> °C</span>
                </div>
                <div class="p-3 rounded-xl bg-stone-50 border border-stone-100">
                    <span class="text-stone-500 block">Relative Humidity</span>
                    <span class="text-lg font-extrabold text-stone-900 tabular-nums"><c:out value="${barnHumidity}"/> %</span>
                </div>
                <div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex items-center">
                    <span><strong>Heat Stress Advisory:</strong> Moderate heat stress detected. Barn ventilation exhaust fan recommended.</span>
                </div>
            </div>
        </div>

        <!-- Recent Registered Herd Table -->
        <div class="bg-white/95 rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
            <div class="p-5 border-b border-stone-100 flex justify-between items-center">
                <div>
                    <h2 data-i18n="herdTableTitle" class="text-sm font-extrabold text-stone-900">Registered Livestock Profiles</h2>
                    <p data-i18n="herdTableSub" class="text-xs text-stone-500">RFID ear-tagged animals stored in MySQL</p>
                </div>
                <a href="${pageContext.request.contextPath}/animals" class="text-xs text-emerald-700 font-bold hover:underline">
                    <span data-i18n="viewAllAnimals">View All Animals</span> &rarr;
                </a>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full text-left text-xs">
                    <thead class="bg-stone-50 text-stone-500 uppercase tracking-wider text-[10px] font-bold border-b border-stone-200">
                        <tr>
                            <th class="px-5 py-3">Tag ID / RFID</th>
                            <th class="px-5 py-3">Animal Name</th>
                            <th class="px-5 py-3">Species &amp; Breed</th>
                            <th class="px-5 py-3">Weight &amp; BCS</th>
                            <th class="px-5 py-3">Status</th>
                            <th class="px-5 py-3">Location</th>
                            <th class="px-5 py-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-stone-100 text-stone-700">
                        <c:forEach var="a" items="${animals}" begin="0" end="4">
                            <tr class="hover:bg-stone-50 transition-colors">
                                <td class="px-5 py-3 font-mono font-bold text-stone-900">
                                    <c:out value="${a.tagId}" />
                                </td>
                                <td class="px-5 py-3 font-semibold text-stone-900">
                                    <c:out value="${a.name}" />
                                </td>
                                <td class="px-5 py-3">
                                    <span class="font-medium text-stone-800"><c:out value="${a.species}" /></span> - <c:out value="${a.breed}" />
                                </td>
                                <td class="px-5 py-3 tabular-nums">
                                    <c:out value="${a.weightKg}" /> kg <span class="text-stone-400">|</span> BCS <c:out value="${a.bodyConditionScore}" />
                                </td>
                                <td class="px-5 py-3">
                                    <span class="font-bold ${a.status == 'Lactating' ? 'text-emerald-700' : (a.status == 'Under Treatment' ? 'text-rose-700' : 'text-stone-700')}">
                                        <c:out value="${a.status}" />
                                    </span>
                                </td>
                                <td class="px-5 py-3 text-stone-500">
                                    <c:out value="${a.shedLocation}" />
                                </td>
                                <td class="px-5 py-3 text-right">
                                    <a href="${pageContext.request.contextPath}/animals?action=view&tag=${a.tagId}"
                                       class="px-2.5 py-1 rounded bg-stone-100 hover:bg-emerald-50 text-emerald-700 font-bold transition-all">
                                        Profile &rarr;
                                    </a>
                                </td>
                            </tr>
                        </c:forEach>
                    </tbody>
                </table>
            </div>
        </div>

    </main>

    <jsp:include page="includes/footer.jsp" />

</body>
</html>
