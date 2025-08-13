async function loadCSV() {
  const response = await fetch('cleaned.csv');
  const text = await response.text();
  const lines = text.trim().split('\n').slice(1); // skip header

  const distances = [];
  const times = [];
  const paces = [];

  lines.forEach((line, index) => {
    const [distance, time] = line.split(',');
    const d = parseFloat(distance);
    const t = parseInt(time);
    distances.push(d);
    times.push(t);
    paces.push(d / t); // km per minute
  });

  // 📈 Distance Chart
  const ctx = document.getElementById('distanceChart').getContext('2d');
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: distances.map((_, i) => `Activity ${i + 1}`),
      datasets: [{
        label: 'Distance (km)',
        data: distances,
        borderColor: 'blue',
        fill: false
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: { beginAtZero: true }
      }
    }
  });

  // ⏱️ Pace Chart
  const paceCanvas = document.createElement('canvas');
  paceCanvas.id = 'paceChart';
  document.body.appendChild(paceCanvas);

  const paceCtx = paceCanvas.getContext('2d');
  new Chart(paceCtx, {
    type: 'line',
    data: {
      labels: paces.map((_, i) => `Activity ${i + 1}`),
      datasets: [{
        label: 'Pace (km/min)',
        data: paces,
        borderColor: 'green',
        fill: false
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: { beginAtZero: true }
      }
    }
  });

  // 📥 Summary CSV Export
  const totalDistance = distances.reduce((a, b) => a + b, 0);
  const totalTime = times.reduce((a, b) => a + b, 0);
  const averagePace = totalDistance / totalTime;

  const summary = `Total Activities,${distances.length}\nTotal Distance (km),${totalDistance.toFixed(2)}\nTotal Time (min),${totalTime}\nAverage Pace (km/min),${averagePace.toFixed(4)}`;

  const blob = new Blob([summary], { type: 'text/csv' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'summary.csv';
  link.textContent = '📥 Download Summary CSV';
  link.style.display = 'block';
  link.style.margin = '20px auto';
  link.style.fontSize = '18px';
  document.body.appendChild(link);
}

loadCSV();
