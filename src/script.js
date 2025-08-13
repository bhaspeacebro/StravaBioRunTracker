import { renderCalendar } from './calendar.js';
import { renderStreaks } from './streaks.js';

console.log("✅ script.js loaded");

// 🌙 Dark Mode Toggle
document.getElementById('darkToggle').addEventListener('click', () => {
  document.body.classList.toggle('dark');
});

// 📂 CSV Upload Handler
document.getElementById('csvUpload').addEventListener('change', async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const text = await file.text();
  const lines = text.trim().split('\n');
  const headers = lines[0].split(',');

  const dateIdx = headers.indexOf('Activity Date');
  const timeIdx = headers.indexOf('Elapsed Time');
  const distIdx = headers.indexOf('Distance');
  const hrIdx = headers.indexOf('Max Heart Rate');

  if (dateIdx === -1 || timeIdx === -1 || distIdx === -1 || hrIdx === -1) {
    console.error("❌ Required columns not found in uploaded file.");
    return;
  }

  const distances = [], times = [], dates = [], paces = [], heartRates = [];

  lines.slice(1).forEach((line, index) => {
    const cols = line.split(',');

    const rawDate = cols[dateIdx].replace(/"/g, '').trim();
    const date = new Date(rawDate).toISOString().split('T')[0];

    const time = parseFloat(cols[timeIdx]) / 60;
    const distance = parseFloat(cols[distIdx]);
    const hr = parseInt(cols[hrIdx]) || Math.floor(140 + Math.random() * 30);

    if (isNaN(distance) || isNaN(time) || !date) {
      console.warn(`⚠️ Skipping malformed line ${index + 2}: ${line}`);
      return;
    }

    distances.push(distance);
    times.push(time);
    dates.push(date);
    paces.push(distance / time);
    heartRates.push(hr);
  });

  refreshDashboard(distances, times, dates, paces, heartRates);
});

// 📊 Initial CSV Load
async function loadCSV() {
  try {
    const response = await fetch('../data/cleaned.csv');
    const text = await response.text();
    const lines = text.trim().split('\n').slice(1);

    console.log("✅ CSV loaded:", lines.length, "lines");

    const distances = [], times = [], dates = [], paces = [], heartRates = [];

    lines.forEach((line, index) => {
      const [distance, time, date, hr] = line.split(',');
      if (!distance || !time || !date || hr === undefined) {
        console.warn(`⚠️ Skipping malformed line ${index + 2}: ${line}`);
        return;
      }
      const d = parseFloat(distance);
      const t = parseFloat(time);
      const h = parseInt(hr);
      distances.push(d);
      times.push(t);
      dates.push(date);
      paces.push(d / t);
      heartRates.push(h);
    });

    refreshDashboard(distances, times, dates, paces, heartRates);
  } catch (err) {
    console.error("❌ Error loading CSV:", err);
  }
}

// 🔁 Refresh Dashboard
function refreshDashboard(distances, times, dates, paces, heartRates) {
  document.getElementById('distanceChart').remove();
  document.getElementById('paceChart').remove();
  document.getElementById('hrChart').innerHTML = '';
  document.getElementById('hrZonePieContainer').innerHTML = '';
  document.getElementById('hrZoneTableContainer').innerHTML = '';
  document.getElementById('summaries').innerHTML = '';

  const dc = document.createElement('canvas');
  dc.id = 'distanceChart';
  document.getElementById('distanceChartSection').appendChild(dc);

  const pc = document.createElement('canvas');
  pc.id = 'paceChart';
  document.getElementById('paceChartSection').appendChild(pc);

  renderChart('distanceChart', 'Distance (km)', dates, distances, 'blue');
  renderChart('paceChart', 'Pace (km/min)', dates, paces, 'green');
  renderHeartRateChart(dates, heartRates);
  renderCalendar(dates);
  renderStreaks(dates);
  computeSummaries(dates, distances, times);
  renderHeartRateZones(heartRates, times);
}

// 📈 Line Chart
function renderChart(id, label, labels, data, color) {
  const canvas = document.getElementById(id);
  if (!canvas) {
    console.error(`❌ Canvas with ID '${id}' not found`);
    return;
  }
  const ctx = canvas.getContext('2d');
  new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{ label, data, borderColor: color, fill: false }]
    },
    options: {
      responsive: true,
      animation: {
        duration: 1000,
        easing: 'easeOutQuart'
      },
      scales: { y: { beginAtZero: true } }
    }
  });
}

// ❤️ Heart Rate Bar Chart
function renderHeartRateChart(dates, heartRates) {
  const container = document.getElementById('hrChart');
  const canvas = document.createElement('canvas');
  canvas.id = 'hrChartCanvas';
  container.appendChild(canvas);

  new Chart(canvas, {
    type: 'bar',
    data: {
      labels: dates,
      datasets: [{
        label: 'Max Heart Rate (bpm)',
        data: heartRates,
        backgroundColor: heartRates.map(hr => {
          if (hr < 120) return '#a2d2ff';
          if (hr < 140) return '#70e000';
          if (hr < 160) return '#f9c74f';
          if (hr < 180) return '#f9844a';
          return '#d00000';
        })
      }]
    },
    options: {
      responsive: true,
      animation: {
        duration: 1000,
        easing: 'easeOutQuart'
      },
      scales: { y: { beginAtZero: true } }
    }
  });
}

// 🧬 Heart Rate Zone Pie Chart
function renderHeartRateZones(heartRates, times) {
  const zones = {
    'Zone 1 (Recovery)': { min: 0, max: 119, time: 0 },
    'Zone 2 (Endurance)': { min: 120, max: 139, time: 0 },
    'Zone 3 (Tempo)': { min: 140, max: 159, time: 0 },
    'Zone 4 (Threshold)': { min: 160, max: 179, time: 0 },
    'Zone 5 (VO₂ Max)': { min: 180, max: Infinity, time: 0 }
  };

  for (let i = 0; i < heartRates.length; i++) {
    const hr = heartRates[i];
    const t = times[i];
    for (const zone in zones) {
      const { min, max } = zones[zone];
      if (hr >= min && hr <= max) {
        zones[zone].time += t;
        break;
      }
    }
  }

  const labels = Object.keys(zones);
  const data = labels.map(z => zones[z].time.toFixed(1));
  const colors = ['#a2d2ff', '#70e000', '#f9c74f', '#f9844a', '#d00000'];

  const pieContainer = document.getElementById('hrZonePieContainer');
  const canvas = document.createElement('canvas');
  canvas.id = 'hrZonePie';
  pieContainer.appendChild(canvas);

  new Chart(canvas, {
    type: 'pie',
    data: {
      labels,
      datasets: [{ data, backgroundColor: colors }]
    },
    options: {
      responsive: true,
      animation: {
        duration: 1000,
        easing: 'easeOutQuart'
      },
      plugins: {
        title: {
          display: true,
          text: 'Heart Rate Zone Distribution (Total Time)'
        }
      }
    }
  });

  const tableContainer = document.getElementById('hrZoneTableContainer');
  const table = document.createElement('table');
  table.innerHTML = `<tr><th>Zone</th><th>Total Time (min)</th></tr>`;
  labels.forEach((label, i) => {
    table.innerHTML += `<tr><td>${label}</td><td>${data[i]}</td></tr>`;
  });
  tableContainer.appendChild(table);
}

// 📊 Weekly & Monthly Summaries
function computeSummaries(dates, distances, times) {
  const weekly = {};
  const monthly = {};

  for (let i = 0; i < dates.length; i++) {
    const date = new Date(dates[i]);
    const week = `${date.getFullYear()}-W${getWeekNumber(date)}`;
    const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

    if (!weekly[week]) weekly[week] = { distance: 0, time: 0, count: 0 };
    if (!monthly[month]) monthly[month] = { distance: 0, time: 0, count: 0 };

    weekly[week].distance += distances[i];
    weekly[week].time += times[i];
    weekly[week].count += 1;

    monthly[month].distance += distances[i];
    monthly[month].time += times[i];
    monthly[month].count += 1;
  }

  const weeklyTable = document.createElement('table');
  weeklyTable.innerHTML = `<tr><th>Week</th><th>Runs</th><th>Total Distance</th><th>Total Time</th></tr>`;
  for (const week in weekly) {
    const w = weekly[week];
    weeklyTable.innerHTML += `<tr><td>${week}</td><td>${w.count}</td><td>${w.distance.toFixed(2)}</td><td>${w.time.toFixed(1)}</td></tr>`;
  }

  const monthlyTable = document.createElement('table');
  monthlyTable.innerHTML = `<tr><th>Month</th><th>Runs</th><th>Total Distance</th><th>Total Time</th></tr>`;
  for (const month in monthly) {
    const m = monthly[month];
    monthlyTable.innerHTML += `<tr><td>${month}</td><td>${m.count}</td><td>${m.distance.toFixed(2)}</td><td>${m.time.toFixed(1)}</td></tr>`;
  }

  const container = document.getElementById('summaries');
  container.appendChild(weeklyTable);
  container.appendChild(monthlyTable);
}
function getWeekNumber(date) {
  const firstDay = new Date(date.getFullYear(), 0, 1);
  const pastDays = Math.floor((date - firstDay) / (24 * 60 * 60 * 1000));
  return Math.ceil((pastDays + firstDay.getDay() + 1) / 7);
}
loadCSV();
