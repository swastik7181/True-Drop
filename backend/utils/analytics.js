/**
 * TRUE DROP - Predictive analytics utilities.
 *
 * Provides a lightweight demand-forecasting model built on simple linear
 * regression over historical request volume, plus supporting aggregate
 * statistics. This avoids any heavy ML dependency while still giving a
 * genuine, explainable forecast suitable for a dashboard.
 */

/** Group requests into day buckets and count units needed per day */
function bucketByDay(requests) {
  const buckets = {};
  requests.forEach((r) => {
    const day = new Date(r.createdAt).toISOString().slice(0, 10);
    buckets[day] = (buckets[day] || 0) + (r.unitsNeeded || 1);
  });
  return buckets;
}

/** Ordinary least squares linear regression: returns {slope, intercept} */
function linearRegression(points) {
  const n = points.length;
  if (n === 0) return { slope: 0, intercept: 0 };
  const sumX = points.reduce((s, p) => s + p.x, 0);
  const sumY = points.reduce((s, p) => s + p.y, 0);
  const sumXY = points.reduce((s, p) => s + p.x * p.y, 0);
  const sumXX = points.reduce((s, p) => s + p.x * p.x, 0);
  const denom = n * sumXX - sumX * sumX;
  if (denom === 0) return { slope: 0, intercept: sumY / n };
  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;
  return { slope, intercept };
}

/**
 * Forecast demand for the next `horizonDays` based on the last `historyDays`
 * of blood requests.
 */
function forecastDemand(requests, { historyDays = 30, horizonDays = 7 } = {}) {
  const cutoff = Date.now() - historyDays * 86400000;
  const recent = requests.filter((r) => new Date(r.createdAt).getTime() >= cutoff);
  const buckets = bucketByDay(recent);

  const days = Object.keys(buckets).sort();
  const points = days.map((day, idx) => ({ x: idx, y: buckets[day] }));
  const { slope, intercept } = linearRegression(points);

  const forecast = [];
  const lastIndex = points.length ? points[points.length - 1].x : 0;
  const lastDate = days.length ? new Date(days[days.length - 1]) : new Date();

  for (let i = 1; i <= horizonDays; i++) {
    const x = lastIndex + i;
    const predicted = Math.max(0, Math.round(slope * x + intercept));
    const date = new Date(lastDate);
    date.setDate(date.getDate() + i);
    forecast.push({ date: date.toISOString().slice(0, 10), predictedUnits: predicted });
  }

  const trend = slope > 0.1 ? 'rising' : slope < -0.1 ? 'falling' : 'stable';

  return {
    historyDays,
    horizonDays,
    dailyHistory: days.map((day) => ({ date: day, units: buckets[day] })),
    forecast,
    trend,
    slopePerDay: Math.round(slope * 100) / 100
  };
}

/** Breakdown of open request demand by blood group */
function demandByBloodGroup(requests) {
  const groups = {};
  requests
    .filter((r) => r.status === 'open' || r.status === 'partially_fulfilled')
    .forEach((r) => {
      const remaining = (r.unitsNeeded || 1) - (r.unitsFulfilled || 0);
      groups[r.bloodGroup] = (groups[r.bloodGroup] || 0) + Math.max(0, remaining);
    });
  return groups;
}

/** Donor supply availability by blood group */
function supplyByBloodGroup(donors) {
  const groups = {};
  donors
    .filter((d) => d.isDonor && d.isAvailable)
    .forEach((d) => {
      groups[d.bloodGroup] = (groups[d.bloodGroup] || 0) + 1;
    });
  return groups;
}

module.exports = { bucketByDay, linearRegression, forecastDemand, demandByBloodGroup, supplyByBloodGroup };
