let iceChart;
let temperatureChart;

const locations = ["Dows Lake", "Fifth Avenue", "NAC"];

const chartColors = ["#65a9c2", "#234b60", "#91b9a8"];

function getStatusClass(status) {
    const value = (status || "Unknown").toLowerCase();

    if (value === "safe") return "safe";
    if (value === "caution") return "caution";
    if (value === "unsafe") return "unsafe";

    return "";
}

function displayValue(value, unit = "") {
    if (value === undefined || value === null) {
        return "N/A";
    }

    return `${Number(value).toFixed(2)}${unit}`;
}

function displayLocations(data) {
    const container = document.getElementById("locations");

    if (!data || data.length === 0) {
        container.innerHTML = "<p>No sensor data available yet.</p>";
        return;
    }

    container.innerHTML = data.map(sensor => {
        const status = sensor.safetyStatus || "Unknown";

        let explanation = "Safety status could not be determined.";

        if (status === "Safe") {
            explanation = "Meets the defined safe ice and temperature thresholds.";
        } else if (status === "Caution") {
            explanation = "Meets caution thresholds but not all safe thresholds.";
        } else if (status === "Unsafe") {
            explanation = "Does not meet the defined caution thresholds.";
        }

        return `
            <div class="location-card">
                <h3>${sensor.location}</h3>

                <p><strong>Average Ice Thickness:</strong>
                    ${displayValue(sensor.avgIceThickness, " cm")}</p>

                <p><strong>Minimum Ice:</strong>
                    ${displayValue(sensor.minIceThickness, " cm")}</p>

                <p><strong>Maximum Ice:</strong>
                    ${displayValue(sensor.maxIceThickness, " cm")}</p>

                <p><strong>Surface Temperature:</strong>
                    ${displayValue(sensor.avgSurfaceTemperature, " °C")}</p>

                <p><strong>Snow Accumulation:</strong>
                    ${displayValue(sensor.maxSnowAccumulation, " cm")}</p>

                <p><strong>External Temperature:</strong>
                    ${displayValue(sensor.avgExternalTemperature, " °C")}</p>

                <p><strong>Readings:</strong>
                    ${sensor.readingCount ?? "N/A"}</p>

                <span class="status ${getStatusClass(status)}">
                    ${status.toUpperCase()}
                </span>

                <p class="safety-explanation">${explanation}</p>
            </div>
        `;
    }).join("");
}

function displayOverallStatus(data) {
    const element = document.getElementById("overallStatus");

    if (!data || data.length === 0) {
        element.textContent = "No data available";
        element.className = "status";
        return;
    }

    const statuses = data.map(item =>
        (item.safetyStatus || "Unknown").toLowerCase()
    );

    let overall = "SAFE";

    if (statuses.includes("unsafe") || statuses.includes("unknown")) {
        overall = "UNSAFE";
    } else if (statuses.includes("caution")) {
        overall = "CAUTION";
    }

    element.textContent = overall;
    element.className = `status ${getStatusClass(overall)}`;
}

function createCharts(data) {
    const sorted = [...data].sort((a, b) =>
        new Date(a.windowEnd) - new Date(b.windowEnd)
    );

    const labels = sorted.map(item =>
        new Date(item.windowEnd).toLocaleTimeString()
    );

    const iceDatasets = locations.map((location, index) => ({
        label: location,
        data: sorted.map(item =>
            item.location === location ? item.avgIceThickness : null
        ),
        borderColor: chartColors[index],
        backgroundColor: chartColors[index],
        spanGaps: true,
        tension: 0.3
    }));

    const temperatureDatasets = locations.map((location, index) => ({
        label: location,
        data: sorted.map(item =>
            item.location === location ? item.avgSurfaceTemperature : null
        ),
        borderColor: chartColors[index],
        backgroundColor: chartColors[index],
        spanGaps: true,
        tension: 0.3
    }));

    if (iceChart) iceChart.destroy();
    if (temperatureChart) temperatureChart.destroy();

    iceChart = new Chart(document.getElementById("iceChart"), {
        type: "line",
        data: {
            labels,
            datasets: iceDatasets
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: "Average Ice Thickness (cm)"
                }
            }
        }
    });

    temperatureChart = new Chart(
        document.getElementById("temperatureChart"),
        {
            type: "line",
            data: {
                labels,
                datasets: temperatureDatasets
            },
            options: {
                responsive: true,
                plugins: {
                    title: {
                        display: true,
                        text: "Average Surface Temperature (°C)"
                    }
                }
            }
        }
    );
}

async function loadDashboard() {
    try {
        const response = await fetch("/api/history");

        if (!response.ok) {
            throw new Error("Could not retrieve sensor data");
        }

        const history = await response.json();

        const latestByLocation = {};

        history.forEach(item => {
            if (!latestByLocation[item.location] ||
                new Date(item.windowEnd) >
                new Date(latestByLocation[item.location].windowEnd)) {
                latestByLocation[item.location] = item;
            }
        });

        const latest = Object.values(latestByLocation);

        displayLocations(latest);
        displayOverallStatus(latest);
        createCharts(history);

        document.getElementById("lastUpdated").textContent =
            "Last updated: " + new Date().toLocaleTimeString();

    } catch (error) {
        console.error(error);

        document.getElementById("locations").innerHTML =
            "<p>Unable to load sensor data. Check the server connection.</p>";

        document.getElementById("overallStatus").textContent =
            "Connection Error";
    }
}

loadDashboard();
setInterval(loadDashboard, 30000);