// BMI kalkulačka – logika

// Výpočet BMI
function calculateBMI(weight, height, unit) {
    if (unit === "metric") {
        return +(weight / ((height / 100) ** 2)).toFixed(2);
    } else {
        return +(703 * weight / (height ** 2)).toFixed(2);
    }
}

// Doporučení podle BMI
function getRecommendation(bmi) {
    if (bmi < 18.5) {
        return "Podváha: Zvyšte příjem kalorií a bílkovin.";
    } else if (bmi < 25) {
        return "Normální váha: Udržujte pestrou stravu a pohyb.";
    } else if (bmi < 30) {
        return "Nadváha: Omezte cukry, dbejte na vlákninu.";
    } else {
        return "Obezita: Zvažte konzultaci s odborníkem.";
    }
}

// Uložit do historie v LocalStorage
function saveHistory(entry) {
    const history = JSON.parse(localStorage.getItem("bmiHistory") || "[]");
    history.push(entry);
    localStorage.setItem("bmiHistory", JSON.stringify(history));
}

// Načíst historii
function loadHistory() {
    return JSON.parse(localStorage.getItem("bmiHistory") || "[]");
}

// Zobrazit historii v tabulce
function renderHistory() {
    const history = loadHistory();
    const tbody = document.querySelector("#historyTable tbody");
    tbody.innerHTML = "";
    history.forEach(item => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${item.date}</td>
            <td>${item.name}</td>
            <td>${item.bmi}</td>
        `;
        tbody.appendChild(tr);
    });
}

// Vykreslit graf BMI
let bmiChart;
function renderChart() {
    const history = loadHistory();
    const dates = history.map(item => item.date);
    const bmis = history.map(item => item.bmi);

    const ctx = document.getElementById("bmiChart").getContext("2d");
    if (bmiChart) bmiChart.destroy();
    bmiChart = new Chart(ctx, {
        type: "line",
        data: {
            labels: dates,
            datasets: [{
                label: "BMI",
                data: bmis,
                borderColor: "#1976d2",
                backgroundColor: "rgba(25,118,210,0.12)",
                fill: true,
                pointRadius: 5,
                pointBackgroundColor: "#1565c0"
            }]
        },
        options: {
            responsive: false,
            scales: {
                x: { title: { display: true, text: "Datum" } },
                y: { title: { display: true, text: "BMI" }, min: 10, max: 50 }
            }
        }
    });
}

// Export CSV
function exportCSV() {
    const history = loadHistory();
    if (history.length === 0) return alert("Žádná historie k exportu.");
    let csv = "Datum,Jméno,BMI\n";
    history.forEach(item => {
        csv += `"${item.date}","${item.name}",${item.bmi}\n`;
    });
    const blob = new Blob([csv], {type: "text/csv"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "BMI_historie.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Export grafu do PNG
function exportPNG() {
    const canvas = document.getElementById("bmiChart");
    const link = document.createElement("a");
    link.href = canvas.toDataURL();
    link.download = "BMI_graf.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Vyhodnocení BMI (text)
function getBMIText(bmi) {
    if (bmi < 18.5) return "Podváha";
    if (bmi < 25) return "Normální váha";
    if (bmi < 30) return "Nadváha";
    return "Obezita";
}

// Formulář
document.getElementById("bmiForm").addEventListener("submit", function(e) {
    e.preventDefault();
    const name = document.getElementById("name").value.trim();
    const unit = document.getElementById("unit").value;
    const weight = parseFloat(document.getElementById("weight").value);
    const height = parseFloat(document.getElementById("height").value);

    if (!name || isNaN(weight) || isNaN(height) || weight <= 0 || height <= 0) {
        document.getElementById("result").textContent = "Zadejte platná čísla pro váhu a výšku, a jméno!";
        return;
    }

    const bmi = calculateBMI(weight, height, unit);
    const bmiText = getBMIText(bmi);
    const recommendation = getRecommendation(bmi);

    document.getElementById("result").innerHTML = 
        `<strong>${name}</strong>, tvé BMI je <strong>${bmi}</strong> (${bmiText})<br>${recommendation}`;

    // Uložit do historie
    const entry = {
        date: new Date().toLocaleString("cs-CZ"),
        name,
        bmi
    };
    saveHistory(entry);
    renderHistory();
    renderChart();
});

// Export tlačítka
document.getElementById("exportCSV").addEventListener("click", exportCSV);
document.getElementById("exportPNG").addEventListener("click", exportPNG);

// Načtení při startu
renderHistory();
renderChart();