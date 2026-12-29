<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Feed Management - Smart Livestock Farm (JSP Servlet)</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-stone-100 text-stone-900 font-sans min-h-screen flex flex-col justify-between">

    <jsp:include page="includes/navbar.jsp">
        <jsp:param name="activeTab" value="feed" />
    </jsp:include>

    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h1 data-i18n="feedTitle" class="text-2xl font-extrabold text-stone-900 tracking-tight">Feed Warehouse &amp; Cost Management (৳)</h1>
                <p data-i18n="feedSubtitle" class="text-xs text-stone-500">Live storage silos, low-inventory threshold triggers, and daily ration feeding expenditure in Taka (৳)</p>
            </div>
            <button onclick="document.getElementById('addFeedModal').classList.remove('hidden')" data-i18n="btnAddFeed"
                    class="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-xs transition-colors self-start md:self-auto">
                + Add Feed Item
            </button>
        </div>

        <c:if test="${param.restocked == 'true'}">
            <div class="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold">
                ✅ Feed stock replenished and updated in MySQL database!
            </div>
        </c:if>

        <c:if test="${param.itemAdded == 'true'}">
            <div class="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold">
                ✅ New ration ingredient registered in feed inventory!
            </div>
        </c:if>

        <!-- KPI Summary Cards -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div class="bg-white p-4 rounded-xl border border-stone-200 shadow-xs">
                <span class="text-stone-500 text-xs font-semibold">Total Warehouse Stock</span>
                <div class="text-2xl font-black text-stone-900 mt-1">
                    <c:out value="${totalStockKg}"/> <span class="text-xs font-normal text-stone-500">kg</span>
                </div>
            </div>
            <div class="bg-white p-4 rounded-xl border border-stone-200 shadow-xs">
                <span class="text-stone-500 text-xs font-semibold">Daily Herd Consumption</span>
                <div class="text-2xl font-black text-stone-900 mt-1">
                    <c:out value="${totalDailyConsumptionKg}"/> <span class="text-xs font-normal text-stone-500">kg/day</span>
                </div>
            </div>
            <div class="bg-white p-4 rounded-xl border border-stone-200 shadow-xs">
                <span class="text-stone-500 text-xs font-semibold">Daily Feed Expenditure</span>
                <div class="text-2xl font-extrabold text-amber-700 mt-1 tabular-nums">
                    ৳<c:out value="${totalDailyFeedCost}"/> <span class="text-xs font-normal text-stone-500">/day</span>
                </div>
            </div>
            <div class="bg-white p-4 rounded-xl border border-stone-200 shadow-xs">
                <span class="text-stone-500 text-xs font-semibold">Buffer Stock Warnings</span>
                <div class="text-2xl font-black ${lowStockCount > 0 ? 'text-rose-600' : 'text-emerald-700'} mt-1">
                    <c:out value="${lowStockCount}"/> <span class="text-xs font-normal text-stone-500">critical silos</span>
                </div>
            </div>
        </div>

        <!-- Feed Items List Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <c:forEach var="f" items="${feeds}">
                <div class="bg-white rounded-2xl border ${f.lowStock ? 'border-rose-300 ring-2 ring-rose-100' : 'border-stone-200'} shadow-xs p-5 flex flex-col justify-between space-y-4">
                    <div>
                        <div class="flex justify-between items-start">
                            <div>
                                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${f.category == 'Roughage' ? 'bg-emerald-100 text-emerald-800' : (f.category == 'Concentrate' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800')}">
                                    <c:out value="${f.category}"/>
                                </span>
                                <h3 class="text-base font-extrabold text-stone-900 mt-1"><c:out value="${f.name}"/></h3>
                            </div>
                            <c:if test="${f.lowStock}">
                                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
                                    Low Stock!
                                </span>
                            </c:if>
                        </div>

                        <div class="grid grid-cols-2 gap-2 text-xs pt-3">
                            <div class="bg-stone-50 p-2.5 rounded-xl">
                                <span class="text-stone-400 block text-[10px]">Current Stock</span>
                                <span class="text-base font-black ${f.lowStock ? 'text-rose-600' : 'text-stone-800'}">
                                    <c:out value="${f.currentStockKg}"/> kg
                                </span>
                                <span class="text-[10px] text-stone-400 block">Min Buffer: <c:out value="${f.minThresholdKg}"/> kg</span>
                            </div>
                            <div class="bg-stone-50 p-2.5 rounded-xl">
                                <span class="text-stone-400 block text-[10px]">Unit Cost</span>
                                <span class="text-base font-extrabold text-stone-800 tabular-nums">৳<c:out value="${f.costPerKg}"/>/kg</span>
                                <span class="text-[10px] text-stone-500 block">Intake: <c:out value="${f.dailyConsumptionKg}"/> kg/day</span>
                            </div>
                        </div>

                        <div class="text-[11px] text-stone-500 pt-2 flex justify-between">
                            <span>Supplier: <strong class="text-stone-700"><c:out value="${f.supplier}"/></strong></span>
                            <span>Restocked: <c:out value="${f.lastRestocked}"/></span>
                        </div>
                    </div>

                    <!-- Quick Restock Form -->
                    <form action="${pageContext.request.contextPath}/feed" method="POST" class="pt-3 border-t border-stone-100 flex gap-2">
                        <input type="hidden" name="action" value="restock">
                        <input type="hidden" name="feedId" value="${f.id}">
                        <input type="number" step="10" name="addedStockKg" placeholder="+ kg" required 
                               class="w-24 px-2.5 py-1.5 border rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500">
                        <button type="submit" class="flex-1 py-1.5 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-lg transition-colors">
                            Restock
                        </button>
                    </form>
                </div>
            </c:forEach>
        </div>

    </main>

    <!-- Modal: Add New Feed Item -->
    <div id="addFeedModal" class="hidden fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl border border-stone-200 shadow-xl max-w-md w-full p-6 space-y-4 text-xs">
            <div class="flex justify-between items-center pb-2 border-b border-stone-100">
                <h3 class="text-base font-black text-stone-900">Add Feed Item to Inventory</h3>
                <button onclick="document.getElementById('addFeedModal').classList.add('hidden')" class="text-stone-400 hover:text-stone-700 text-xl font-bold">&times;</button>
            </div>
            <form action="${pageContext.request.contextPath}/feed" method="POST" class="space-y-3">
                <div>
                    <label class="font-bold text-stone-700 block mb-1">Ingredient Name *</label>
                    <input type="text" name="name" placeholder="e.g. Mustard Oil Cake" required class="w-full px-3 py-2 border rounded-xl">
                </div>

                <div>
                    <label class="font-bold text-stone-700 block mb-1">Category *</label>
                    <select name="category" class="w-full px-3 py-2 border rounded-xl">
                        <option value="Roughage">Roughage</option>
                        <option value="Silage">Silage</option>
                        <option value="Concentrate">Concentrate</option>
                        <option value="Supplement">Supplement</option>
                    </select>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Stock (kg) *</label>
                        <input type="number" step="0.5" name="currentStockKg" required class="w-full px-3 py-2 border rounded-xl">
                    </div>
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Min Buffer (kg) *</label>
                        <input type="number" step="0.5" name="minThresholdKg" required class="w-full px-3 py-2 border rounded-xl">
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Cost per kg (৳) *</label>
                        <input type="number" step="0.5" name="costPerKg" required class="w-full px-3 py-2 border rounded-xl">
                    </div>
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Daily Intake (kg) *</label>
                        <input type="number" step="0.1" name="dailyConsumptionKg" required class="w-full px-3 py-2 border rounded-xl">
                    </div>
                </div>

                <div>
                    <label class="font-bold text-stone-700 block mb-1">Supplier</label>
                    <input type="text" name="supplier" placeholder="e.g. Local Agro Market" class="w-full px-3 py-2 border rounded-xl">
                </div>

                <div class="pt-3 flex justify-end gap-2">
                    <button type="button" onclick="document.getElementById('addFeedModal').classList.add('hidden')" class="px-4 py-2 border rounded-xl font-bold">Cancel</button>
                    <button type="submit" class="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-xs">Save to MySQL</button>
                </div>
            </form>
        </div>
    </div>

    <jsp:include page="includes/footer.jsp" />

</body>
</html>
