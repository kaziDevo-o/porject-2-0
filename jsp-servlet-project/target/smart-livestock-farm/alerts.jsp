<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Alerts Center - Smart Livestock Farm (JSP Servlet)</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-stone-100 text-stone-900 font-sans min-h-screen flex flex-col justify-between">

    <jsp:include page="includes/navbar.jsp">
        <jsp:param name="activeTab" value="alerts" />
    </jsp:include>

    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h1 class="text-2xl font-black text-stone-900 tracking-tight">Farm Alerts &amp; Notification Center</h1>
                <p class="text-xs text-stone-500">Automated milk withholding violations, feed warehouse safety thresholds, and heat stress alerts</p>
            </div>
            <div class="flex items-center gap-2">
                <span class="px-3 py-1.5 rounded-full text-xs font-bold ${unreadCount > 0 ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'}">
                    <c:out value="${unreadCount}"/> Active Issues
                </span>
            </div>
        </div>

        <c:if test="${param.resolved == 'true'}">
            <div class="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold">
                ✅ Alert marked as resolved and updated in MySQL database!
            </div>
        </c:if>

        <!-- Filters Bar -->
        <div class="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
            <form action="${pageContext.request.contextPath}/alerts" method="GET" class="flex flex-wrap items-center gap-3">
                <span class="font-bold text-stone-700">Filter By:</span>
                <select name="category" onchange="this.form.submit()" class="px-3 py-1.5 rounded-xl border border-stone-200 font-semibold focus:outline-none">
                    <option value="All" ${selectedCategory == 'All' ? 'selected' : ''}>All Categories</option>
                    <option value="Health" ${selectedCategory == 'Health' ? 'selected' : ''}>Health</option>
                    <option value="Feed" ${selectedCategory == 'Feed' ? 'selected' : ''}>Feed</option>
                    <option value="Vaccination" ${selectedCategory == 'Vaccination' ? 'selected' : ''}>Vaccination</option>
                    <option value="Environment" ${selectedCategory == 'Environment' ? 'selected' : ''}>Environment</option>
                </select>

                <select name="severity" onchange="this.form.submit()" class="px-3 py-1.5 rounded-xl border border-stone-200 font-semibold focus:outline-none">
                    <option value="All" ${selectedSeverity == 'All' ? 'selected' : ''}>All Severities</option>
                    <option value="critical" ${selectedSeverity == 'critical' ? 'selected' : ''}>Critical</option>
                    <option value="warning" ${selectedSeverity == 'warning' ? 'selected' : ''}>Warning</option>
                    <option value="info" ${selectedSeverity == 'info' ? 'selected' : ''}>Info</option>
                </select>
            </form>
            <div class="text-stone-500 font-medium">
                Total ${alerts.size()} notifications recorded
            </div>
        </div>

        <!-- Alerts List -->
        <div class="space-y-3">
            <c:forEach var="alt" items="${alerts}">
                <div class="bg-white rounded-2xl border ${alt.resolved ? 'border-stone-200 opacity-60' : (alt.severity == 'critical' ? 'border-rose-300 ring-1 ring-rose-200' : (alt.severity == 'warning' ? 'border-amber-300' : 'border-blue-200'))} p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div class="flex items-start gap-4">
                        <div class="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 ${alt.severity == 'critical' ? 'bg-rose-100 text-rose-700' : (alt.severity == 'warning' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700')}">
                            <c:choose>
                                <c:when test="${alt.severity == 'critical'}">🛑</c:when>
                                <c:when test="${alt.severity == 'warning'}">⚠️</c:when>
                                <c:otherwise>ℹ️</c:otherwise>
                            </c:choose>
                        </div>
                        <div class="space-y-1">
                            <div class="flex flex-wrap items-center gap-2">
                                <h3 class="text-sm font-extrabold text-stone-900"><c:out value="${alt.title}"/></h3>
                                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${alt.severity == 'critical' ? 'bg-rose-100 text-rose-800' : (alt.severity == 'warning' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800')}">
                                    <c:out value="${alt.severity}"/>
                                </span>
                                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-stone-100 text-stone-700">
                                    <c:out value="${alt.category}"/>
                                </span>
                                <c:if test="${not empty alt.relatedTag}">
                                    <span class="font-mono text-[10px] font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded">
                                        <c:out value="${alt.relatedTag}"/>
                                    </span>
                                </c:if>
                            </div>
                            <p class="text-xs text-stone-600"><c:out value="${alt.message}"/></p>
                            <span class="text-[10px] text-stone-400 block"><c:out value="${alt.createdAt}"/></span>
                        </div>
                    </div>

                    <div class="self-end sm:self-center flex-shrink-0">
                        <c:choose>
                            <c:when test="${alt.resolved}">
                                <span class="px-3 py-1.5 rounded-xl bg-stone-100 text-stone-500 font-bold text-xs">
                                    ✓ Resolved
                                </span>
                            </c:when>
                            <c:otherwise>
                                <form action="${pageContext.request.contextPath}/alerts" method="POST">
                                    <input type="hidden" name="alertId" value="${alt.id}">
                                    <button type="submit" class="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-xs transition-colors">
                                        Mark as Resolved
                                    </button>
                                </form>
                            </c:otherwise>
                        </c:choose>
                    </div>
                </div>
            </c:forEach>
        </div>

    </main>

    <jsp:include page="includes/footer.jsp" />

</body>
</html>
