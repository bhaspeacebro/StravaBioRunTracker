export function renderCalendar(dates) {
  const calendarDiv = document.getElementById('calendar');
  const dateSet = new Set(dates);

  const today = new Date();
  const startDate = new Date(today.getFullYear(), today.getMonth() - 2, 1); // last 2 months

  const calendarGrid = document.createElement('div');
  calendarGrid.style.display = 'grid';
  calendarGrid.style.gridTemplateColumns = 'repeat(7, 1fr)';
  calendarGrid.style.gap = '5px';
  calendarGrid.style.justifyContent = 'center';

  for (let d = new Date(startDate); d <= today; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split('T')[0];
    const cell = document.createElement('div');
    cell.style.width = '30px';
    cell.style.height = '30px';
    cell.style.borderRadius = '4px';
    cell.style.textAlign = 'center';
    cell.style.lineHeight = '30px';
    cell.style.fontSize = '10px';
    cell.style.backgroundColor = dateSet.has(dateStr) ? '#4caf50' : '#ddd';
    cell.title = dateStr;
    cell.textContent = d.getDate();
    calendarGrid.appendChild(cell);
  }

  calendarDiv.appendChild(calendarGrid);
}
