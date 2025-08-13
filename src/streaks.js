export function renderStreaks(dates) {
  const streakDiv = document.getElementById('streaks');
  const sortedDates = [...new Set(dates)].sort();

  const dateObjects = sortedDates.map(d => new Date(d));
  let longestStreak = 0;
  let currentStreak = 1;
  let longestGap = 0;
  let currentGap = 0;

  for (let i = 1; i < dateObjects.length; i++) {
    const diff = (dateObjects[i] - dateObjects[i - 1]) / (1000 * 60 * 60 * 24);

    if (diff === 1) {
      currentStreak++;
      longestStreak = Math.max(longestStreak, currentStreak);
      currentGap = 0;
    } else {
      currentStreak = 1;
      currentGap = diff - 1;
      longestGap = Math.max(longestGap, currentGap);
    }
  }

  const summary = document.createElement('div');
  summary.innerHTML = `
    <p>🏃‍♂️ Total Active Days: <strong>${dateObjects.length}</strong></p>
    <p>🔥 Longest Streak: <strong>${longestStreak} days</strong></p>
    <p>😴 Longest Gap: <strong>${Math.floor(longestGap)} days</strong></p>
  `;
  summary.style.fontSize = '16px';
  summary.style.lineHeight = '1.6';
  summary.style.marginTop = '10px';

  streakDiv.appendChild(summary);
}
