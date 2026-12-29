<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>

<!-- Top Header Navigation -->
<nav class="bg-white border-b border-stone-200 sticky top-0 z-50 shadow-xs">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16">
            <!-- Brand -->
            <a href="${pageContext.request.contextPath}/dashboard" class="flex items-center gap-3 group">
                <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center text-white text-xl shadow-md group-hover:scale-105 transition-transform">
                    🐄
                </div>
                <div>
                    <div class="flex items-center gap-1.5">
                        <span class="font-extrabold text-stone-900 tracking-tight text-base sm:text-lg">SMART LIVESTOCK FARM</span>
                        <span class="px-1.5 py-0.5 text-[9px] font-bold bg-amber-100 text-amber-800 rounded">JSP &amp; Servlet MVC</span>
                    </div>
                    <p class="text-[11px] text-stone-600 font-medium hidden sm:block">Precision Herd, Feed, Production &amp; Biogas System (MySQL)</p>
                </div>
            </a>

            <!-- User Session / Quick Actions -->
            <div class="flex items-center gap-3">
                <c:choose>
                    <c:when test="${not empty sessionScope.userName}">
                        <div class="hidden md:flex items-center gap-2 bg-stone-50 border border-stone-200 px-3 py-1.5 rounded-lg text-xs">
                            <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                            <span class="font-bold text-stone-800"><c:out value="${sessionScope.userName}"/></span>
                            <span class="text-stone-400">|</span>
                            <span class="text-emerald-700 font-semibold"><c:out value="${sessionScope.userRole}"/></span>
                        </div>
                        <a href="${pageContext.request.contextPath}/login?action=logout" class="px-2.5 py-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold transition-all">
                            Logout
                        </a>
                    </c:when>
                    <c:otherwise>
                        <a href="${pageContext.request.contextPath}/login" class="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all shadow-xs">
                            Sign In / Demo
                        </a>
                    </c:otherwise>
                </c:choose>
            </div>
        </div>
    </div>
</nav>

<!-- Sub-Navigation Tabs Bar -->
<div class="bg-stone-900 border-b border-stone-800 text-stone-300">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center space-x-1 sm:space-x-2 overflow-x-auto py-2.5 scrollbar-none text-xs font-semibold">
            <a href="${pageContext.request.contextPath}/dashboard" class="flex items-center gap-1.5 px-3 py-2 rounded-lg whitespace-nowrap transition-all ${param.activeTab == 'dashboard' ? 'bg-emerald-600 text-white font-bold' : 'hover:bg-stone-800 text-stone-300 hover:text-white'}">
                📊 <span>Dashboard</span>
            </a>
            <a href="${pageContext.request.contextPath}/animals" class="flex items-center gap-1.5 px-3 py-2 rounded-lg whitespace-nowrap transition-all ${param.activeTab == 'animals' ? 'bg-emerald-600 text-white font-bold' : 'hover:bg-stone-800 text-stone-300 hover:text-white'}">
                🐄 <span>Animal Management</span>
            </a>
            <a href="${pageContext.request.contextPath}/health" class="flex items-center gap-1.5 px-3 py-2 rounded-lg whitespace-nowrap transition-all ${param.activeTab == 'health' ? 'bg-emerald-600 text-white font-bold' : 'hover:bg-stone-800 text-stone-300 hover:text-white'}">
                ❤️ <span>Health &amp; Vaccines</span>
            </a>
            <a href="${pageContext.request.contextPath}/feed" class="flex items-center gap-1.5 px-3 py-2 rounded-lg whitespace-nowrap transition-all ${param.activeTab == 'feed' ? 'bg-emerald-600 text-white font-bold' : 'hover:bg-stone-800 text-stone-300 hover:text-white'}">
                🌾 <span>Feed Management</span>
            </a>
            <a href="${pageContext.request.contextPath}/production" class="flex items-center gap-1.5 px-3 py-2 rounded-lg whitespace-nowrap transition-all ${param.activeTab == 'production' ? 'bg-emerald-600 text-white font-bold' : 'hover:bg-stone-800 text-stone-300 hover:text-white'}">
                🥛 <span>Production Logs</span>
            </a>
            <a href="${pageContext.request.contextPath}/biogas" class="flex items-center gap-1.5 px-3 py-2 rounded-lg whitespace-nowrap transition-all ${param.activeTab == 'biogas' ? 'bg-emerald-600 text-white font-bold' : 'hover:bg-stone-800 text-stone-300 hover:text-white'}">
                ♻️ <span>Waste &amp; Biogas</span>
                <span class="text-[9px] bg-teal-950 text-teal-300 border border-teal-700/50 px-1 py-0.2 rounded font-bold">CH₄</span>
            </a>
            <a href="${pageContext.request.contextPath}/sensors" class="flex items-center gap-1.5 px-3 py-2 rounded-lg whitespace-nowrap transition-all ${param.activeTab == 'sensors' ? 'bg-emerald-600 text-white font-bold' : 'hover:bg-stone-800 text-stone-300 hover:text-white'}">
                🌡️ <span>IoT Barn Sensors</span>
            </a>
            <a href="${pageContext.request.contextPath}/estimator" class="flex items-center gap-1.5 px-3 py-2 rounded-lg whitespace-nowrap transition-all ${param.activeTab == 'estimator' ? 'bg-emerald-600 text-white font-bold' : 'hover:bg-stone-800 text-stone-300 hover:text-white'}">
                ⚖️ <span>Weight Estimator</span>
            </a>
            <a href="${pageContext.request.contextPath}/alerts" class="flex items-center gap-1.5 px-3 py-2 rounded-lg whitespace-nowrap transition-all ${param.activeTab == 'alerts' ? 'bg-emerald-600 text-white font-bold' : 'hover:bg-stone-800 text-stone-300 hover:text-white'}">
                🚨 <span>Alerts</span>
            </a>
            <a href="${pageContext.request.contextPath}/analytics" class="flex items-center gap-1.5 px-3 py-2 rounded-lg whitespace-nowrap transition-all ${param.activeTab == 'analytics' ? 'bg-emerald-600 text-white font-bold' : 'hover:bg-stone-800 text-stone-300 hover:text-white'}">
                📈 <span>Analytics &amp; ROI</span>
            </a>
        </div>
    </div>
</div>
