// src/components/Sidebar.jsx
import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

const NavItem = ({ to, children, icon, isCollapsed }) => {
  const loc = useLocation()
  const active = loc.pathname === to
  
  return (
    <Link 
      to={to} 
      className={`
        flex items-center px-4 py-3 rounded-lg transition-all duration-200 group
        ${active 
          ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25' 
          : 'text-gray-700 hover:bg-blue-50 hover:text-blue-600 hover:shadow-md'
        }
        ${isCollapsed ? 'justify-center' : ''}
      `}
    >
      <span className={`text-lg ${isCollapsed ? '' : 'mr-3'}`}>{icon}</span>
      {!isCollapsed && (
        <>
          <span className="font-medium">{children}</span>
          {active && (
            <div className="ml-auto w-2 h-2 bg-white rounded-full"></div>
          )}
        </>
      )}
    </Link>
  )
}

export default function Sidebar(){
  const [isCollapsed, setIsCollapsed] = useState(false)
  
  return (
    <aside className={`
      bg-white shadow-xl h-screen flex flex-col transition-all duration-300
      ${isCollapsed ? 'w-20' : 'w-64'}
    `}>
      {/* Header */}
      <div className="p-6 border-b border-gray-100 flex-shrink-0">
        <div className={`flex items-center justify-between ${isCollapsed ? 'flex-col space-y-2' : 'flex-row'}`}>
          {!isCollapsed && (
            <div className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Inbound Tracker
            </div>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
          >
            {isCollapsed ? '→' : '←'}
          </button>
        </div>
      </div>
      
      {/* Navigation */}
      <nav className="p-4 space-y-2 flex-1 overflow-y-auto">
        <NavItem to="/" icon="📊" isCollapsed={isCollapsed}>Dashboard</NavItem>
        <NavItem to="/patients" icon="👥" isCollapsed={isCollapsed}>Patients</NavItem>
        <NavItem to="/inbound" icon="📋" isCollapsed={isCollapsed}>Today's Inbound</NavItem>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-100 flex-shrink-0">
        <div className={`text-center ${isCollapsed ? 'text-xs' : 'text-sm'} text-gray-500`}>
          {!isCollapsed && (
            <div>Healthcare v1.0</div>
          )}
          <div className="text-xs mt-1">© 2024</div>
        </div>
      </div>
    </aside>
  )
}