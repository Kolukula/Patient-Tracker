// src/components/PatientCard.jsx
import React from 'react';
import { Link } from 'react-router-dom';

export default function PatientCard({ patient }) {
  return (
    <div className="p-6 hover:bg-gray-50 transition-colors duration-200 group">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-lg">
            {patient.first_name?.[0]}{patient.last_name?.[0]}
          </div>
          <div>
            <div className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
              {patient.first_name} {patient.last_name}
            </div>
            <div className="text-sm text-gray-500 flex items-center space-x-4 mt-1">
              <span className="flex items-center">
                📞 {patient.phones}
              </span>
              {patient.dob && (
                <span className="flex items-center">
                  🎂 {new Date(patient.dob).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
            ID: {patient.id}
          </div>
          <Link
            to={`/patients/${patient.id}`}
            state={{ patient }}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 shadow-sm hover:shadow-md font-medium"
          >
            View Details
          </Link>
        </div>
      </div>

      {patient.last_visits && patient.last_visits.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="text-sm text-gray-600 font-medium mb-2">Recent Visits</div>
          <div className="flex flex-wrap gap-2">
            {patient.last_visits.slice(0, 3).map((visit, index) => (
              <span 
                key={visit.id}
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  visit.status === 'completed' 
                    ? 'bg-green-100 text-green-800'
                    : visit.status === 'with_provider'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-blue-100 text-blue-800'
                }`}
              >
                {visit.visit_type} • {visit.status}
              </span>
            ))}
            {patient.last_visits.length > 3 && (
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                +{patient.last_visits.length - 3} more
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}