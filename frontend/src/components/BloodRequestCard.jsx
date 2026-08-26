import React from 'react';

const URGENCY_STYLES = {
  low: 'bg-gray-100 text-gray-700',
  medium: 'bg-amber-100 text-amber-800',
  high: 'bg-orange-100 text-orange-800',
  critical: 'bg-red-100 text-red-700 animate-pulse'
};

export default function BloodRequestCard({ request, onBook }) {
  const remaining = Math.max(0, (request.unitsNeeded || 1) - (request.unitsFulfilled || 0));

  return (
    <div className="card flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-gray-400 uppercase tracking-wide">Patient</p>
          <p className="font-semibold text-gray-900">{request.patientName}</p>
        </div>
        <span className={`badge ${URGENCY_STYLES[request.urgency] || 'bg-gray-100'}`}>
          {request.urgency}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-2xl font-black text-brand-600">{request.bloodGroup}</span>
        <span className="text-sm text-gray-500">
          {remaining} of {request.unitsNeeded} unit(s) still needed
        </span>
      </div>

      <div className="text-sm text-gray-600">
        <p>🏥 {request.hospital?.name} {request.hospital?.city ? `· ${request.hospital.city}` : ''}</p>
        <p>📞 {request.contactPhone}</p>
        {request.neededBy && <p>⏰ Needed by {new Date(request.neededBy).toLocaleDateString()}</p>}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-gray-100">
        <span className="text-xs text-gray-400">
          Status: <span className="font-medium text-gray-600">{request.status.replace('_', ' ')}</span>
        </span>
        {onBook && request.status !== 'fulfilled' && request.status !== 'cancelled' && (
          <button className="btn-primary text-xs" onClick={() => onBook(request)}>
            Book a donation
          </button>
        )}
      </div>
    </div>
  );
}
