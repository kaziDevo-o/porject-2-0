<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Waste &amp; Biogas Calculator - Smart Livestock Farm (JSP Servlet)</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-stone-100 text-stone-900 font-sans min-h-screen flex flex-col justify-between">

    <jsp:include page="includes/navbar.jsp">
        <jsp:param name="activeTab" value="biogas" />
    </jsp:include>

    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        <!-- Header -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h1 data-i18n="biogasTitle" class="text-2xl font-extrabold text-stone-900 tracking-tight">Waste Management &amp; Biogas Circular Economy (৳)</h1>
                <p data-i18n="biogasSubtitle" class="text-xs text-stone-500">Manure production models, biogas yields, LPG replacement, and bio-slurry fertilizer valuation in Taka (৳)</p>
            </div>
            <span class="px-3 py-1.5 rounded-full text-xs font-extrabold bg-teal-100 text-teal-800 border border-teal-200 self-start md:self-auto">
                🌱 Net-Zero Farm Sustainability Engine
            </span>
        </div>

        <!-- Calculator Form & Herd Inputs -->
        <div class="bg-white rounded-2xl border border-stone-200 shadow-xs p-6 space-y-4">
            <h2 class="text-sm font-black text-stone-900 flex items-center gap-2">
                🧮 Interactive Digester Simulator Inputs
            </h2>
            <form action="${pageContext.request.contextPath}/biogas" method="GET" class="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end text-xs">
                <div>
                    <label class="font-bold text-stone-700 block mb-1">Cattle Heads (28 kg dung/day)</label>
                    <input type="number" name="cattleCount" value="${cattleCount}" min="0" class="w-full px-3 py-2 border rounded-xl font-bold">
                </div>
                <div>
                    <label class="font-bold text-stone-700 block mb-1">Goats &amp; Sheep (1.5 kg dung/day)</label>
                    <input type="number" name="goatCount" value="${goatCount}" min="0" class="w-full px-3 py-2 border rounded-xl font-bold">
                </div>
                <div>
                    <label class="font-bold text-stone-700 block mb-1">Poultry Birds (0.15 kg dung/day)</label>
                    <input type="number" name="poultryCount" value="${poultryCount}" min="0" class="w-full px-3 py-2 border rounded-xl font-bold">
                </div>
                <div>
                    <button type="submit" class="w-full py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-xs transition-colors">
                        Recalculate Energy &amp; ROI
                    </button>
                </div>
            </form>
        </div>

        <!-- Calculated Metrics Outputs -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div class="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
                <span class="text-stone-500 text-xs font-semibold">Daily Raw Manure</span>
                <div class="text-2xl sm:text-3xl font-black text-stone-900 mt-1">
                    <c:out value="${dailyManureKg}"/> <span class="text-xs font-normal text-stone-500">kg/day</span>
                </div>
                <div class="text-[11px] text-stone-500 mt-2 font-medium">
                    1:1 water slurry ratio for digester
                </div>
            </div>

            <div class="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
                <span class="text-stone-500 text-xs font-semibold">Biogas Generation</span>
                <div class="text-2xl sm:text-3xl font-black text-teal-700 mt-1">
                    <c:out value="${dailyBiogasM3}"/> <span class="text-xs font-normal text-stone-500">m³/day</span>
                </div>
                <div class="text-[11px] text-teal-800 mt-2 font-medium">
                    CH₄ content: <strong><c:out value="${dailyMethaneM3}"/> m³</strong> pure methane
                </div>
            </div>

            <div class="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
                <span class="text-stone-500 text-xs font-semibold">Monthly LPG Equivalent</span>
                <div class="text-2xl sm:text-3xl font-black text-amber-700 mt-1">
                    <c:out value="${monthlyLpgKg}"/> <span class="text-xs font-normal text-stone-500">kg/mo</span>
                </div>
                <div class="text-[11px] text-stone-500 mt-2 font-medium">
                    Replaces approx. <strong><c:out value="${monthlyLpgCylinders}"/></strong> cylinders (12kg)
                </div>
            </div>

            <div class="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
                <span class="text-stone-500 text-xs font-semibold">Monthly Bio-Fertilizer</span>
                <div class="text-2xl sm:text-3xl font-black text-emerald-800 mt-1">
                    <c:out value="${monthlyBioFertilizerKg}"/> <span class="text-xs font-normal text-stone-500">kg/mo</span>
                </div>
                <div class="text-[11px] text-emerald-700 mt-2 font-medium">
                    Enriched organic nitrogen &amp; phosphorus
                </div>
            </div>
        </div>

        <!-- Financial Value & Carbon Offset Detail Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">

            <!-- Financial Returns -->
            <div class="bg-white rounded-2xl border border-stone-200 shadow-xs p-6 space-y-4">
                <h3 class="text-base font-black text-stone-900 border-b border-stone-100 pb-2 flex items-center gap-2">
                    💰 Monthly Financial Savings Breakdown
                </h3>
                <div class="space-y-3 text-xs">
                    <div class="flex justify-between py-2 border-b border-stone-100 tabular-nums">
                        <span class="text-stone-600">LPG Bottled Gas Substitution (@ ৳1,500/cyl):</span>
                        <strong class="text-stone-900">৳<c:out value="${monthlyLpgSavingsBdt}"/> / month</strong>
                    </div>
                    <div class="flex justify-between py-2 border-b border-stone-100 tabular-nums">
                        <span class="text-stone-600">Organic Bio-slurry Fertilizer Value (@ ৳18/kg):</span>
                        <strong class="text-stone-900">৳<c:out value="${monthlyFertilizerSavingsBdt}"/> / month</strong>
                    </div>
                    <div class="flex justify-between py-2 border-b border-stone-100 tabular-nums">
                        <span class="text-stone-600">Electricity Generation Potential:</span>
                        <strong class="text-stone-900"><c:out value="${dailyElectricityKwh}"/> kWh / day</strong>
                    </div>
                    <div class="flex justify-between py-2 bg-emerald-50 px-3 rounded-xl text-emerald-900 font-extrabold text-sm tabular-nums">
                        <span>Total Economic Value:</span>
                        <span>৳<c:out value="${monthlySavingsBdt}"/> / month</span>
                    </div>
                </div>
            </div>

            <!-- Environmental Impact -->
            <div class="bg-white rounded-2xl border border-stone-200 shadow-xs p-6 space-y-4">
                <h3 class="text-base font-black text-stone-900 border-b border-stone-100 pb-2 flex items-center gap-2">
                    🌍 Environmental Carbon Offset
                </h3>
                <div class="space-y-3 text-xs">
                    <div class="p-3 bg-stone-50 rounded-xl space-y-1">
                        <span class="text-stone-400 block text-[10px]">Monthly GHG Reduction</span>
                        <span class="text-xl font-black text-teal-800"><c:out value="${co2OffsetKgMonthly}"/> kg CO₂e / month</span>
                        <p class="text-stone-500 text-[11px]">Direct mitigation of raw manure unvented fugitive methane gas emissions.</p>
                    </div>

                    <div class="space-y-2 text-stone-600">
                        <div class="flex items-center gap-2">
                            <span>✅</span> Eliminates chemical fertilizer synthetic urea runoff into local groundwater.
                        </div>
                        <div class="flex items-center gap-2">
                            <span>✅</span> Produces 100% smokeless clean cooking fuel for farm staff quarters.
                        </div>
                        <div class="flex items-center gap-2">
                            <span>✅</span> Complies with National Renewable Energy Biogas Development Framework.
                        </div>
                    </div>
                </div>
            </div>

        </div>

    </main>

    <jsp:include page="includes/footer.jsp" />

</body>
</html>
