<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>

<!-- Google Font for crisp Bangla + English typography -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<script src="${pageContext.request.contextPath}/js/i18n.js"></script>
<style>
  body { font-family: 'Noto Sans Bengali', ui-sans-serif, system-ui, -apple-system, sans-serif; }
</style>

<!-- Subtle Blended Animal Farm Workspace Backdrop -->
<div class="fixed inset-0 -z-10 pointer-events-none overflow-hidden select-none" aria-hidden="true">
    <img src="${pageContext.request.contextPath}/images/farm_barn_panorama.jpg" alt=""
         onerror="this.style.display='none'"
         class="w-full h-full object-cover opacity-[0.08] scale-105" />
    <div class="absolute inset-0 bg-gradient-to-b from-stone-50/80 via-emerald-50/60 to-stone-100/90"></div>
</div>

<!-- Top Header Navigation -->
<nav class="bg-white/95 backdrop-blur-xs border-b border-stone-200 sticky top-0 z-50 shadow-xs">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16 gap-3">
            <!-- Brand -->
            <a href="${pageContext.request.contextPath}/dashboard" class="flex items-center gap-3 group min-w-0">
                <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center text-white text-xl shadow-md shrink-0 group-hover:scale-105 transition-transform">
                    🐄
                </div>
                <div class="min-w-0">
                    <div class="flex items-center gap-1.5">
                        <span data-i18n="brandName" class="font-extrabold text-stone-900 tracking-tight text-sm sm:text-lg truncate">SMART LIVESTOCK FARM</span>
                    </div>
                    <p data-i18n="brandSubtitle" class="text-[11px] text-stone-600 font-medium hidden sm:block truncate">Precision Herd, Feed, Production &amp; Biogas System (MySQL)</p>
                </div>
            </a>

            <!-- Right Controls: Language Switcher + User Session -->
            <div class="flex items-center gap-2 sm:gap-3 shrink-0">
                <!-- Bangla / English Language Toggle -->
                <div class="flex items-center bg-stone-100 border border-stone-200 rounded-lg p-0.5 text-[11px] font-bold" role="group" aria-label="Language Switcher">
                    <button type="button" data-lang-btn="en" onclick="setFarmLanguage('en')"
                            class="px-2 py-1 rounded-md transition-all text-stone-600 hover:text-stone-900">
                        English
                    </button>
                    <button type="button" data-lang-btn="bn" onclick="setFarmLanguage('bn')"
                            class="px-2 py-1 rounded-md transition-all text-stone-600 hover:text-stone-900">
                        বাংলা
                    </button>
                </div>

                <c:choose>
                    <c:when test="${not empty sessionScope.userName}">
                        <div class="hidden md:flex items-center gap-2 bg-stone-50 border border-stone-200 px-3 py-1.5 rounded-lg text-xs">
                            <span class="font-bold text-stone-800"><c:out value="${sessionScope.userName}"/></span>
                            <span class="text-stone-400">|</span>
                            <span class="text-emerald-700 font-semibold"><c:out value="${sessionScope.userRole}"/></span>
                        </div>
                        <a href="${pageContext.request.contextPath}/login?action=logout" data-i18n="logout"
                           class="px-2.5 py-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold transition-all">
                            Logout
                        </a>
                    </c:when>
                    <c:otherwise>
                        <a href="${pageContext.request.contextPath}/login" data-i18n="signInDemo"
                           class="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all shadow-xs">
                            Sign In / Demo
                        </a>
                    </c:otherwise>
                </c:choose>
            </div>
        </div>
    </div>
</nav>

<!-- Sub-Navigation Tabs Bar -->
<div class="bg-stone-900/95 border-b border-stone-800 text-stone-300 relative z-40">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center space-x-1 sm:space-x-2 overflow-x-auto py-2.5 text-xs font-semibold">
            <a href="${pageContext.request.contextPath}/dashboard" class="flex items-center gap-1.5 px-3 py-2 rounded-lg whitespace-nowrap transition-all ${param.activeTab == 'dashboard' ? 'bg-emerald-600 text-white font-bold' : 'hover:bg-stone-800 text-stone-300 hover:text-white'}">
                <span data-i18n="navDashboard">Dashboard</span>
            </a>
            <a href="${pageContext.request.contextPath}/animals" class="flex items-center gap-1.5 px-3 py-2 rounded-lg whitespace-nowrap transition-all ${param.activeTab == 'animals' ? 'bg-emerald-600 text-white font-bold' : 'hover:bg-stone-800 text-stone-300 hover:text-white'}">
                <span data-i18n="navAnimals">Animal Management</span>
            </a>
            <a href="${pageContext.request.contextPath}/health" class="flex items-center gap-1.5 px-3 py-2 rounded-lg whitespace-nowrap transition-all ${param.activeTab == 'health' ? 'bg-emerald-600 text-white font-bold' : 'hover:bg-stone-800 text-stone-300 hover:text-white'}">
                <span data-i18n="navHealth">Health &amp; Vaccines</span>
            </a>
            <a href="${pageContext.request.contextPath}/feed" class="flex items-center gap-1.5 px-3 py-2 rounded-lg whitespace-nowrap transition-all ${param.activeTab == 'feed' ? 'bg-emerald-600 text-white font-bold' : 'hover:bg-stone-800 text-stone-300 hover:text-white'}">
                <span data-i18n="navFeed">Feed Management</span>
            </a>
            <a href="${pageContext.request.contextPath}/production" class="flex items-center gap-1.5 px-3 py-2 rounded-lg whitespace-nowrap transition-all ${param.activeTab == 'production' ? 'bg-emerald-600 text-white font-bold' : 'hover:bg-stone-800 text-stone-300 hover:text-white'}">
                <span data-i18n="navProduction">Production Logs</span>
            </a>
            <a href="${pageContext.request.contextPath}/biogas" class="flex items-center gap-1.5 px-3 py-2 rounded-lg whitespace-nowrap transition-all ${param.activeTab == 'biogas' ? 'bg-emerald-600 text-white font-bold' : 'hover:bg-stone-800 text-stone-300 hover:text-white'}">
                <span data-i18n="navBiogas">Waste &amp; Biogas</span>
            </a>
            <a href="${pageContext.request.contextPath}/sensors" class="flex items-center gap-1.5 px-3 py-2 rounded-lg whitespace-nowrap transition-all ${param.activeTab == 'sensors' ? 'bg-emerald-600 text-white font-bold' : 'hover:bg-stone-800 text-stone-300 hover:text-white'}">
                <span data-i18n="navSensors">IoT Barn Sensors</span>
            </a>
            <a href="${pageContext.request.contextPath}/estimator" class="flex items-center gap-1.5 px-3 py-2 rounded-lg whitespace-nowrap transition-all ${param.activeTab == 'estimator' ? 'bg-emerald-600 text-white font-bold' : 'hover:bg-stone-800 text-stone-300 hover:text-white'}">
                <span data-i18n="navEstimator">Weight Estimator</span>
            </a>
            <a href="${pageContext.request.contextPath}/alerts" class="flex items-center gap-1.5 px-3 py-2 rounded-lg whitespace-nowrap transition-all ${param.activeTab == 'alerts' ? 'bg-emerald-600 text-white font-bold' : 'hover:bg-stone-800 text-stone-300 hover:text-white'}">
                <span data-i18n="navAlerts">Alerts</span>
            </a>
            <!-- Owner-only Monthly Report Navigation Link -->
            <c:if test="${sessionScope.isOwner == true}">
                <a href="${pageContext.request.contextPath}/analytics" class="flex items-center gap-1.5 px-3 py-2 rounded-lg whitespace-nowrap transition-all ${param.activeTab == 'analytics' ? 'bg-amber-500 text-stone-950 font-bold' : 'hover:bg-stone-800 text-amber-300 hover:text-amber-200'}">
                    <span data-i18n="navAnalytics">Monthly Report (Owner)</span>
                </a>
            </c:if>
        </div>
    </div>
</div>
