<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Health &amp; Vaccination - Smart Livestock Farm (JSP Servlet)</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-stone-100 text-stone-900 font-sans min-h-screen flex flex-col justify-between">

    <jsp:include page="includes/navbar.jsp">
        <jsp:param name="activeTab" value="health" />
    </jsp:include>

    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h1 data-i18n="healthTitle" class="text-2xl font-extrabold text-stone-900 tracking-tight">Herd Health &amp; Immunization Registry</h1>
                <p data-i18n="healthSubtitle" class="text-xs text-stone-500">Clinical health records, antibiotic milk withdrawal alerts, treatment costs in Taka (৳), and vaccination schedules</p>
            </div>
            <div class="flex gap-2">
                <button onclick="document.getElementById('healthModal').classList.remove('hidden')" 
                        class="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-xs transition-colors">
                    + Log Clinical Treatment
                </button>
                <button onclick="document.getElementById('vaccineModal').classList.remove('hidden')" 
                        class="px-4 py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs rounded-xl shadow-xs transition-colors">
                    + Record Vaccine Dose
                </button>
            </div>
        </div>

        <c:if test="${param.recordAdded == 'true'}">
            <div class="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold">
                ✅ Clinical treatment record saved to MySQL database successfully!
            </div>
        </c:if>

        <c:if test="${param.vaccineAdded == 'true'}">
            <div class="bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded-xl text-xs font-semibold">
                ✅ Immunization dose logged successfully!
            </div>
        </c:if>

        <!-- Mandatory Withdrawal Active Warning Banner -->
        <div class="bg-amber-50 border border-amber-300 rounded-2xl p-4 text-xs flex items-center justify-between">
            <div class="flex items-center gap-3">
                <span class="text-2xl">⚠️</span>
                <div>
                    <h3 class="font-extrabold text-amber-900">Food Safety &amp; Antibiotic Residue Policy</h3>
                    <p class="text-amber-800">Animals with active withholding dates MUST have their daily milk yield discarded to ensure zero antibiotic residue in the supply chain.</p>
                </div>
            </div>
            <a href="${pageContext.request.contextPath}/alerts" class="px-3 py-1.5 bg-amber-200 hover:bg-amber-300 text-amber-900 font-bold rounded-lg whitespace-nowrap">
                View Health Alerts &rarr;
            </a>
        </div>

        <!-- 2 Columns: Clinical Records & Vaccination Schedule -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">

            <!-- 1. Clinical Health Records -->
            <div class="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 space-y-4">
                <div class="flex justify-between items-center border-b border-stone-100 pb-3">
                    <h2 class="text-base font-black text-stone-900 flex items-center gap-2">
                        🩺 Clinical Treatment Logs
                    </h2>
                    <span class="text-xs text-stone-500 font-bold">${healthRecords.size()} records</span>
                </div>

                <div class="space-y-3">
                    <c:forEach var="hr" items="${healthRecords}">
                        <div class="p-4 rounded-xl border ${hr.severity == 'severe' ? 'border-rose-200 bg-rose-50/40' : 'border-stone-200 bg-stone-50/50'} text-xs space-y-2">
                            <div class="flex justify-between items-start">
                                <div>
                                    <span class="font-bold text-stone-900 text-sm"><c:out value="${hr.diagnosis}"/></span>
                                    <span class="ml-2 font-mono text-[10px] bg-stone-200 text-stone-800 px-1.5 py-0.5 rounded font-bold">
                                        <c:out value="${hr.animalTag}"/>
                                    </span>
                                </div>
                                <span class="text-stone-400 text-[11px]"><c:out value="${hr.recordDate}"/></span>
                            </div>

                            <p class="text-stone-600"><strong>Symptoms:</strong> <c:out value="${hr.symptoms}"/></p>
                            <p class="text-stone-600"><strong>Treatment:</strong> <c:out value="${hr.treatment}"/> (<c:out value="${hr.medication}"/>)</p>

                            <c:if test="${not empty hr.withdrawalEnds}">
                                <div class="p-2 bg-rose-100 text-rose-800 rounded-lg font-bold text-[11px] flex items-center gap-1.5">
                                    <span>🛑</span> Milk Withholding Active until: <c:out value="${hr.withdrawalEnds}"/>
                                </div>
                            </c:if>

                            <div class="flex justify-between text-[11px] text-stone-500 pt-1 border-t border-stone-100">
                                <span>Veterinarian: <strong><c:out value="${hr.veterinarian}"/></strong></span>
                                <span>Treatment Cost: <strong class="tabular-nums">৳<c:out value="${hr.treatmentCost}"/></strong></span>
                            </div>
                        </div>
                    </c:forEach>
                </div>
            </div>

            <!-- 2. Vaccination Schedule -->
            <div class="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 space-y-4">
                <div class="flex justify-between items-center border-b border-stone-100 pb-3">
                    <h2 class="text-base font-black text-stone-900 flex items-center gap-2">
                        💉 Vaccination &amp; Immunization Calendar
                    </h2>
                    <span class="text-xs text-stone-500 font-bold">${vaccinations.size()} scheduled</span>
                </div>

                <div class="space-y-3">
                    <c:forEach var="v" items="${vaccinations}">
                        <div class="p-4 rounded-xl border border-stone-200 bg-stone-50/50 text-xs space-y-2">
                            <div class="flex justify-between items-start">
                                <div>
                                    <span class="font-bold text-stone-900 text-sm"><c:out value="${v.vaccineName}"/></span>
                                    <span class="ml-2 font-mono text-[10px] bg-stone-200 text-stone-800 px-1.5 py-0.5 rounded font-bold">
                                        <c:out value="${v.animalTag}"/>
                                    </span>
                                </div>
                                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${v.status == 'Completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'}">
                                    <c:out value="${v.status}"/>
                                </span>
                            </div>

                            <p class="text-stone-600"><strong>Target Pathogen:</strong> <c:out value="${v.diseaseTarget}"/></p>

                            <div class="grid grid-cols-2 gap-2 text-[11px] pt-1">
                                <div class="bg-white p-2 rounded-lg border border-stone-100">
                                    <span class="text-stone-400 block text-[10px]">Administered Date</span>
                                    <strong class="text-stone-800"><c:out value="${v.administeredDate}"/></strong> (Dose #<c:out value="${v.doseNumber}"/>)
                                </div>
                                <div class="bg-white p-2 rounded-lg border border-stone-100">
                                    <span class="text-stone-400 block text-[10px]">Next Booster Due</span>
                                    <strong class="text-blue-700"><c:out value="${v.nextDueDate}"/></strong>
                                </div>
                            </div>

                            <div class="text-[11px] text-stone-500 pt-1 flex justify-between">
                                <span>Batch: <c:out value="${v.batchNumber}"/></span>
                                <span>By: <c:out value="${v.veterinarian}"/></span>
                            </div>
                        </div>
                    </c:forEach>
                </div>
            </div>

        </div>

    </main>

    <!-- Modal 1: Add Health Treatment -->
    <div id="healthModal" class="hidden fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl border border-stone-200 shadow-xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto text-xs">
            <div class="flex justify-between items-center pb-2 border-b border-stone-100">
                <h3 class="text-base font-black text-stone-900">Log Clinical Diagnosis &amp; Treatment</h3>
                <button onclick="document.getElementById('healthModal').classList.add('hidden')" class="text-stone-400 hover:text-stone-700 text-xl font-bold">&times;</button>
            </div>
            <form action="${pageContext.request.contextPath}/health" method="POST" class="space-y-3">
                <input type="hidden" name="formType" value="health">

                <div>
                    <label class="font-bold text-stone-700 block mb-1">Select Animal Tag *</label>
                    <select name="animalTag" required class="w-full px-3 py-2 border rounded-xl font-medium">
                        <c:forEach var="a" items="${animals}">
                            <option value="${a.tagId}">${a.tagId} - ${a.name} (${a.breed})</option>
                        </c:forEach>
                    </select>
                </div>

                <div>
                    <label class="font-bold text-stone-700 block mb-1">Clinical Diagnosis *</label>
                    <input type="text" name="diagnosis" placeholder="e.g. Subacute Ruminal Acidosis" required class="w-full px-3 py-2 border rounded-xl">
                </div>

                <div>
                    <label class="font-bold text-stone-700 block mb-1">Symptoms Observed</label>
                    <textarea name="symptoms" rows="2" placeholder="Describe symptoms..." class="w-full px-3 py-2 border rounded-xl"></textarea>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Treatment Protocol</label>
                        <input type="text" name="treatment" placeholder="e.g. Buffer drench" class="w-full px-3 py-2 border rounded-xl">
                    </div>
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Medication Used</label>
                        <input type="text" name="medication" placeholder="e.g. Oral Sodium Bicarb" class="w-full px-3 py-2 border rounded-xl">
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Milk Withholding Ends Date</label>
                        <input type="date" name="withdrawalEnds" class="w-full px-3 py-2 border rounded-xl">
                    </div>
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Severity</label>
                        <select name="severity" class="w-full px-3 py-2 border rounded-xl">
                            <option value="mild">Mild</option>
                            <option value="moderate" selected>Moderate</option>
                            <option value="severe">Severe</option>
                        </select>
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Veterinarian</label>
                        <input type="text" name="veterinarian" value="Dr. Nusrat Jahan" class="w-full px-3 py-2 border rounded-xl">
                    </div>
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Treatment Cost (৳)</label>
                        <input type="number" step="50" name="treatmentCost" value="3000.0" class="w-full px-3 py-2 border rounded-xl">
                    </div>
                </div>

                <div class="pt-3 flex justify-end gap-2">
                    <button type="button" onclick="document.getElementById('healthModal').classList.add('hidden')" class="px-4 py-2 border rounded-xl font-bold">Cancel</button>
                    <button type="submit" class="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-xs">Save to MySQL</button>
                </div>
            </form>
        </div>
    </div>

    <!-- Modal 2: Add Vaccination -->
    <div id="vaccineModal" class="hidden fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl border border-stone-200 shadow-xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto text-xs">
            <div class="flex justify-between items-center pb-2 border-b border-stone-100">
                <h3 class="text-base font-black text-stone-900">Record Vaccine Immunization Dose</h3>
                <button onclick="document.getElementById('vaccineModal').classList.add('hidden')" class="text-stone-400 hover:text-stone-700 text-xl font-bold">&times;</button>
            </div>
            <form action="${pageContext.request.contextPath}/health" method="POST" class="space-y-3">
                <input type="hidden" name="formType" value="vaccination">

                <div>
                    <label class="font-bold text-stone-700 block mb-1">Select Animal Tag *</label>
                    <select name="animalTag" required class="w-full px-3 py-2 border rounded-xl font-medium">
                        <c:forEach var="a" items="${animals}">
                            <option value="${a.tagId}">${a.tagId} - ${a.name} (${a.species})</option>
                        </c:forEach>
                    </select>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Vaccine Name *</label>
                        <input type="text" name="vaccineName" placeholder="e.g. Aftovaxpur FMD" required class="w-full px-3 py-2 border rounded-xl">
                    </div>
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Target Disease *</label>
                        <input type="text" name="diseaseTarget" placeholder="e.g. Foot and Mouth Disease" required class="w-full px-3 py-2 border rounded-xl">
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Administered Date *</label>
                        <input type="date" name="administeredDate" required class="w-full px-3 py-2 border rounded-xl">
                    </div>
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Next Due Booster Date *</label>
                        <input type="date" name="nextDueDate" required class="w-full px-3 py-2 border rounded-xl">
                    </div>
                </div>

                <div class="grid grid-cols-3 gap-3">
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Dose #</label>
                        <input type="number" name="doseNumber" value="1" min="1" class="w-full px-3 py-2 border rounded-xl">
                    </div>
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Batch Number</label>
                        <input type="text" name="batchNumber" placeholder="B-2026-09" class="w-full px-3 py-2 border rounded-xl">
                    </div>
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Status</label>
                        <select name="status" class="w-full px-3 py-2 border rounded-xl">
                            <option value="Completed" selected>Completed</option>
                            <option value="Upcoming">Upcoming</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label class="font-bold text-stone-700 block mb-1">Veterinarian</label>
                    <input type="text" name="veterinarian" value="Dr. Nusrat Jahan" class="w-full px-3 py-2 border rounded-xl">
                </div>

                <div class="pt-3 flex justify-end gap-2">
                    <button type="button" onclick="document.getElementById('vaccineModal').classList.add('hidden')" class="px-4 py-2 border rounded-xl font-bold">Cancel</button>
                    <button type="submit" class="px-5 py-2 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-xl shadow-xs">Record in MySQL</button>
                </div>
            </form>
        </div>
    </div>

    <jsp:include page="includes/footer.jsp" />

</body>
</html>
