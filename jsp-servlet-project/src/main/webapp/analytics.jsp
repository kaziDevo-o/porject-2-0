<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>
<c:if test="${sessionScope.isOwner != true}">
    <c:redirect url="/dashboard?accessDenied=report" />
</c:if>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Analytics &amp; ROI - Smart Livestock Farm (JSP Servlet)</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
</head>
<body class="bg-stone-100 text-stone-900 font-sans min-h-screen flex flex-col justify-between">

    <jsp:include page="includes/navbar.jsp">
        <jsp:param name="activeTab" value="analytics" />
    </jsp:include>

    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h1 data-i18n="analyticsTitle" class="text-2xl font-extrabold text-stone-900 tracking-tight">Monthly Farm Report &amp; ROI (Owner Only)</h1>
                <p data-i18n="analyticsSubtitle" class="text-xs text-stone-500">Monthly milk revenue, feed bill, biogas savings, and net profit in Bangladeshi Taka (৳)</p>
            </div>
            <span class="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 self-start md:self-auto tabular-nums">
                <span data-i18n="analyticsBadge">Monthly Net Operating Income:</span> <strong>৳<c:out value="${monthlyNetIncome}"/></strong>
            </span>
        </div>

        <!-- 4 Financial High-Level Stat Cards -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div class="bg-white/95 p-5 rounded-2xl border border-stone-200 shadow-xs">
                <span data-i18n="analyticsMilkSales" class="text-stone-500 text-xs font-semibold">Monthly Milk Gross Sales</span>
                <div class="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-1 tabular-nums">
                    ৳<c:out value="${monthlyMilkRevenue}"/>
                </div>
                <div class="text-[11px] text-stone-500 mt-2 tabular-nums">
                    <c:out value="${dailyMilkVolume}"/> L/day @ ৳75.00/L
                </div>
            </div>

            <div class="bg-white/95 p-5 rounded-2xl border border-stone-200 shadow-xs">
                <span data-i18n="analyticsFeedBill" class="text-stone-500 text-xs font-semibold">Monthly Total Feed Bill</span>
                <div class="text-2xl sm:text-3xl font-extrabold text-amber-700 mt-1 tabular-nums">
                    ৳<c:out value="${monthlyFeedCost}"/>
                </div>
                <div class="text-[11px] text-stone-500 mt-2 tabular-nums">
                    ৳<c:out value="${dailyFeedCost}"/>/day daily intake
                </div>
            </div>

            <div class="bg-white/95 p-5 rounded-2xl border border-stone-200 shadow-xs">
                <span data-i18n="analyticsBiogasOffset" class="text-stone-500 text-xs font-semibold">Biogas &amp; Fertilizer Savings</span>
                <div class="text-2xl sm:text-3xl font-extrabold text-teal-700 mt-1 tabular-nums">
                    +৳<c:out value="${monthlyBiogasSavings}"/>
                </div>
                <div class="text-[11px] text-teal-800 mt-2">
                    LPG gas &amp; organic biofertilizer
                </div>
            </div>

            <div class="bg-white/95 p-5 rounded-2xl border border-stone-200 shadow-xs">
                <span data-i18n="analyticsNetProfit" class="text-stone-500 text-xs font-semibold">Net Operating Farm Profit</span>
                <div class="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1 tabular-nums">
                    ৳<c:out value="${monthlyNetIncome}"/>
                </div>
                <div class="text-[11px] text-emerald-700 mt-2 font-bold">
                    Profitable commercial margin
                </div>
            </div>
        </div>

        <!-- Charts Grid (Chart.js dynamically rendering data) -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">

            <!-- 1. 7-Day Production vs Feed Cost Trend Chart -->
            <div class="bg-white rounded-2xl border border-stone-200 shadow-xs p-6 space-y-4">
                <div class="flex justify-between items-center border-b border-stone-100 pb-3">
                    <h2 class="text-base font-black text-stone-900">
                        🥛 7-Day Milk Yield &amp; Revenue Trend
                    </h2>
                    <span class="text-xs text-stone-400 font-medium">Liters / Day</span>
                </div>
                <div class="h-64">
                    <canvas id="yieldChart"></canvas>
                </div>
            </div>

            <!-- 2. Herd Physiological Distribution Doughnut Chart -->
            <div class="bg-white rounded-2xl border border-stone-200 shadow-xs p-6 space-y-4">
                <div class="flex justify-between items-center border-b border-stone-100 pb-3">
                    <h2 class="text-base font-black text-stone-900">
                        🐄 Herd Health &amp; Lactation Breakdown
                    </h2>
                    <span class="text-xs text-stone-400 font-medium"><c:out value="${totalHerd}"/> Heads Total</span>
                </div>
                <div class="h-64 flex items-center justify-center">
                    <canvas id="healthPieChart"></canvas>
                </div>
            </div>

        </div>

        <!-- Comprehensive Commercial P&L Statement Table -->
        <div class="bg-white/95 rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
            <div class="p-5 border-b border-stone-100 flex justify-between items-center">
                <h2 data-i18n="analyticsPnlTitle" class="text-base font-extrabold text-stone-900">
                    Monthly Farm Profit &amp; Loss Statement
                </h2>
                <span data-i18n="analyticsCurrencyNote" class="text-xs text-stone-500 font-semibold">All values in Bangladeshi Taka (৳)</span>
            </div>
            <div class="p-5 overflow-x-auto">
                <table class="w-full text-xs text-left tabular-nums">
                    <thead class="bg-stone-50 uppercase text-stone-500 font-bold text-[10px] border-b">
                        <tr>
                            <th class="p-3">Financial Category</th>
                            <th class="p-3">Calculation Basis</th>
                            <th class="p-3 text-right">Monthly Amount (৳)</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-stone-100 text-stone-800">
                        <tr>
                            <td class="p-3 font-bold text-emerald-800">Gross Milk Sales Revenue</td>
                            <td class="p-3 text-stone-500"><c:out value="${dailyMilkVolume}"/> L/day x 30 days @ ৳75.00/L</td>
                            <td class="p-3 text-right font-bold text-emerald-700">+৳<c:out value="${monthlyMilkRevenue}"/></td>
                        </tr>
                        <tr>
                            <td class="p-3 font-bold text-teal-800">Biogas Renewable Energy Replacement</td>
                            <td class="p-3 text-stone-500">LPG gas cylinders (৳1,500/cyl) + bio-fertilizer (৳18/kg)</td>
                            <td class="p-3 text-right font-bold text-teal-700">+৳<c:out value="${monthlyBiogasSavings}"/></td>
                        </tr>
                        <tr class="bg-emerald-50/50 font-bold text-stone-900">
                            <td class="p-3" colspan="2">TOTAL GROSS ENTERPRISE REVENUE</td>
                            <td class="p-3 text-right text-emerald-900">+৳<c:out value="${monthlyGrossRevenue}"/></td>
                        </tr>
                        <tr>
                            <td class="p-3 font-semibold text-rose-800">Feed &amp; Nutrition Cost (FCR)</td>
                            <td class="p-3 text-stone-500">Silage, Napier, High-Lactation Compound Mash, Minerals</td>
                            <td class="p-3 text-right font-bold text-rose-700">-৳<c:out value="${monthlyFeedCost}"/></td>
                        </tr>
                        <tr>
                            <td class="p-3 font-semibold text-stone-700">Veterinary &amp; Preventive Vaccinations</td>
                            <td class="p-3 text-stone-500">Routine immunizations, mastitis medicine, deworming</td>
                            <td class="p-3 text-right text-stone-700">-৳<c:out value="${monthlyVetCost}"/></td>
                        </tr>
                        <tr>
                            <td class="p-3 font-semibold text-stone-700">Milking &amp; Barn Labor Wages</td>
                            <td class="p-3 text-stone-500">2 full-time farm workers</td>
                            <td class="p-3 text-right text-stone-700">-৳<c:out value="${monthlyLaborCost}"/></td>
                        </tr>
                        <tr class="bg-stone-900 text-white font-extrabold text-sm">
                            <td class="p-3.5" colspan="2">NET OPERATING FARM PROFIT (EBITDA)</td>
                            <td class="p-3.5 text-right text-emerald-400">৳<c:out value="${monthlyNetIncome}"/></td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>

    </main>

    <jsp:include page="includes/footer.jsp" />

    <!-- Chart.js initialization script -->
    <script>
        // 1. Yield Trend Line Chart
        const ctxYield = document.getElementById('yieldChart').getContext('2d');
        new Chart(ctxYield, {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Today'],
                datasets: [
                    {
                        label: 'Milk Yield (Liters)',
                        data: [42.0, 44.5, 45.0, 46.2, 47.0, 48.0, ${dailyMilkVolume}],
                        borderColor: '#059669',
                        backgroundColor: 'rgba(5, 150, 105, 0.1)',
                        fill: true,
                        tension: 0.35,
                        borderWidth: 2.5
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom' }
                },
                scales: {
                    y: { beginAtZero: false, min: 35 }
                }
            }
        });

        // 2. Health Distribution Doughnut Chart
        const ctxHealth = document.getElementById('healthPieChart').getContext('2d');
        new Chart(ctxHealth, {
            type: 'doughnut',
            data: {
                labels: ['Lactating', 'Healthy Dry', 'Pregnant', 'Treatment Pen'],
                datasets: [{
                    data: [${lactatingCount}, ${healthyCount}, ${pregnantCount}, ${treatmentCount}],
                    backgroundColor: ['#059669', '#10b981', '#f59e0b', '#ef4444']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom' }
                }
            }
        });
    </script>

</body>
</html>
