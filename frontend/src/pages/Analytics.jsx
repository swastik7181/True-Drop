import React, { useEffect, useState } from 'react';
import { getAnalytics } from '../services/api';
import StatCard from '../components/StatCard.jsx';

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await getAnalytics();
        setData(res.data);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <p className="max-w-6xl mx-auto px-4 py-10 text-sm text-gray-400">Loading analytics…</p>;
  if (!data) return null;

  const { totals, demand, supply, forecast } = data;
  const maxForecast = Math.max(1, ...forecast.forecast.map((f) => f.predictedUnits));

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-8">
      <h1 className="text-2xl font-bold">Platform Analytics</h1>

      <div className="grid sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard label="Total requests" value={totals.totalRequests} />
        <StatCard label="Open requests" value={totals.openRequests} accent="text-amber-600" />
        <StatCard label="Critical requests" value={totals.criticalRequests} accent="text-red-600" />
        <StatCard label="Fulfilled" value={totals.fulfilledRequests} accent="text-green-600" />
        <StatCard label="Total donors" value={totals.totalDonors} />
        <StatCard label="Available now" value={totals.availableDonors} accent="text-blue-600" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-semibold mb-4">Demand by blood group (open units)</h2>
          <div className="space-y-2">
            {Object.entries(demand).length === 0 && <p className="text-sm text-gray-400">No open demand right now.</p>}
            {Object.entries(demand).map(([group, units]) => (
              <div key={group} className="flex items-center gap-3">
                <span className="w-10 text-sm font-semibold text-brand-600">{group}</span>
                <div className="flex-1 bg-gray-100 rounded-full h-3">
                  <div
                    className="bg-brand-500 h-3 rounded-full"
                    style={{ width: `${Math.min(100, units * 10)}%` }}
                  />
                </div>
                <span className="text-sm text-gray-500 w-8 text-right">{units}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 className="font-semibold mb-4">Donor supply by blood group</h2>
          <div className="space-y-2">
            {Object.entries(supply).length === 0 && <p className="text-sm text-gray-400">No donors registered yet.</p>}
            {Object.entries(supply).map(([group, count]) => (
              <div key={group} className="flex items-center gap-3">
                <span className="w-10 text-sm font-semibold text-blue-600">{group}</span>
                <div className="flex-1 bg-gray-100 rounded-full h-3">
                  <div
                    className="bg-blue-500 h-3 rounded-full"
                    style={{ width: `${Math.min(100, count * 15)}%` }}
                  />
                </div>
                <span className="text-sm text-gray-500 w-8 text-right">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">7-day demand forecast</h2>
          <span className={`badge ${forecast.trend === 'rising' ? 'bg-red-100 text-red-700' : forecast.trend === 'falling' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
            {forecast.trend}
          </span>
        </div>
        <div className="flex items-end gap-3 h-40">
          {forecast.forecast.map((f) => (
            <div key={f.date} className="flex-1 flex flex-col items-center justify-end gap-1">
              <span className="text-xs text-gray-500">{f.predictedUnits}</span>
              <div
                className="w-full bg-brand-400 rounded-t-md"
                style={{ height: `${(f.predictedUnits / maxForecast) * 100}%`, minHeight: '4px' }}
              />
              <span className="text-[10px] text-gray-400">{f.date.slice(5)}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-3">
          Linear-regression forecast based on the last {forecast.historyDays} days of request volume.
        </p>
      </div>
    </div>
  );
}
