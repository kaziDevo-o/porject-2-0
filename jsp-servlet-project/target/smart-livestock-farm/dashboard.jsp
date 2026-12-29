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
<body class="bg-stone-100 text-stone-900 font-sans min-h-screen flex flex-col justify-between">

    <jsp:include page="includes/navbar.jsp">
        <jsp:param name="activeTab" value="dashboard" />
    </jsp:include>

    <!-- Main Container -->
    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        <!-- Top Banner -->
        <div class="bg-gradient-to-r from-emerald-800 via-teal-800 to-stone-900 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <span class="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-400/30">
                    🟢 Green Valley Precision Agro-Farm #01 (Java EE MVC &amp; MySQL)
                </span>
                <h1 class="text-2xl sm:text-3xl font-black mt-2 tracking-tight">Executive Livestock Farm Dashboard</h1>
                <p class="text-emerald-100/80 text-xs sm:text-sm mt-1">Live herd records, lactation yields, feed warehouse stock, and circular biogas waste conversion.</p>
            </div>
            <div class="flex flex-wrap gap-2">
                <a href="${pageContext.request.contextPath}/animals" class="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-bold text-xs rounded-xl transition-all shadow-sm">
                    + Register Animal
                </a>
                <a href="${pageContext.request.contextPath}/production" class="px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl border border-white/20 transition-all">
                    🥛 Log Milk
                </a>
            </div>
        </div>

        <!-- KPI Cards Grid -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <!-- 1. Total Animals -->
            <div class="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
                <span class="text-stone-500 text-xs font-semibold">Total Registered Herd</span>
                <div class="text-2xl sm:text-3xl font-black text-stone-900 mt-1">
                    <c:out value="${totalAnimals}" default="8" /> <span class="text-xs font-normal text-stone-500">heads</span>
                </div>
                <div class="text-[11px] text-stone-600 mt-2 flex items-center gap-1 font-medium">
                    <span class="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 font-bold"><c:out value="${totalCattle}"/> Cattle</span>
                    <span class="px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 font-bold"><c:out value="${totalGoats + totalSheep}"/> Goats/Sheep</span>
                </div>
            </div>

            <!-- 2. Daily Milk Yield -->
            <div class="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
                <span class="text-stone-500 text-xs font-semibold">Today's Milk Yield</span>
                <div class="text-2xl sm:text-3xl font-black text-emerald-700 mt-1">
                    <c:out value="${todayMilkLiters}" default="48.2" /> <span class="text-xs font-normal text-stone-500">Liters</span>
                </div>
                <div class="text-[11px] text-stone-600 mt-2 font-medium">
                    <span class="text-emerald-700 font-bold"><c:out value="${lactatingCount}"/> cows</span> actively lactating today
                </div>
            </div>

            <!-- 3. Health & Quarantine Status -->
            <div class="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
                <span class="text-stone-500 text-xs font-semibold">Clinic &amp; Treatment Pen</span>
                <div class="text-2xl sm:text-3xl font-black ${sickCount > 0 ? 'text-amber-600' : 'text-emerald-700'} mt-1">
                    <c:out value="${sickCount}" default="1" /> <span class="text-xs font-normal text-stone-500">under care</span>
                </div>
                <div class="text-[11px] text-stone-600 mt-2 font-medium">
                    <a href="${pageContext.request.contextPath}/health" class="text-amber-700 hover:underline font-bold">
                        View treatment protocols &rarr;
                    </a>
                </div>
            </div>

            <!-- 4. Biogas Production -->
            <div class="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
                <span class="text-stone-500 text-xs font-semibold">Biogas Renewable Energy</span>
                <div class="text-2xl sm:text-3xl font-black text-teal-700 mt-1">
                    <c:out value="${dailyBiogasM3}" default="4.7" /> <span class="text-xs font-normal text-stone-500">m³/day</span>
                </div>
                <div class="text-[11px] text-stone-600 mt-2 font-medium">
                    Eq: <strong class="text-teal-800"><c:out value="${monthlyLpgKg}"/> kg</strong> LPG/mo saving
                </div>
            </div>
        </div>

        <!-- Barn IoT Telemetry & Circular Biogas Section -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <!-- Barn Environment Telemetry -->
            <div class="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 space-y-4">
                <div class="flex items-center justify-between border-b border-stone-100 pb-3">
                    <h2 class="text-sm font-black text-stone-900 flex items-center gap-2">
                        🌡️ Barn IoT Conditions (Live)
                    </h2>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                        THI: <c:out value="${barnThi}"/>
                    </span>
                </div>
                <div class="grid grid-cols-2 gap-3 text-xs">
                    <div class="p-3 rounded-xl bg-stone-50 border border-stone-100">
                        <span class="text-stone-500 block">Temperature</span>
                        <span class="text-lg font-black text-stone-900"><c:out value="${barnTemp}"/> °C</span>
                    </div>
                    <div class="p-3 rounded-xl bg-stone-50 border border-stone-100">
                        <span class="text-stone-500 block">Relative Humidity</span>
                        <span class="text-lg font-black text-stone-900"><c:out value="${barnHumidity}"/> %</span>
                    </div>
                </div>
                <div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                    <span class="font-bold">Heat Stress Advisory:</span> Moderate heat stress detected. Barn ventilation exhaust fan recommended.
                </div>
            </div>

            <!-- Circular Biogas & Fertilizer Snapshot -->
            <div class="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 space-y-4">
                <div class="flex items-center justify-between border-b border-stone-100 pb-3">
                    <h2 class="text-sm font-black text-stone-900 flex items-center gap-2">
                        ♻️ Biogas Circular Economy
                    </h2>
                    <a href="${pageContext.request.contextPath}/biogas" class="text-xs text-emerald-700 font-bold hover:underline">
                        Calculator &rarr;
                    </a>
                </div>
                <div class="space-y-2 text-xs">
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
                        <span>Total Monthly Energy &amp; Fert. Savings:</span>
                        <span>$<c:out value="${monthlySavingsUsd}"/> / mo</span>
                    </div>
                </div>
            </div>

            <!-- Feed Warehouse Status -->
            <div class="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 space-y-4">
                <div class="flex items-center justify-between border-b border-stone-100 pb-3">
                    <h2 class="text-sm font-black text-stone-900 flex items-center gap-2">
                        🌾 Feed Warehouse Stock
                    </h2>
                    <a href="${pageContext.request.contextPath}/feed" class="text-xs text-emerald-700 font-bold hover:underline">
                        Manage &rarr;
                    </a>
                </div>
                <div class="space-y-2.5 text-xs">
                    <c:forEach var="feed" items="${feeds}" begin="0" end="3">
                        <div>
                            <div class="flex justify-between text-[11px] mb-1">
                                <span class="font-bold text-stone-800"><c:out value="${feed.name}"/></span>
                                <span class="${feed.lowStock ? 'text-rose-600 font-bold' : 'text-stone-500'}">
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

        <!-- Recent Registered Herd Table -->
        <div class="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
            <div class="p-5 border-b border-stone-100 flex justify-between items-center">
                <div>
                    <h2 class="text-sm font-black text-stone-900">Registered Livestock Profiles</h2>
                    <p class="text-xs text-stone-500">RFID ear tagged animals stored in MySQL</p>
                </div>
                <a href="${pageContext.request.contextPath}/animals" class="text-xs text-emerald-700 font-bold hover:underline">
                    View All Animals &rarr;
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
                                <td class="px-5 py-3">
                                    <c:out value="${a.weightKg}" /> kg <span class="text-stone-400">|</span> BCS <c:out value="${a.bodyConditionScore}" />
                                </td>
                                <td class="px-5 py-3">
                                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${a.status == 'Lactating' ? 'bg-emerald-100 text-emerald-800' : (a.status == 'Under Treatment' ? 'bg-rose-100 text-rose-800' : 'bg-stone-100 text-stone-800')}">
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
