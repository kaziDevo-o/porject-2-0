<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Animal Management - Smart Livestock Farm (JSP Servlet)</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-stone-100 text-stone-900 font-sans min-h-screen flex flex-col justify-between">

    <jsp:include page="includes/navbar.jsp">
        <jsp:param name="activeTab" value="animals" />
    </jsp:include>

    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        <!-- Top Header & Filter Controls -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h1 class="text-2xl font-black text-stone-900 tracking-tight">Livestock Animal Management</h1>
                <p class="text-xs text-stone-500">Digital RFID ear tagging, pedigree tracking, body condition scoring, and clinical statuses</p>
            </div>
            <button onclick="document.getElementById('addAnimalModal').classList.remove('hidden')" 
                    class="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-xs transition-colors self-start md:self-auto flex items-center gap-2">
                <span>➕</span> Register New Animal
            </button>
        </div>

        <c:if test="${param.added == 'true'}">
            <div class="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between">
                <span>✅ New livestock animal successfully registered and committed to MySQL database!</span>
            </div>
        </c:if>

        <!-- Search & Filter Bar -->
        <div class="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <form action="${pageContext.request.contextPath}/animals" method="GET" class="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                <input type="text" name="search" value="${searchKeyword}" placeholder="Search Tag ID, name, or breed..." 
                       class="px-3.5 py-2 rounded-xl border border-stone-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 w-64">
                
                <select name="species" onchange="this.form.submit()" class="px-3 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-700 focus:outline-none">
                    <option value="All" ${selectedSpecies == 'All' ? 'selected' : ''}>All Species</option>
                    <option value="Cattle" ${selectedSpecies == 'Cattle' ? 'selected' : ''}>Cattle</option>
                    <option value="Goat" ${selectedSpecies == 'Goat' ? 'selected' : ''}>Goat</option>
                    <option value="Sheep" ${selectedSpecies == 'Sheep' ? 'selected' : ''}>Sheep</option>
                </select>

                <select name="status" onchange="this.form.submit()" class="px-3 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-700 focus:outline-none">
                    <option value="All" ${selectedStatus == 'All' ? 'selected' : ''}>All Statuses</option>
                    <option value="Healthy" ${selectedStatus == 'Healthy' ? 'selected' : ''}>Healthy</option>
                    <option value="Lactating" ${selectedStatus == 'Lactating' ? 'selected' : ''}>Lactating</option>
                    <option value="Pregnant" ${selectedStatus == 'Pregnant' ? 'selected' : ''}>Pregnant</option>
                    <option value="Under Treatment" ${selectedStatus == 'Under Treatment' ? 'selected' : ''}>Under Treatment</option>
                </select>

                <button type="submit" class="px-3.5 py-2 bg-stone-800 text-white font-bold text-xs rounded-xl hover:bg-stone-700 transition-colors">
                    Filter
                </button>
            </form>
            <div class="text-xs text-stone-500 font-medium">
                Showing <strong class="text-stone-900">${animals.size()}</strong> animals
            </div>
        </div>

        <!-- Animal Cards Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <c:forEach var="animal" items="${animals}">
                <div class="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow">
                    <div>
                        <!-- Image & Badges -->
                        <div class="relative h-44 bg-stone-100 overflow-hidden">
                            <img src="${animal.imageUrl}" alt="${animal.name}" class="w-full h-full object-cover">
                            <div class="absolute top-3 left-3 flex gap-1.5">
                                <span class="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold bg-stone-900/80 text-white backdrop-blur-xs">
                                    <c:out value="${animal.tagId}"/>
                                </span>
                                <span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-600/90 text-white backdrop-blur-xs">
                                    <c:out value="${animal.species}"/>
                                </span>
                            </div>
                            <div class="absolute top-3 right-3">
                                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold shadow-xs ${animal.status == 'Lactating' ? 'bg-emerald-100 text-emerald-800' : (animal.status == 'Under Treatment' ? 'bg-rose-100 text-rose-800' : 'bg-stone-100 text-stone-800')}">
                                    <c:out value="${animal.status}"/>
                                </span>
                            </div>
                        </div>

                        <!-- Card Body -->
                        <div class="p-4 space-y-2.5">
                            <div class="flex justify-between items-baseline">
                                <h3 class="text-base font-extrabold text-stone-900"><c:out value="${animal.name}"/></h3>
                                <span class="text-xs text-stone-500 font-semibold"><c:out value="${animal.gender}"/></span>
                            </div>

                            <p class="text-xs text-stone-600 font-medium"><c:out value="${animal.breed}"/></p>

                            <div class="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-stone-100">
                                <div class="bg-stone-50 p-2 rounded-xl">
                                    <span class="text-stone-400 block text-[10px]">Weight &amp; BCS</span>
                                    <span class="font-bold text-stone-800"><c:out value="${animal.weightKg}"/> kg</span>
                                    <span class="text-[10px] text-stone-500">(BCS: <c:out value="${animal.bodyConditionScore}"/>)</span>
                                </div>
                                <div class="bg-stone-50 p-2 rounded-xl">
                                    <span class="text-stone-400 block text-[10px]">Daily Yield</span>
                                    <span class="font-bold text-emerald-700"><c:out value="${animal.dailyMilkYieldLiters}"/> L/day</span>
                                </div>
                            </div>

                            <div class="text-[11px] text-stone-500 truncate pt-1">
                                📍 <c:out value="${animal.shedLocation}"/>
                            </div>
                        </div>
                    </div>

                    <!-- Footer Action -->
                    <div class="p-4 bg-stone-50 border-t border-stone-100 flex items-center justify-between">
                        <span class="font-mono text-[10px] text-stone-400">RFID: <c:out value="${animal.rfidCode}"/></span>
                        <a href="${pageContext.request.contextPath}/animals?action=view&tag=${animal.tagId}" 
                           class="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors">
                            Full Profile &rarr;
                        </a>
                    </div>
                </div>
            </c:forEach>
        </div>

    </main>

    <!-- Modal: Register New Animal -->
    <div id="addAnimalModal" class="hidden fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl border border-stone-200 shadow-xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div class="flex justify-between items-center pb-3 border-b border-stone-100">
                <h2 class="text-lg font-black text-stone-900">Register New Animal (MySQL Form)</h2>
                <button onclick="document.getElementById('addAnimalModal').classList.add('hidden')" class="text-stone-400 hover:text-stone-700 text-xl font-bold">&times;</button>
            </div>

            <form action="${pageContext.request.contextPath}/animals" method="POST" class="space-y-3 text-xs">
                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Ear Tag ID *</label>
                        <input type="text" name="tagId" placeholder="e.g. BD-COW-120" required class="w-full px-3 py-2 border rounded-xl">
                    </div>
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">RFID Code</label>
                        <input type="text" name="rfidCode" placeholder="e.g. 982000418291020" class="w-full px-3 py-2 border rounded-xl">
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Animal Name *</label>
                        <input type="text" name="name" placeholder="e.g. Jamuna" required class="w-full px-3 py-2 border rounded-xl">
                    </div>
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Species *</label>
                        <select name="species" class="w-full px-3 py-2 border rounded-xl font-medium">
                            <option value="Cattle">Cattle</option>
                            <option value="Goat">Goat</option>
                            <option value="Sheep">Sheep</option>
                            <option value="Poultry">Poultry</option>
                        </select>
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Breed</label>
                        <input type="text" name="breed" placeholder="e.g. Sahiwal Dairy" class="w-full px-3 py-2 border rounded-xl">
                    </div>
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Gender</label>
                        <select name="gender" class="w-full px-3 py-2 border rounded-xl font-medium">
                            <option value="Female">Female</option>
                            <option value="Male">Male</option>
                        </select>
                    </div>
                </div>

                <div class="grid grid-cols-3 gap-3">
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Weight (kg)</label>
                        <input type="number" step="0.1" name="weightKg" placeholder="420.0" class="w-full px-3 py-2 border rounded-xl">
                    </div>
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">BCS (1.0-5.0)</label>
                        <input type="number" step="0.25" min="1" max="5" name="bcs" value="3.0" class="w-full px-3 py-2 border rounded-xl">
                    </div>
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Status</label>
                        <select name="status" class="w-full px-3 py-2 border rounded-xl font-medium">
                            <option value="Healthy">Healthy</option>
                            <option value="Lactating">Lactating</option>
                            <option value="Pregnant">Pregnant</option>
                            <option value="Under Treatment">Under Treatment</option>
                        </select>
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Shed Location</label>
                        <input type="text" name="shedLocation" placeholder="Dairy Barn A - Stall 09" class="w-full px-3 py-2 border rounded-xl">
                    </div>
                    <div>
                        <label class="font-bold text-stone-700 block mb-1">Daily Milk (L)</label>
                        <input type="number" step="0.1" name="dailyMilkYield" placeholder="18.0" class="w-full px-3 py-2 border rounded-xl">
                    </div>
                </div>

                <div>
                    <label class="font-bold text-stone-700 block mb-1">Image URL</label>
                    <input type="url" name="imageUrl" placeholder="https://images.unsplash.com/..." class="w-full px-3 py-2 border rounded-xl">
                </div>

                <div>
                    <label class="font-bold text-stone-700 block mb-1">Notes / Pedigree</label>
                    <textarea name="notes" rows="2" placeholder="Genetic line, sire information, health remarks..." class="w-full px-3 py-2 border rounded-xl"></textarea>
                </div>

                <div class="pt-3 flex justify-end gap-2">
                    <button type="button" onclick="document.getElementById('addAnimalModal').classList.add('hidden')" 
                            class="px-4 py-2 rounded-xl border border-stone-200 text-stone-700 font-bold hover:bg-stone-50">Cancel</button>
                    <button type="submit" 
                            class="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold shadow-xs">
                        Save to MySQL Database
                    </button>
                </div>
            </form>
        </div>
    </div>

    <jsp:include page="includes/footer.jsp" />

</body>
</html>
