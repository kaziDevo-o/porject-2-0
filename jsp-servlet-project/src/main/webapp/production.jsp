<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Production Tracking - Smart Livestock Farm (JSP Servlet)</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-stone-100 text-stone-900 font-sans min-h-screen flex flex-col justify-between">

    <jsp:include page="includes/navbar.jsp">
        <jsp:param name="activeTab" value="production" />
    </jsp:include>

    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h1 data-i18n="prodTitle" class="text-2xl font-extrabold text-stone-900 tracking-tight">Milk &amp; Production Tracking (৳)</h1>
                <p data-i18n="prodSubtitle" class="text-xs text-stone-500">Morning and evening milking sessions, fat/SNF laboratory tests, and automated milk revenue in Taka (৳)</p>
            </div>
            <button onclick="document.getElementById('logMilkModal').classList.remove('hidden')" data-i18n="btnRecordMilk"
                    class="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-xs transition-colors self-start md:self-auto">
                + Record Milking Session
            </button>
        </div>

        <c:if test="${param.logged == 'true'}">
            <div class="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold">
                ✅ Milking collection record logged and saved to MySQL database!
            </div>
        </c:if>

        <!-- KPI Summary Cards -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div class="bg-white p-4 rounded-xl border border-stone-200 shadow-xs">
                <span class="text-stone-500 text-xs font-semibold">Today's Cattle Milk</span>
                <div class="text-2xl font-black text-emerald-700 mt-1">
                    <c:out value="${todayMilkLiters}"/> <span class="text-xs font-normal text-stone-500">Liters</span>
                </div>
            </div>
            <div class="bg-white p-4 rounded-xl border border-stone-200 shadow-xs">
                <span class="text-stone-500 text-xs font-semibold">Average Butterfat</span>
                <div class="text-2xl font-black text-stone-900 mt-1">
                    <c:out value="${avgFat}"/>% <span class="text-xs font-normal text-stone-500">fat</span>
                </div>
            </div>
            <div class="bg-white p-4 rounded-xl border border-stone-200 shadow-xs">
                <span class="text-stone-500 text-xs font-semibold">Average Solids-Not-Fat</span>
                <div class="text-2xl font-black text-stone-900 mt-1">
                    <c:out value="${avgSnf}"/>% <span class="text-xs font-normal text-stone-500">SNF</span>
                </div>
            </div>
            <div class="bg-white p-4 rounded-xl border border-stone-200 shadow-xs">
                <span class="text-stone-500 text-xs font-semibold">Today's Milk Gross Revenue</span>
                <div class="text-2xl font-extrabold text-emerald-800 mt-1 tabular-nums">
                    ৳<c:out value="${dailyMilkRevenue}"/> <span class="text-xs font-normal text-stone-500">(@ ৳75.00/L)</span>
                </div>
            </div>
        </div>

        <!-- Production Table -->
        <div class="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
            <div class="p-5 border-b border-stone-100 flex justify-between items-center">
                <h2 class="text-sm font-black text-stone-900">Historical Lactation Log Entries</h2>
                <span class="text-xs text-stone-500">${logs.size()} entries logged</span>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full text-left text-xs">
                    <thead class="bg-stone-50 text-stone-500 uppercase tracking-wider text-[10px] font-bold border-b border-stone-200">
                        <tr>
                            <th class="px-5 py-3">Date</th>
                            <th class="px-5 py-3">Animal Tag</th>
                            <th class="px-5 py-3">Species</th>
                            <th class="px-5 py-3">Session</th>
                            <th class="px-5 py-3">Yield Quantity</th>
                            <th class="px-5 py-3">Butterfat %</th>
                            <th class="px-5 py-3">SNF %</th>
                            <th class="px-5 py-3">Milker</th>
                            <th class="px-5 py-3 text-right">Est. Value</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-stone-100 text-stone-700">
                        <c:forEach var="log" items="${logs}">
                            <tr class="hover:bg-stone-50 transition-colors">
                                <td class="px-5 py-3 text-stone-500 font-mono"><c:out value="${log.logDate}"/></td>
                                <td class="px-5 py-3 font-mono font-bold text-stone-900">
                                    <a href="${pageContext.request.contextPath}/animals?action=view&tag=${log.animalTag}" class="text-emerald-700 hover:underline">
                                        <c:out value="${log.animalTag}"/>
                                    </a>
                                </td>
                                <td class="px-5 py-3"><c:out value="${log.species}"/></td>
                                <td class="px-5 py-3">
                                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${log.session == 'Morning' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'}">
                                        <c:out value="${log.session}"/>
                                    </span>
                                </td>
                                <td class="px-5 py-3 font-extrabold text-emerald-800"><c:out value="${log.yieldQuantity}"/> L</td>
                                <td class="px-5 py-3"><c:out value="${log.fatPercentage}"/>%</td>
                                <td class="px-5 py-3"><c:out value="${log.snfPercentage}"/>%</td>
                                <td class="px-5 py-3 text-stone-600"><c:out value="${log.milker}"/></td>
                                <td class="px-5 py-3 text-right font-bold text-stone-900 tabular-nums">
                                    ৳<c:out value="${log.getEstimatedRevenue(75.0)}"/>
                                </td>
                            </tr>
                        </c:forEach>
                    </tbody>
                </table>
            </div>
        </div>

    </main>

    <!-- Modal: Record Milking Session -->
    <div id="logMilkModal" class="hidden fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl border border-stone-200 shadow-xl max-w-md w-full p-6 space-y-4 text-xs">
            <div class="flex justify-between items-center pb-2 border-b border-stone-100">
                <h3 class="text-base font-black text-stone-900">Record Milking Session (MySQL)</h3>
                <button onclick="document.getElementById('logMilkModal').classList.add('hidden')" class="text-stone-400 hover:text-stone-700 text-xl font-bold">&times;</button>
            </div>
            <form action="${pageContext.request.contextPath}/production" method="POST" class="space-y-3">
                <div>
                    <label class="font-bold text-stone-700 block mb-1">Select Animal *</label>
                    <select name="animalTag" required class="w-full px-3 py-2 border rounded-xl font-medium">
                        <c:forEach var="a" items="${animals}">
                            <option value="${a.tagId}">${a.tagId} - ${a.name} (${a.species})</option>
                        </c:forEach>
                    </select>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Species</label>
                        <select name="species" class="w-full px-3 py-2 border rounded-xl">
                            <option value="Cattle">Cattle</option>
                            <option value="Goat">Goat</option>
                        </select>
                    </div>
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Session</label>
                        <select name="session" class="w-full px-3 py-2 border rounded-xl font-medium">
                            <option value="Morning">Morning</option>
                            <option value="Evening">Evening</option>
                        </select>
                    </div>
                </div>

                <div class="grid grid-cols-3 gap-3">
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Yield (Liters) *</label>
                        <input type="number" step="0.1" name="yieldQuantity" placeholder="12.5" required class="w-full px-3 py-2 border rounded-xl font-bold">
                    </div>
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Butterfat %</label>
                        <input type="number" step="0.1" name="fatPercentage" value="4.0" class="w-full px-3 py-2 border rounded-xl">
                    </div>
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">SNF %</label>
                        <input type="number" step="0.1" name="snfPercentage" value="8.6" class="w-full px-3 py-2 border rounded-xl">
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Milker Staff</label>
                        <input type="text" name="milker" value="Sujon Mia" class="w-full px-3 py-2 border rounded-xl">
                    </div>
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Date</label>
                        <input type="date" name="logDate" class="w-full px-3 py-2 border rounded-xl">
                    </div>
                </div>

                <div class="pt-3 flex justify-end gap-2">
                    <button type="button" onclick="document.getElementById('logMilkModal').classList.add('hidden')" class="px-4 py-2 border rounded-xl font-bold">Cancel</button>
                    <button type="submit" class="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-xs">Save to MySQL</button>
                </div>
            </form>
        </div>
    </div>

    <jsp:include page="includes/footer.jsp" />

</body>
</html>
