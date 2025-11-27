// src/components/InboundList.jsx
import React from 'react';

const StatusBadge = ({ status }) => {
  const statusConfig = {
    checked_in: { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: 'Checked In' },
    with_provider: { color: 'bg-blue-100 text-blue-800 border-blue-200', label: 'With Provider' },
    completed: { color: 'bg-green-100 text-green-800 border-green-200', label: 'Completed' },
    cancelled: { color: 'bg-red-100 text-red-800 border-red-200', label: 'Cancelled' }
  };

  const config = statusConfig[status] || statusConfig.checked_in;

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${config.color}`}>
      {config.label}
    </span>
  );
};

const VisitTypeBadge = ({ type }) => {
  const typeConfig = {
    walk_in: { color: 'bg-purple-100 text-purple-800', icon: '🚶', label: 'Walk-in' },
    appointment: { color: 'bg-indigo-100 text-indigo-800', icon: '📅', label: 'Appointment' },
    new_patient: { color: 'bg-cyan-100 text-cyan-800', icon: '🆕', label: 'New Patient' },
    follow_up: { color: 'bg-orange-100 text-orange-800', icon: '🔄', label: 'Follow-up' },
    emergency: { color: 'bg-red-100 text-red-800', icon: '🚨', label: 'Emergency' }
  };

  const config = typeConfig[type] || typeConfig.walk_in;

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.color} flex items-center space-x-1`}>
      <span>{config.icon}</span>
      <span>{config.label}</span>
    </span>
  );
};

export default function InboundList({ rows = [], onStatus }) {
  if (!rows.length) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 text-6xl mb-4">📋</div>
        <div className="text-gray-500 text-lg font-medium">No inbound visits today</div>
        <div className="text-gray-400 text-sm mt-2">
          Check in patients to see them listed here
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {rows.map((visit) => (
        <div
          key={visit.id}
          className="p-6 bg-white border border-gray-200 rounded-2xl hover:shadow-md transition-all duration-200 group"
        >
          <div className="flex items-start justify-between">
            {/* Patient Info */}
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                  {visit.first_name?.[0]}{visit.last_name?.[0]}
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {visit.first_name} {visit.last_name}
                    </h3>
                    <VisitTypeBadge type={visit.visit_type} />
                  </div>
                  <div className="text-sm text-gray-500 mt-1 flex items-center space-x-4">
                    <span className="flex items-center space-x-1">
                      <span>📞</span>
                      <span>{visit.phones}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <span>👤</span>
                      <span>{visit.provider || 'No provider assigned'}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Reason and Metadata */}
              {visit.reason_for_visit && (
                <div className="mb-3">
                  <div className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
                    <span className="font-medium">Reason: </span>
                    {visit.reason_for_visit}
                  </div>
                </div>
              )}

              <div className="flex items-center space-x-4 text-sm text-gray-500">
                <span className="flex items-center space-x-1">
                  <span>🕒</span>
                  <span>Checked in: {new Date(visit.checked_in_at).toLocaleTimeString()}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <span>🔢</span>
                  <span>Version: {visit.version}</span>
                </span>
              </div>
            </div>

            {/* Status and Actions */}
            <div className="flex flex-col items-end space-y-3 ml-6">
              <StatusBadge status={visit.status} />
              
              <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                {visit.status === 'checked_in' && (
                  <button
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium text-sm shadow-sm hover:shadow-md flex items-center space-x-2"
                    onClick={() => onStatus(visit.id, 'with_provider', visit.version)}
                  >
                    <span>👨‍⚕️</span>
                    <span>With Provider</span>
                  </button>
                )}
                
                {(visit.status === 'checked_in' || visit.status === 'with_provider') && (
                  <button
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 font-medium text-sm shadow-sm hover:shadow-md flex items-center space-x-2"
                    onClick={() => onStatus(visit.id, 'completed', visit.version)}
                  >
                    <span>✅</span>
                    <span>Complete</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}