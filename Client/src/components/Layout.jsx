// src/components/Layout.jsx
import React from 'react'
import Sidebar from './Sidebar'

export default function Layout({ children }){
  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Fixed Sidebar */}
      <div className="fixed top-0 left-0 h-screen z-50">
        <Sidebar />
      </div>
      
      {/* Main content with sidebar offset */}
      <main className="flex-1 ml-0 lg:ml-64 transition-all duration-300">
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  )
}