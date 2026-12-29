<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${animal.name} (${animal.tagId}) - Animal Profile</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-stone-100 text-stone-900 font-sans min-h-screen flex flex-col justify-between">

    <jsp:include page="includes/navbar.jsp">
        <jsp:param name="activeTab" value="animals" />
    </jsp:include>

    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        <!-- Back Button -->
        <div>
            <a href="${pageContext.request.contextPath}/animals" class="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1">
                &larr; Back to Herd Management
            </a>
        </div>

        <c:if test="${param.updated == 'true'}">
            <div class="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold">
                ✅ Live weight and body condition score updated successfully!
            </div>
        </c:if>

        <c:if test="${param.profileEdited == 'true'}">
            <div class="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold">
                ✅ Animal profile details and historical remarks updated in MySQL database successfully!
            </div>
        </c:if>

        <!-- Profile Top Banner -->
        <div class="bg-white rounded-2xl border border-stone-200 shadow-xs p-6 flex flex-col md:flex-row gap-6 items-start">
            <div class="w-full md:w-56 h-48 rounded-xl bg-stone-100 overflow-hidden flex-shrink-0">
                <img src="${animal.imageUrl}" alt="${animal.name}" class="w-full h-full object-cover">
            </div>

            <div class="flex-1 space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <div class="flex items-center gap-2">
                            <h1 class="text-2xl font-black text-stone-900"><c:out value="${animal.name}"/></h1>
                            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                                <c:out value="${animal.status}"/>
                            </span>
                        </div>
                        <p class="text-xs text-stone-500 font-mono mt-0.5">
                            Tag: <strong><c:out value="${animal.tagId}"/></strong> | RFID: <c:out value="${animal.rfidCode}"/>
                        </p>
                    </div>

                    <div class="flex items-center gap-3">
                        <div class="text-right">
                            <span class="text-stone-400 text-xs block">Breed</span>
                            <span class="text-sm font-bold text-stone-800"><c:out value="${animal.species}"/> • <c:out value="${animal.breed}"/></span>
                        </div>
                        <button onclick="document.getElementById('editProfileModal').classList.remove('hidden')" 
                                class="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors">
                            <span>✏️</span> Edit Profile &amp; History
                        </button>
                    </div>
                </div>

                <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-3 border-t border-stone-100">
                    <div class="bg-stone-50 p-2.5 rounded-xl">
                        <span class="text-stone-400 block text-[10px]">Gender</span>
                        <strong class="text-stone-800"><c:out value="${animal.gender}"/></strong>
                    </div>
                    <div class="bg-stone-50 p-2.5 rounded-xl">
                        <span class="text-stone-400 block text-[10px]">Weight &amp; BCS</span>
                        <strong class="text-stone-800"><c:out value="${animal.weightKg}"/> kg</strong> (BCS: <c:out value="${animal.bodyConditionScore}"/>)
                    </div>
                    <div class="bg-stone-50 p-2.5 rounded-xl">
                        <span class="text-stone-400 block text-[10px]">Daily Milk Yield</span>
                        <strong class="text-emerald-700"><c:out value="${animal.dailyMilkYieldLiters}"/> L/day</strong>
                    </div>
                    <div class="bg-stone-50 p-2.5 rounded-xl">
                        <span class="text-stone-400 block text-[10px]">Location</span>
                        <strong class="text-stone-800"><c:out value="${animal.shedLocation}"/></strong>
                    </div>
                </div>

                <div class="text-xs text-stone-600 bg-emerald-50/50 p-3 rounded-xl border border-emerald-100">
                    <strong>Pedigree &amp; Notes:</strong> <c:out value="${animal.notes}"/>
                </div>
            </div>
        </div>

        <!-- 2 Column Section: Update Weight Form + Health History -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">

            <!-- Left: Update Weight / BCS Quick Form -->
            <div class="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 space-y-4">
                <h2 class="text-sm font-black text-stone-900 border-b border-stone-100 pb-2">
                    ⚖️ Update Weight &amp; Score
                </h2>
                <form action="${pageContext.request.contextPath}/animals" method="POST" class="space-y-3 text-xs">
                    <input type="hidden" name="action" value="updateWeight">
                    <input type="hidden" name="tagId" value="${animal.tagId}">

                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Live Weight (kg)</label>
                        <input type="number" step="0.5" name="weightKg" value="${animal.weightKg}" required 
                               class="w-full px-3 py-2 border rounded-xl text-stone-800 font-semibold">
                    </div>

                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Body Condition Score (1.0 - 5.0)</label>
                        <input type="number" step="0.25" min="1.0" max="5.0" name="bcs" value="${animal.bodyConditionScore}" required 
                               class="w-full px-3 py-2 border rounded-xl text-stone-800 font-semibold">
                    </div>

                    <button type="submit" class="w-full py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-xs transition-colors">
                        Save to MySQL
                    </button>
                </form>
            </div>

            <!-- Right: Health Records & Lactation Logs -->
            <div class="md:col-span-2 space-y-6">
                <!-- Health Records -->
                <div class="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 space-y-4">
                    <h2 class="text-sm font-black text-stone-900 flex items-center justify-between border-b border-stone-100 pb-2">
                        <span>❤️ Clinical Health History</span>
                        <a href="${pageContext.request.contextPath}/health" class="text-xs text-emerald-700 font-bold hover:underline">
                            + Add Record
                        </a>
                    </h2>

                    <c:choose>
                        <c:when test="${not empty healthRecords}">
                            <div class="space-y-3">
                                <c:forEach var="hr" items="${healthRecords}">
                                    <div class="p-3.5 rounded-xl border border-stone-200 bg-stone-50 text-xs space-y-1">
                                        <div class="flex justify-between items-baseline font-bold text-stone-900">
                                            <span><c:out value="${hr.diagnosis}"/></span>
                                            <span class="text-stone-500 font-normal"><c:out value="${hr.recordDate}"/></span>
                                        </div>
                                        <p class="text-stone-600"><strong>Symptoms:</strong> <c:out value="${hr.symptoms}"/></p>
                                        <p class="text-stone-600"><strong>Treatment:</strong> <c:out value="${hr.treatment}"/> (<c:out value="${hr.medication}"/>)</p>
                                        <div class="flex justify-between text-[11px] text-stone-500 pt-1">
                                            <span>Vet: <strong><c:out value="${hr.veterinarian}"/></strong></span>
                                            <span>Cost: <strong class="tabular-nums">৳<c:out value="${hr.treatmentCost}"/></strong></span>
                                        </div>
                                    </div>
                                </c:forEach>
                            </div>
                        </c:when>
                        <c:otherwise>
                            <p class="text-xs text-stone-400 py-4 text-center">No disease or treatment incidents logged for this animal.</p>
                        </c:otherwise>
                    </c:choose>
                </div>

                <!-- Production Logs -->
                <div class="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 space-y-4">
                    <h2 class="text-sm font-black text-stone-900 flex items-center justify-between border-b border-stone-100 pb-2">
                        <span>🥛 Recent Lactation Logs</span>
                        <a href="${pageContext.request.contextPath}/production" class="text-xs text-emerald-700 font-bold hover:underline">
                            + Record Session
                        </a>
                    </h2>

                    <c:choose>
                        <c:when test="${not empty productionLogs}">
                            <div class="overflow-x-auto">
                                <table class="w-full text-left text-xs">
                                    <thead class="bg-stone-50 text-stone-500 font-bold">
                                        <tr>
                                            <th class="p-2">Date</th>
                                            <th class="p-2">Session</th>
                                            <th class="p-2">Yield</th>
                                            <th class="p-2">Fat / SNF</th>
                                            <th class="p-2">Milker</th>
                                        </tr>
                                    </thead>
                                    <tbody class="divide-y divide-stone-100">
                                        <c:forEach var="pl" items="${productionLogs}">
                                            <tr>
                                                <td class="p-2"><c:out value="${pl.logDate}"/></td>
                                                <td class="p-2 font-semibold"><c:out value="${pl.session}"/></td>
                                                <td class="p-2 font-bold text-emerald-700"><c:out value="${pl.yieldQuantity}"/> L</td>
                                                <td class="p-2"><c:out value="${pl.fatPercentage}"/>% / <c:out value="${pl.snfPercentage}"/>%</td>
                                                <td class="p-2 text-stone-500"><c:out value="${pl.milker}"/></td>
                                            </tr>
                                        </c:forEach>
                                    </tbody>
                                </table>
                            </div>
                        </c:when>
                        <c:otherwise>
                            <p class="text-xs text-stone-400 py-4 text-center">No lactation records logged yet.</p>
                        </c:otherwise>
                    </c:choose>
                </div>
            </div>

        </div>

        <!-- Modal: Edit Profile & History -->
        <div id="editProfileModal" class="hidden fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div class="bg-white rounded-2xl border border-stone-200 shadow-xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto text-xs">
                <div class="flex justify-between items-center pb-2 border-b border-stone-100">
                    <h3 class="text-base font-black text-stone-900 flex items-center gap-2">
                        <span>✏️</span> Edit Animal Profile &amp; History (${animal.tagId})
                    </h3>
                    <button onclick="document.getElementById('editProfileModal').classList.add('hidden')" class="text-stone-400 hover:text-stone-700 text-xl font-bold">&times;</button>
                </div>
                <form action="${pageContext.request.contextPath}/animals" method="POST" class="space-y-3">
                    <input type="hidden" name="action" value="editProfile">
                    <input type="hidden" name="tagId" value="${animal.tagId}">

                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="font-bold text-stone-700 block mb-1">Animal Name *</label>
                            <input type="text" name="name" value="${animal.name}" required class="w-full px-3 py-2 border rounded-xl font-semibold">
                        </div>
                        <div>
                            <label class="font-bold text-stone-700 block mb-1">Breed *</label>
                            <input type="text" name="breed" value="${animal.breed}" required class="w-full px-3 py-2 border rounded-xl font-semibold">
                        </div>
                    </div>

                    <div class="grid grid-cols-3 gap-3">
                        <div>
                            <label class="font-bold text-stone-700 block mb-1">Status</label>
                            <select name="status" class="w-full px-3 py-2 border rounded-xl font-semibold">
                                <option value="Healthy" ${animal.status == 'Healthy' ? 'selected' : ''}>Healthy</option>
                                <option value="Lactating" ${animal.status == 'Lactating' ? 'selected' : ''}>Lactating</option>
                                <option value="Pregnant" ${animal.status == 'Pregnant' ? 'selected' : ''}>Pregnant</option>
                                <option value="Under Treatment" ${animal.status == 'Under Treatment' ? 'selected' : ''}>Under Treatment</option>
                                <option value="Quarantined" ${animal.status == 'Quarantined' ? 'selected' : ''}>Quarantined</option>
                                <option value="Dry" ${animal.status == 'Dry' ? 'selected' : ''}>Dry</option>
                            </select>
                        </div>
                        <div>
                            <label class="font-bold text-stone-700 block mb-1">Gender</label>
                            <select name="gender" class="w-full px-3 py-2 border rounded-xl font-semibold">
                                <option value="Female" ${animal.gender == 'Female' ? 'selected' : ''}>Female</option>
                                <option value="Male" ${animal.gender == 'Male' ? 'selected' : ''}>Male</option>
                            </select>
                        </div>
                        <div>
                            <label class="font-bold text-stone-700 block mb-1">Date of Birth</label>
                            <input type="date" name="dob" value="${animal.dateOfBirth}" class="w-full px-3 py-2 border rounded-xl">
                        </div>
                    </div>

                    <div class="grid grid-cols-4 gap-3">
                        <div>
                            <label class="font-bold text-stone-700 block mb-1">Weight (kg)</label>
                            <input type="number" step="0.5" name="weightKg" value="${animal.weightKg}" required class="w-full px-3 py-2 border rounded-xl font-semibold">
                        </div>
                        <div>
                            <label class="font-bold text-stone-700 block mb-1">BCS (1-5)</label>
                            <input type="number" step="0.25" min="1" max="5" name="bcs" value="${animal.bodyConditionScore}" required class="w-full px-3 py-2 border rounded-xl font-semibold">
                        </div>
                        <div>
                            <label class="font-bold text-stone-700 block mb-1">Daily Milk (L)</label>
                            <input type="number" step="0.5" name="dailyMilkYield" value="${animal.dailyMilkYieldLiters}" class="w-full px-3 py-2 border rounded-xl font-semibold">
                        </div>
                        <div>
                            <label class="font-bold text-stone-700 block mb-1">Daily Feed (kg)</label>
                            <input type="number" step="0.5" name="dailyFeedIntake" value="${animal.dailyFeedIntakeKg}" class="w-full px-3 py-2 border rounded-xl font-semibold">
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="font-bold text-stone-700 block mb-1">Shed Location</label>
                            <input type="text" name="shedLocation" value="${animal.shedLocation}" class="w-full px-3 py-2 border rounded-xl font-semibold">
                        </div>
                        <div>
                            <label class="font-bold text-stone-700 block mb-1">Image URL</label>
                            <input type="url" name="imageUrl" value="${animal.imageUrl}" class="w-full px-3 py-2 border rounded-xl">
                        </div>
                    </div>

                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Pedigree History, Notes &amp; Clinical Remarks</label>
                        <textarea name="notes" rows="3" class="w-full px-3 py-2 border rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500">${animal.notes}</textarea>
                    </div>

                    <div class="pt-3 flex justify-end gap-2 border-t border-stone-100">
                        <button type="button" onclick="document.getElementById('editProfileModal').classList.add('hidden')" class="px-4 py-2 border rounded-xl font-bold">Cancel</button>
                        <button type="submit" class="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-xs">Save Changes to MySQL</button>
                    </div>
                </form>
            </div>
        </div>

    </main>

    <jsp:include page="includes/footer.jsp" />

</body>
</html>
