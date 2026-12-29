<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sign In - Smart Livestock Farm (JSP Servlet)</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-stone-100 text-stone-900 min-h-screen flex flex-col justify-between relative">

    <jsp:include page="includes/navbar.jsp">
        <jsp:param name="activeTab" value="login" />
    </jsp:include>

    <div class="flex-1 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
        <!-- Soft Animal Background Image on Auth Area -->
        <div class="absolute inset-0 -z-0 pointer-events-none select-none" aria-hidden="true">
            <img src="${pageContext.request.contextPath}/images/farm_goats_poultry.jpg" alt=""
                 onerror="this.style.display='none'"
                 class="w-full h-full object-cover opacity-[0.14]" />
            <div class="absolute inset-0 bg-gradient-to-br from-stone-50/80 via-emerald-50/70 to-stone-100/85"></div>
        </div>

        <div class="relative z-10 max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-stone-200 shadow-lg overflow-hidden bg-white/95 backdrop-blur-xs">
            <!-- Left Animal Farm Visual Panel -->
            <div class="lg:col-span-6 relative bg-emerald-950 text-white p-7 sm:p-9 flex flex-col justify-between overflow-hidden min-h-[260px]">
                <img src="${pageContext.request.contextPath}/images/farm_pasture_cows.jpg" alt="Dairy cows grazing on green farm pasture"
                     onerror="this.style.display='none'"
                     class="absolute inset-0 w-full h-full object-cover opacity-45" />
                <div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-emerald-950/75 to-emerald-950/60"></div>

                <div class="relative z-10 space-y-3">
                    <span data-i18n="loginBadge" class="inline-block text-[11px] font-bold tracking-wide uppercase text-emerald-200">
                        Smart Livestock Farm • Green Valley Agro
                    </span>
                    <h1 data-i18n="loginHeroTitle" class="text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight">
                        Modern Animal Farm Management System
                    </h1>
                    <p data-i18n="loginHeroDesc" class="text-xs sm:text-sm text-emerald-50/90 leading-relaxed">
                        Manage cattle, goat, and poultry records, monitor vaccination alerts, track feed expenditure in Bangladeshi Taka (৳), and calculate circular biogas savings.
                    </p>
                </div>

                <div class="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6 pt-5 border-t border-white/15 text-xs">
                    <div class="bg-white/10 backdrop-blur-xs rounded-xl p-3 border border-white/15">
                        <div data-i18n="loginOwnerTitle" class="font-bold text-amber-300">Farm Owner</div>
                        <p data-i18n="loginOwnerDesc" class="text-[11px] text-emerald-50/85 mt-1">
                            Full access including Monthly Report (৳) &amp; enterprise analytics.
                        </p>
                    </div>
                    <div class="bg-white/10 backdrop-blur-xs rounded-xl p-3 border border-white/15">
                        <div data-i18n="loginWorkerTitle" class="font-bold text-emerald-200">Farm Worker / Staff</div>
                        <p data-i18n="loginWorkerDesc" class="text-[11px] text-emerald-50/85 mt-1">
                            Daily farm operations only. Monthly Report is restricted to Owners.
                        </p>
                    </div>
                </div>
            </div>

            <!-- Right Login Form Panel -->
            <div class="lg:col-span-6 p-6 sm:p-9 space-y-5 flex flex-col justify-center bg-white/95">
                <div class="flex items-start justify-between gap-3">
                    <div>
                        <h2 data-i18n="loginTitle" class="text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight">Smart Farm Sign In</h2>
                        <p data-i18n="loginSubtitle" class="text-xs text-stone-500 mt-1">Sign in with your role-based account to continue</p>
                    </div>
                    <!-- Dedicated Login Language Switcher -->
                    <div class="flex items-center bg-stone-100 border border-stone-200 rounded-lg p-0.5 text-[11px] font-bold shrink-0">
                        <button type="button" data-lang-btn="en" onclick="setFarmLanguage('en')"
                                class="px-2 py-1 rounded-md transition-all text-stone-600 hover:text-stone-900">
                            English
                        </button>
                        <button type="button" data-lang-btn="bn" onclick="setFarmLanguage('bn')"
                                class="px-2 py-1 rounded-md transition-all text-stone-600 hover:text-stone-900">
                            বাংলা
                        </button>
                    </div>
                </div>

                <c:if test="${not empty errorMessage}">
                    <div class="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-xs font-semibold">
                        <c:out value="${errorMessage}" />
                    </div>
                </c:if>

                <c:if test="${param.loggedOut == 'true'}">
                    <div data-i18n="loggedOutMsg" class="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold">
                        You have successfully signed out of the system session.
                    </div>
                </c:if>

                <c:if test="${param.authRequired == 'true'}">
                    <div data-i18n="authRequiredMsg" class="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-xl text-xs font-semibold">
                        Please sign in first to access that page.
                    </div>
                </c:if>

                <form action="${pageContext.request.contextPath}/login" method="POST" class="space-y-4">
                    <div>
                        <label data-i18n="usernameLabel" class="block text-xs font-bold text-stone-700 mb-1">Username</label>
                        <input type="text" name="username" id="usernameInput" required
                               class="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-600 text-sm font-medium text-stone-800"
                               placeholder="owner / worker / vet">
                    </div>

                    <div>
                        <label data-i18n="passwordLabel" class="block text-xs font-bold text-stone-700 mb-1">Password</label>
                        <input type="password" name="password" id="passwordInput" required
                               class="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-600 text-sm font-medium text-stone-800"
                               placeholder="Enter password">
                    </div>

                    <button type="submit" data-i18n="signInBtn"
                            class="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold uppercase tracking-wider transition-colors shadow-sm">
                        Sign In
                    </button>
                </form>

                <!-- Quick Demo Accounts -->
                <div class="pt-4 border-t border-stone-100">
                    <span data-i18n="quickDemoTitle" class="block text-[11px] font-bold text-stone-500 uppercase tracking-wider mb-2.5 text-center">
                        Quick Demo Accounts
                    </span>
                    <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <button type="button" onclick="fillCreds('owner', 'owner123')"
                                class="p-2 text-center rounded-lg border border-amber-200 bg-amber-50/60 hover:border-amber-500 hover:bg-amber-50 text-[11px] font-bold text-amber-900 transition-all">
                            <span data-i18n="roleOwner">Owner</span>
                        </button>
                        <button type="button" onclick="fillCreds('worker', 'worker123')"
                                class="p-2 text-center rounded-lg border border-emerald-200 bg-emerald-50/60 hover:border-emerald-500 hover:bg-emerald-50 text-[11px] font-bold text-emerald-900 transition-all">
                            <span data-i18n="roleWorker">Worker</span>
                        </button>
                        <button type="button" onclick="fillCreds('vet', 'vet123')"
                                class="p-2 text-center rounded-lg border border-stone-200 hover:border-emerald-500 hover:bg-emerald-50 text-[11px] font-bold text-stone-800 transition-all">
                            <span data-i18n="roleVet">Vet Dr.</span>
                        </button>
                        <button type="button" onclick="fillCreds('manager', 'manager123')"
                                class="p-2 text-center rounded-lg border border-stone-200 hover:border-emerald-500 hover:bg-emerald-50 text-[11px] font-bold text-stone-800 transition-all">
                            <span data-i18n="roleManager">Manager</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <jsp:include page="includes/footer.jsp" />

    <script>
        function fillCreds(u, p) {
            document.getElementById('usernameInput').value = u;
            document.getElementById('passwordInput').value = p;
        }
    </script>
</body>
</html>
