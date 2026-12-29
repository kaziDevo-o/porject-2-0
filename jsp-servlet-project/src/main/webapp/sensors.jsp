<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>IoT Barn Sensors - Smart Livestock Farm (JSP Servlet)</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-stone-100 text-stone-900 font-sans min-h-screen flex flex-col justify-between">

    <jsp:include page="includes/navbar.jsp">
        <jsp:param name="activeTab" value="sensors" />
    </jsp:include>

    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        <!-- Header -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h1 class="text-2xl font-black text-stone-900 tracking-tight">IoT Barn Micro-Climate Telemetry</h1>
                <p class="text-xs text-stone-500">Live environmental monitoring, Temperature-Humidity Index (THI), ammonia gas sensors, and automated exhaust ventilation</p>
            </div>
            <div class="flex items-center gap-2">
                <span class="px-3 py-1.5 rounded-full text-xs font-extrabold border ${stressBadgeClass}">
                    THI: <c:out value="${thi}"/> (${heatStressCategory})
                </span>
            </div>
        </div>

        <!-- 4 Live Telemetry Gauge Cards -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <!-- 1. Temperature -->
            <div class="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-2">
                <div class="flex items-center justify-between">
                    <span class="text-stone-500 text-xs font-semibold">Ambient Temperature</span>
                    <span class="text-lg">🌡️</span>
                </div>
                <div class="text-2xl sm:text-3xl font-black text-stone-900">
                    <c:out value="${temperature}"/> <span class="text-sm font-normal text-stone-500">°C</span>
                </div>
                <div class="text-[11px] text-stone-500 font-medium">
                    Ideal dairy range: 15°C - 25°C
                </div>
            </div>

            <!-- 2. Humidity -->
            <div class="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-2">
                <div class="flex items-center justify-between">
                    <span class="text-stone-500 text-xs font-semibold">Relative Humidity</span>
                    <span class="text-lg">💧</span>
                </div>
                <div class="text-2xl sm:text-3xl font-black text-blue-700">
                    <c:out value="${humidity}"/> <span class="text-sm font-normal text-stone-500">%</span>
                </div>
                <div class="text-[11px] text-stone-500 font-medium">
                    Target range: 50% - 70%
                </div>
            </div>

            <!-- 3. Ammonia NH3 -->
            <div class="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-2">
                <div class="flex items-center justify-between">
                    <span class="text-stone-500 text-xs font-semibold">Ammonia (NH₃) Gas</span>
                    <span class="text-lg">💨</span>
                </div>
                <div class="text-2xl sm:text-3xl font-black ${ammoniaPpm > 20 ? 'text-rose-600' : 'text-emerald-700'}">
                    <c:out value="${ammoniaPpm}"/> <span class="text-sm font-normal text-stone-500">ppm</span>
                </div>
                <div class="text-[11px] ${ammoniaPpm > 20 ? 'text-rose-600 font-bold' : 'text-emerald-700 font-medium'}">
                    <c:out value="${nh3Status}"/> (&lt;20 ppm safe)
                </div>
            </div>

            <!-- 4. Air Velocity -->
            <div class="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-2">
                <div class="flex items-center justify-between">
                    <span class="text-stone-500 text-xs font-semibold">Barn Airflow Velocity</span>
                    <span class="text-lg">🌀</span>
                </div>
                <div class="text-2xl sm:text-3xl font-black text-teal-700">
                    <c:out value="${airVelocityMps}"/> <span class="text-sm font-normal text-stone-500">m/s</span>
                </div>
                <div class="text-[11px] text-stone-500 font-medium">
                    CO₂ Concentration: <c:out value="${carbonDioxidePpm}"/> ppm
                </div>
            </div>
        </div>

        <!-- 2 Column Section: Automation Actuators & Simulation Sandbox -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">

            <!-- Barn Climate Actuator Controls -->
            <div class="bg-white rounded-2xl border border-stone-200 shadow-xs p-6 space-y-5">
                <h2 class="text-base font-black text-stone-900 border-b border-stone-100 pb-3 flex items-center justify-between">
                    <span>⚡ IoT Ventilation &amp; Cooling Actuators</span>
                    <span class="text-xs text-stone-500 font-semibold">ESP32 / MQTT Relay Control</span>
                </h2>

                <div class="space-y-4 text-xs">
                    <!-- Exhaust Fans -->
                    <div class="p-4 rounded-xl border ${exhaustFanActive ? 'border-emerald-300 bg-emerald-50/50' : 'border-stone-200 bg-stone-50'} flex items-center justify-between">
                        <div class="flex items-center gap-3">
                            <span class="text-2xl">🌀</span>
                            <div>
                                <h3 class="font-extrabold text-stone-900 text-sm">Industrial Exhaust Fans (Zone A-D)</h3>
                                <p class="text-stone-500 text-[11px]">Extracts ammonia &amp; maintains airflow across stalls</p>
                                <span class="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold ${exhaustFanActive ? 'bg-emerald-200 text-emerald-900' : 'bg-stone-200 text-stone-700'}">
                                    Status: ${exhaustFanActive ? 'ACTIVE (Spinning 950 RPM)' : 'STANDBY (OFF)'}
                                </span>
                            </div>
                        </div>
                        <a href="${pageContext.request.contextPath}/sensors?action=toggleFan" 
                           class="px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs ${exhaustFanActive ? 'bg-rose-600 hover:bg-rose-700 text-white' : 'bg-emerald-700 hover:bg-emerald-800 text-white'}">
                            ${exhaustFanActive ? 'Turn Off' : 'Turn On'}
                        </a>
                    </div>

                    <!-- Water Misting Nozzles -->
                    <div class="p-4 rounded-xl border ${coolingMistersActive ? 'border-blue-300 bg-blue-50/50' : 'border-stone-200 bg-stone-50'} flex items-center justify-between">
                        <div class="flex items-center gap-3">
                            <span class="text-2xl">🚿</span>
                            <div>
                                <h3 class="font-extrabold text-stone-900 text-sm">High-Pressure Evaporative Misters</h3>
                                <p class="text-stone-500 text-[11px]">Sprays micro-droplets to lower dry bulb temperature by 3-5°C</p>
                                <span class="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold ${coolingMistersActive ? 'bg-blue-200 text-blue-900' : 'bg-stone-200 text-stone-700'}">
                                    Status: ${coolingMistersActive ? 'MISTING ACTIVE' : 'INACTIVE'}
                                </span>
                            </div>
                        </div>
                        <a href="${pageContext.request.contextPath}/sensors?action=toggleMisters" 
                           class="px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs ${coolingMistersActive ? 'bg-rose-600 hover:bg-rose-700 text-white' : 'bg-blue-700 hover:bg-blue-800 text-white'}">
                            ${coolingMistersActive ? 'Deactivate' : 'Activate'}
                        </a>
                    </div>
                </div>

                <div class="p-3 bg-stone-50 rounded-xl border border-stone-200 text-stone-600 text-xs">
                    <strong>Rule-Based Automation Logic:</strong> If THI &gt; 72.0 or NH₃ &gt; 20 ppm, the microcontroller automatically engages exhaust fans. If THI &gt; 78.0, misters pulse in 2-minute cycles.
                </div>
            </div>

            <!-- IoT Telemetry Simulation Sandbox -->
            <div class="bg-white rounded-2xl border border-stone-200 shadow-xs p-6 space-y-5">
                <h2 class="text-base font-black text-stone-900 border-b border-stone-100 pb-3 flex items-center justify-between">
                    <span>🎛️ Sensor Calibration &amp; Simulation Sandbox</span>
                    <span class="text-xs text-stone-400 font-semibold">Lab Defense Testing</span>
                </h2>

                <form action="${pageContext.request.contextPath}/sensors" method="GET" class="space-y-4 text-xs">
                    <input type="hidden" name="action" value="simulate">

                    <div>
                        <div class="flex justify-between font-bold text-stone-700 mb-1">
                            <label>Barn Ambient Temperature (°C)</label>
                            <span class="text-emerald-700 font-black">${temperature}°C</span>
                        </div>
                        <input type="range" name="temperature" min="15" max="45" step="0.5" value="${temperature}" 
                               class="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                               oninput="document.getElementById('tempDisplay').innerText = this.value + '°C'">
                        <span id="tempDisplay" class="text-[11px] text-stone-400">Current: ${temperature}°C</span>
                    </div>

                    <div>
                        <div class="flex justify-between font-bold text-stone-700 mb-1">
                            <label>Relative Humidity (%)</label>
                            <span class="text-blue-700 font-black">${humidity}%</span>
                        </div>
                        <input type="range" name="humidity" min="30" max="95" step="1" value="${humidity}" 
                               class="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                               oninput="document.getElementById('humDisplay').innerText = this.value + '%'">
                        <span id="humDisplay" class="text-[11px] text-stone-400">Current: ${humidity}%</span>
                    </div>

                    <div>
                        <div class="flex justify-between font-bold text-stone-700 mb-1">
                            <label>Ammonia (NH₃ ppm)</label>
                            <span class="text-amber-700 font-black">${ammoniaPpm} ppm</span>
                        </div>
                        <input type="range" name="ammonia" min="2" max="45" step="0.5" value="${ammoniaPpm}" 
                               class="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
                               oninput="document.getElementById('nh3Display').innerText = this.value + ' ppm'">
                        <span id="nh3Display" class="text-[11px] text-stone-400">Current: ${ammoniaPpm} ppm</span>
                    </div>

                    <button type="submit" 
                            class="w-full py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs shadow-xs transition-colors">
                        Simulate Telemetry Readings &amp; Recalculate THI
                    </button>
                </form>
            </div>

        </div>

    </main>

    <jsp:include page="includes/footer.jsp" />

</body>
</html>
