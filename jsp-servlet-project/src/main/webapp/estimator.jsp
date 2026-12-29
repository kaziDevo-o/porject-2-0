<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Weight &amp; BCS Estimator - Smart Livestock Farm (JSP Servlet)</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-stone-100 text-stone-900 font-sans min-h-screen flex flex-col justify-between">

    <jsp:include page="includes/navbar.jsp">
        <jsp:param name="activeTab" value="estimator" />
    </jsp:include>

    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        <!-- Header -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h1 class="text-2xl font-black text-stone-900 tracking-tight">Biometric Live-Weight &amp; BCS Estimator</h1>
                <p class="text-xs text-stone-500">Agricultural morphometric Shaeffer calculation model, Body Condition Scoring (BCS 1-5), and nutritional intake estimation</p>
            </div>
            <span class="px-3 py-1.5 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200 self-start md:self-auto">
                ⚖️ Non-Invasive Herd Biometrics
            </span>
        </div>

        <!-- 2 Column Section: Input Measurement Sliders + Real-Time Calculation Output -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">

            <!-- Morphometric Input Form -->
            <div class="bg-white rounded-2xl border border-stone-200 shadow-xs p-6 space-y-5">
                <h2 class="text-base font-black text-stone-900 border-b border-stone-100 pb-3 flex items-center justify-between">
                    <span>📏 Morphometric Dimensions Input</span>
                    <span class="text-xs text-stone-400 font-medium">Standard Measurement Protocol</span>
                </h2>

                <form action="${pageContext.request.contextPath}/estimator" method="GET" class="space-y-4 text-xs">
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Target Species</label>
                        <select name="species" onchange="this.form.submit()" class="w-full px-3 py-2 border rounded-xl font-semibold text-stone-800">
                            <option value="Cattle" ${species == 'Cattle' ? 'selected' : ''}>Dairy / Beef Cattle (Bovine)</option>
                            <option value="Goat" ${species == 'Goat' ? 'selected' : ''}>Goat (Caprine)</option>
                            <option value="Sheep" ${species == 'Sheep' ? 'selected' : ''}>Sheep (Ovine)</option>
                        </select>
                    </div>

                    <div>
                        <div class="flex justify-between font-bold text-stone-700 mb-1">
                            <label>Heart Girth Circumference (cm)</label>
                            <span class="text-emerald-700 font-black">${girthCm} cm</span>
                        </div>
                        <input type="range" name="girthCm" min="50" max="260" step="0.5" value="${girthCm}" 
                               class="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                               oninput="document.getElementById('girthVal').innerText = this.value + ' cm'">
                        <span id="girthVal" class="text-[11px] text-stone-400">Circumference behind front shoulders: ${girthCm} cm</span>
                    </div>

                    <div>
                        <div class="flex justify-between font-bold text-stone-700 mb-1">
                            <label>Body Length (cm)</label>
                            <span class="text-blue-700 font-black">${lengthCm} cm</span>
                        </div>
                        <input type="range" name="lengthCm" min="40" max="220" step="0.5" value="${lengthCm}" 
                               class="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                               oninput="document.getElementById('lenVal').innerText = this.value + ' cm'">
                        <span id="lenVal" class="text-[11px] text-stone-400">Point of shoulder to pin bone: ${lengthCm} cm</span>
                    </div>

                    <div>
                        <div class="flex justify-between font-bold text-stone-700 mb-1">
                            <label>Visual Body Condition Score (BCS 1.0 - 5.0)</label>
                            <span class="text-amber-700 font-black">BCS ${bcs}</span>
                        </div>
                        <input type="range" name="bcs" min="1.0" max="5.0" step="0.25" value="${bcs}" 
                               class="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
                               oninput="document.getElementById('bcsVal').innerText = 'Score: ' + this.value">
                        <span id="bcsVal" class="text-[11px] text-stone-400">Score: ${bcs} (1 = Emaciated, 3 = Ideal, 5 = Obese)</span>
                    </div>

                    <button type="submit" 
                            class="w-full py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs shadow-xs transition-colors">
                        Calculate Biometric Weight &amp; Nutrition
                    </button>
                </form>
            </div>

            <!-- Calculation Output & Save to Livestock Record -->
            <div class="bg-white rounded-2xl border border-stone-200 shadow-xs p-6 space-y-5 flex flex-col justify-between">
                <div class="space-y-4">
                    <h2 class="text-base font-black text-stone-900 border-b border-stone-100 pb-3 flex items-center justify-between">
                        <span>📊 Biometric Weight Estimation Result</span>
                        <span class="text-xs text-emerald-700 font-bold">Shaeffer Agricultural Model</span>
                    </h2>

                    <!-- Big Result Display -->
                    <div class="p-6 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 text-center space-y-1">
                        <span class="text-xs uppercase font-extrabold tracking-wider text-emerald-800">Computed Live Animal Weight</span>
                        <div class="text-4xl sm:text-5xl font-black text-emerald-950">
                            <c:out value="${estimatedWeightKg}"/> <span class="text-xl font-normal text-emerald-700">kg</span>
                        </div>
                        <div class="text-xs text-emerald-800/80 font-medium">
                            Eq: <strong>${Math.round(estimatedWeightKg * 2.20462)}</strong> lbs (Accuracy ±3.5%)
                        </div>
                    </div>

                    <!-- BCS Condition Evaluation -->
                    <div class="p-4 rounded-xl border ${bcsColorClass} text-xs space-y-1">
                        <span class="font-extrabold block uppercase tracking-wider text-[10px]">Body Condition Assessment (BCS ${bcs})</span>
                        <p class="font-bold text-sm"><c:out value="${bcsEvaluation}"/></p>
                        <p class="text-[11px] text-stone-600">Recommended Dry Matter Intake (DMI): <strong><c:out value="${estimatedDailyDmiKg}"/> kg/day</strong></p>
                    </div>
                </div>

                <!-- Save Directly to Animal Database Record -->
                <div class="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
                    <h3 class="text-xs font-black text-stone-900 flex items-center gap-1.5">
                        <span>💾</span> Apply Weight to Animal Profile (MySQL)
                    </h3>
                    <form action="${pageContext.request.contextPath}/estimator" method="POST" class="space-y-3 text-xs">
                        <input type="hidden" name="action" value="saveToAnimal">
                        <input type="hidden" name="weightKg" value="${estimatedWeightKg}">
                        <input type="hidden" name="bcs" value="${bcs}">

                        <div>
                            <label class="font-bold text-stone-700 block mb-1">Select Animal Tag ID</label>
                            <select name="tagId" required class="w-full px-3 py-2 border rounded-xl font-semibold bg-white">
                                <c:forEach var="a" items="${animals}">
                                    <option value="${a.tagId}">
                                        ${a.tagId} - ${a.name} (Current: ${a.weightKg} kg, BCS ${a.bodyConditionScore})
                                    </option>
                                </c:forEach>
                            </select>
                        </div>

                        <button type="submit" 
                                class="w-full py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-xs transition-colors">
                            Update Selected Animal's Weight in Database
                        </button>
                    </form>
                </div>
            </div>

        </div>

    </main>

    <jsp:include page="includes/footer.jsp" />

</body>
</html>
