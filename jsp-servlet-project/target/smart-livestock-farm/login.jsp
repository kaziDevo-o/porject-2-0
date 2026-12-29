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
<body class="bg-stone-100 text-stone-900 font-sans min-h-screen flex flex-col justify-between">

    <jsp:include page="includes/navbar.jsp">
        <jsp:param name="activeTab" value="login" />
    </jsp:include>

    <div class="flex-1 flex items-center justify-center p-4">
        <div class="max-w-md w-full bg-white rounded-2xl border border-stone-200 shadow-md p-6 sm:p-8 space-y-6">
            <div class="text-center space-y-2">
                <div class="w-14 h-14 bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-2xl flex items-center justify-center text-3xl mx-auto shadow-md">
                    🔐
                </div>
                <h1 class="text-2xl font-black text-stone-900 tracking-tight">Smart Farm Authentication</h1>
                <p class="text-xs text-stone-500">Sign in to access your role-based farm management dashboard</p>
            </div>

            <c:if test="${not empty errorMessage}">
                <div class="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-xs font-semibold">
                    <c:out value="${errorMessage}" />
                </div>
            </c:if>

            <c:if test="${param.loggedOut == 'true'}">
                <div class="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold">
                    You have successfully signed out of the system session.
                </div>
            </c:if>

            <form action="${pageContext.request.contextPath}/login" method="POST" class="space-y-4">
                <div>
                    <label class="block text-xs font-bold text-stone-700 mb-1">Username</label>
                    <input type="text" name="username" id="usernameInput" required 
                           class="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-medium text-stone-800"
                           placeholder="Enter username">
                </div>

                <div>
                    <label class="block text-xs font-bold text-stone-700 mb-1">Password</label>
                    <input type="password" name="password" id="passwordInput" required 
                           class="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-medium text-stone-800"
                           placeholder="Enter password">
                </div>

                <button type="submit" 
                        class="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold uppercase tracking-wider transition-colors shadow-sm">
                    Sign In
                </button>
            </form>

            <!-- Quick Demo Accounts -->
            <div class="pt-4 border-t border-stone-100">
                <span class="block text-[11px] font-bold text-stone-500 uppercase tracking-wider mb-2 text-center">
                    Quick Presentation Demo Logins
                </span>
                <div class="grid grid-cols-3 gap-2">
                    <button type="button" onclick="fillCreds('owner', 'owner123')" 
                            class="p-2 text-center rounded-lg border border-stone-200 hover:border-emerald-500 hover:bg-emerald-50 text-[11px] font-bold transition-all">
                        👨‍🌾 Owner
                    </button>
                    <button type="button" onclick="fillCreds('vet', 'vet123')" 
                            class="p-2 text-center rounded-lg border border-stone-200 hover:border-emerald-500 hover:bg-emerald-50 text-[11px] font-bold transition-all">
                        🩺 Vet Dr.
                    </button>
                    <button type="button" onclick="fillCreds('manager', 'manager123')" 
                            class="p-2 text-center rounded-lg border border-stone-200 hover:border-emerald-500 hover:bg-emerald-50 text-[11px] font-bold transition-all">
                        🌾 Manager
                    </button>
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
