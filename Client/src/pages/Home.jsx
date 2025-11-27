// src/pages/Home.jsx
import React, { useEffect, useState } from 'react'
import { getDailyIntake, getFlowEfficiency, getTodayAnalytics } from '../api'
import AnalyticsChart from '../components/AnalyticsChart'

export default function Home(){
  const [daily, setDaily] = useState([])
  const [flow, setFlow] = useState({})
  const [today, setToday] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      try {
        const [dailyData, flowData, todayData] = await Promise.all([
          getDailyIntake().catch(() => []),
          getFlowEfficiency().catch(() => ({})),
          getTodayAnalytics().catch(() => null)
        ])
        setDaily(dailyData)
        setFlow(flowData)
        setToday(todayData)
      } catch (error) {
        console.error('Failed to load dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }
    
    loadData()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  const stats = [
    {
      title: "Today's Total",
      value: today?.totals?.total ?? 0,
      change: "+12%",
      trend: "up",
      color: "bg-gradient-to-r from-blue-500 to-blue-600"
    },
    {
      title: "Walk-ins",
      value: today?.totals?.walkins ?? 0,
      change: "+5%",
      trend: "up",
      color: "bg-gradient-to-r from-green-500 to-green-600"
    },
    {
      title: "Appointments",
      value: today?.totals?.appointments ?? 0,
      change: "+8%",
      trend: "up",
      color: "bg-gradient-to-r from-purple-500 to-purple-600"
    }
  ]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <div className="text-sm text-gray-500">
          {new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                <p className={`text-sm mt-1 ${stat.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                  {stat.change} from yesterday
                </p>
              </div>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
                <span className="text-white text-lg">📈</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Arrivals (Last 7 Days)</h3>
            <div className="text-sm text-blue-600 font-medium">View Report →</div>
          </div>
          <AnalyticsChart 
            data={daily} 
            dataKeyX="day" 
            dataKeyY="arrivals" 
            color="#3B82F6"
          />
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Flow Efficiency</h3>
            <div className="text-sm text-green-600 font-medium">
              {Math.round((flow.pctWithin30 || 0) * 100)}% within 30 min
            </div>
          </div>
          <div className="mb-4">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
              <span>Average Wait Time</span>
              <span>Target: 30min</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-green-500 h-2 rounded-full transition-all duration-1000" 
                style={{ 
                  width: `${Math.min(100, (flow.pctWithin30 || 0) * 100)}%` 
                }}
              ></div>
            </div>
          </div>
          <AnalyticsChart 
            data={flow.per_day || []} 
            dataKeyX="day" 
            dataKeyY="avg_wait_minutes" 
            color="#10B981"
          />
        </div>
      </div>
    </div>
  )
}