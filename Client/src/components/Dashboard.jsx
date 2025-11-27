// src/pages/Dashboard.jsx
import React, { useEffect, useState } from 'react';
import { getDailyIntake, getFlowEfficiency, getTodayAnalytics } from '../api';
import AnalyticsChart from '../components/AnalyticsChart';

const StatCard = ({ title, value, change, trend, color, icon }) => {
  const getTrendColor = () => {
    if (trend === 'up') return 'text-green-600 bg-green-50';
    if (trend === 'down') return 'text-red-600 bg-red-50';
    return 'text-gray-600 bg-gray-50';
  };

  const getTrendIcon = () => {
    if (trend === 'up') return '↗️';
    if (trend === 'down') return '↘️';
    return '➡️';
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all duration-300 hover-lift">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mb-2">{value}</p>
          <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getTrendColor()}`}>
            <span className="mr-1">{getTrendIcon()}</span>
            <span>{change}</span>
          </div>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color} shadow-sm`}>
          <span className="text-white text-lg">{icon}</span>
        </div>
      </div>
    </div>
  );
};

const LoadingSkeleton = () => (
  <div className="space-y-6">
    {/* Stats Loading */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {[1, 2, 3].map((i) => (
        <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
            <div className="h-8 bg-gray-200 rounded w-3/4 mb-3"></div>
            <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          </div>
        </div>
      ))}
    </div>
    
    {/* Charts Loading */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {[1, 2].map((i) => (
        <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-1/3 mb-6"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default function Dashboard() {
  const [daily, setDaily] = useState([]);
  const [flow, setFlow] = useState({ per_day: [], pctWithin30: 0 });
  const [today, setToday] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [dailyData, flowData, todayData] = await Promise.all([
          getDailyIntake().catch(() => []),
          getFlowEfficiency().catch(() => ({ per_day: [], pctWithin30: 0 })),
          getTodayAnalytics().catch(() => null)
        ]);
        
        setDaily(dailyData || []);
        setFlow(flowData || { per_day: [], pctWithin30: 0 });
        setToday(todayData || null);
        setLastUpdated(new Date());
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
    
    // Refresh data every 5 minutes
    const interval = setInterval(loadData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const stats = [
    {
      title: "Today's Total Patients",
      value: today?.totals?.total ?? 0,
      change: "+12% from yesterday",
      trend: "up",
      color: "bg-gradient-to-r from-blue-500 to-blue-600",
      icon: "👥"
    },
    {
      title: "Walk-in Visits",
      value: today?.totals?.walkins ?? 0,
      change: "+5% from yesterday",
      trend: "up",
      color: "bg-gradient-to-r from-green-500 to-green-600",
      icon: "🚶"
    },
    {
      title: "Appointments",
      value: today?.totals?.appointments ?? 0,
      change: "+8% from yesterday",
      trend: "up",
      color: "bg-gradient-to-r from-purple-500 to-purple-600",
      icon: "📅"
    }
  ];

  const efficiencyStats = [
    {
      label: "Within 30min",
      value: Math.round((flow.pctWithin30 || 0) * 100),
      color: "bg-green-500",
      target: 85
    },
    {
      label: "30-60min",
      value: Math.round((1 - (flow.pctWithin30 || 0)) * 50),
      color: "bg-yellow-500",
      target: 10
    },
    {
      label: "Over 60min",
      value: Math.round((1 - (flow.pctWithin30 || 0)) * 50),
      color: "bg-red-500",
      target: 5
    }
  ];

  if (loading) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
          <p className="text-gray-600 mt-2">
            Real-time analytics and performance metrics for your practice
          </p>
        </div>
        <div className="flex items-center space-x-4">
          {lastUpdated && (
            <div className="text-sm text-gray-500 bg-gray-100 px-3 py-2 rounded-lg">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </div>
          )}
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors duration-200 font-medium flex items-center space-x-2"
          >
            <span>↻</span>
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, index) => (
          <StatCard
            key={index}
            title={stat.title}
            value={stat.value}
            change={stat.change}
            trend={stat.trend}
            color={stat.color}
            icon={stat.icon}
          />
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Arrivals Chart */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Patient Arrivals Trend</h3>
              <p className="text-sm text-gray-500 mt-1">Last 7 days overview</p>
            </div>
            <div className="flex items-center space-x-2 text-blue-600 font-medium">
              <span>View Report</span>
              <span>→</span>
            </div>
          </div>
          <AnalyticsChart 
            data={daily} 
            dataKeyX="day" 
            dataKeyY="arrivals" 
            color="#3B82F6"
            height={300}
          />
          <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
            <span>Weekly total: {daily.reduce((sum, day) => sum + (day.arrivals || 0), 0)} patients</span>
            <span>Avg: {Math.round(daily.reduce((sum, day) => sum + (day.arrivals || 0), 0) / Math.max(daily.length, 1))} per day</span>
          </div>
        </div>

        {/* Flow Efficiency Chart */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Flow Efficiency</h3>
              <p className="text-sm text-gray-500 mt-1">Patient wait time analysis</p>
            </div>
            <div className="text-green-600 font-medium bg-green-50 px-3 py-1 rounded-full text-sm">
              {Math.round((flow.pctWithin30 || 0) * 100)}% within target
            </div>
          </div>

          {/* Efficiency Progress */}
          <div className="mb-6">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-3">
              <span>Wait Time Distribution</span>
              <span>Target: 85% within 30min</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 flex overflow-hidden">
              {efficiencyStats.map((stat, index) => (
                <div
                  key={index}
                  className={`h-3 ${stat.color} transition-all duration-1000 ease-out`}
                  style={{ width: `${stat.value}%` }}
                  title={`${stat.label}: ${stat.value}%`}
                />
              ))}
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-2">
              {efficiencyStats.map((stat, index) => (
                <div key={index} className="flex items-center">
                  <div className={`w-2 h-2 rounded-full ${stat.color} mr-1`}></div>
                  {stat.label}
                </div>
              ))}
            </div>
          </div>

          <AnalyticsChart 
            data={flow.per_day || []} 
            dataKeyX="day" 
            dataKeyY="avg_wait_minutes" 
            color="#10B981"
            height={200}
          />
          
          <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="font-semibold text-blue-600">
                {Math.round(flow.per_day.reduce((sum, day) => sum + (day.avg_wait_minutes || 0), 0) / Math.max(flow.per_day.length, 1))} min
              </div>
              <div className="text-blue-500">Avg Wait Time</div>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="font-semibold text-green-600">
                {Math.round((flow.pctWithin30 || 0) * 100)}%
              </div>
              <div className="text-green-500">Within 30min</div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button className="p-4 border border-gray-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all duration-200 text-left group">
            <div className="text-2xl mb-2">👥</div>
            <div className="font-medium text-gray-900 group-hover:text-blue-600">Manage Patients</div>
            <div className="text-sm text-gray-500 mt-1">View and edit patient records</div>
          </button>
          <button className="p-4 border border-gray-200 rounded-xl hover:border-green-500 hover:bg-green-50 transition-all duration-200 text-left group">
            <div className="text-2xl mb-2">📋</div>
            <div className="font-medium text-gray-900 group-hover:text-green-600">Check-in Patient</div>
            <div className="text-sm text-gray-500 mt-1">Quick patient registration</div>
          </button>
          <button className="p-4 border border-gray-200 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition-all duration-200 text-left group">
            <div className="text-2xl mb-2">📊</div>
            <div className="font-medium text-gray-900 group-hover:text-purple-600">View Reports</div>
            <div className="text-sm text-gray-500 mt-1">Detailed analytics and insights</div>
          </button>
        </div>
      </div>
    </div>
  );
}