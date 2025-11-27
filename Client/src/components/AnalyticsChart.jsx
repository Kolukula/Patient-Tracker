// // src/components/AnalyticsChart.jsx
// import React from 'react'
// import { 
//   ResponsiveContainer, 
//   LineChart, 
//   Line, 
//   XAxis, 
//   YAxis, 
//   Tooltip, 
//   CartesianGrid, 
//   Area,
//   BarChart,
//   Bar,
//   Legend
// } from 'recharts'

// const CustomTooltip = ({ active, payload, label, dataKeyY }) => {
//   if (active && payload && payload.length) {
//     return (
//       <div className="bg-white p-4 shadow-xl border border-gray-200 rounded-lg backdrop-blur-sm bg-opacity-95">
//         <p className="font-semibold text-gray-900 mb-2">{label}</p>
//         {payload.map((entry, index) => (
//           <div key={index} className="flex items-center space-x-2 text-sm">
//             <div 
//               className="w-3 h-3 rounded-full" 
//               style={{ backgroundColor: entry.color }}
//             ></div>
//             <span className="text-gray-600 capitalize">
//               {dataKeyY === 'arrivals' ? 'Patients' : 
//                dataKeyY === 'avg_wait_minutes' ? 'Wait Time' : 
//                entry.dataKey}:
//             </span>
//             <span className="font-semibold" style={{ color: entry.color }}>
//               {entry.value} {dataKeyY === 'avg_wait_minutes' ? 'min' : ''}
//             </span>
//           </div>
//         ))}
//       </div>
//     )
//   }
//   return null
// }

// const CustomizedDot = (props) => {
//   const { cx, cy, stroke, payload, value } = props;

//   if (value > 0) {
//     return (
//       <svg x={cx - 8} y={cy - 8} width={16} height={16} fill="currentColor" viewBox="0 0 16 16">
//         <circle cx="8" cy="8" r="6" fill={stroke} stroke="#fff" strokeWidth="2"/>
//       </svg>
//     );
//   }
//   return null;
// };

// export default function AnalyticsChart({ 
//   data = [], 
//   dataKeyX = 'day', 
//   dataKeyY = 'arrivals',
//   color = '#3B82F6',
//   height = 300,
//   type = 'line'
// }) {
//   // Process data for better visualization
//   const processedData = data.map(r => ({ 
//     ...r, 
//     [dataKeyX]: r.day ? 
//       new Date(r.day).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 
//       r[dataKeyX]
//   }));

//   const gradientId = `colorGradient-${dataKeyY}`;
  
//   // Chart configuration based on data type
//   const chartConfig = {
//     arrivals: {
//       gradient: {
//         start: { offset: 0.1, color: color, opacity: 0.3 },
//         end: { offset: 0.9, color: color, opacity: 0 }
//       },
//       stroke: color,
//       domain: [0, 'auto']
//     },
//     avg_wait_minutes: {
//       gradient: {
//         start: { offset: 0.1, color: '#10B981', opacity: 0.3 },
//         end: { offset: 0.9, color: '#10B981', opacity: 0 }
//       },
//       stroke: '#10B981',
//       domain: [0, 'auto']
//     }
//   };

//   const config = chartConfig[dataKeyY] || chartConfig.arrivals;

//   return (
//     <div style={{ width: '100%', height }} className="mt-2">
//       <ResponsiveContainer>
//         {type === 'bar' ? (
//           <BarChart data={processedData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
//             <defs>
//               <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
//                 <stop offset="0%" stopColor={config.stroke} stopOpacity={0.8}/>
//                 <stop offset="100%" stopColor={config.stroke} stopOpacity={0.2}/>
//               </linearGradient>
//             </defs>
//             <CartesianGrid 
//               strokeDasharray="3 3" 
//               stroke="#f3f4f6" 
//               vertical={false} 
//               strokeOpacity={0.5}
//             />
//             <XAxis 
//               dataKey={dataKeyX} 
//               axisLine={false}
//               tickLine={false}
//               tick={{ fill: '#6b7280', fontSize: 12 }}
//               tickMargin={10}
//             />
//             <YAxis 
//               axisLine={false}
//               tickLine={false}
//               tick={{ fill: '#6b7280', fontSize: 12 }}
//               tickMargin={10}
//               domain={config.domain}
//             />
//             <Tooltip 
//               content={<CustomTooltip dataKeyY={dataKeyY} />}
//               cursor={{ fill: 'transparent' }}
//             />
//             <Bar 
//               dataKey={dataKeyY}
//               fill={`url(#${gradientId})`}
//               radius={[4, 4, 0, 0]}
//               animationDuration={1000}
//             />
//           </BarChart>
//         ) : (
//           <LineChart data={processedData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
//             <defs>
//               <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
//                 <stop offset={config.gradient.start.offset} stopColor={config.stroke} stopOpacity={config.gradient.start.opacity}/>
//                 <stop offset={config.gradient.end.offset} stopColor={config.stroke} stopOpacity={config.gradient.end.opacity}/>
//               </linearGradient>
//             </defs>
//             <CartesianGrid 
//               strokeDasharray="3 3" 
//               stroke="#f3f4f6" 
//               vertical={false} 
//               strokeOpacity={0.5}
//             />
//             <XAxis 
//               dataKey={dataKeyX} 
//               axisLine={false}
//               tickLine={false}
//               tick={{ fill: '#6b7280', fontSize: 12 }}
//               tickMargin={10}
//             />
//             <YAxis 
//               axisLine={false}
//               tickLine={false}
//               tick={{ fill: '#6b7280', fontSize: 12 }}
//               tickMargin={10}
//               domain={config.domain}
//             />
//             <Tooltip 
//               content={<CustomTooltip dataKeyY={dataKeyY} />}
//               cursor={{ stroke: config.stroke, strokeWidth: 1, strokeDasharray: '5 5' }}
//             />
//             <Area 
//               type="monotone" 
//               dataKey={dataKeyY} 
//               stroke={config.stroke}
//               fill={`url(#${gradientId})`}
//               strokeWidth={3}
//               dot={<CustomizedDot />}
//               activeDot={{ 
//                 r: 6, 
//                 fill: config.stroke, 
//                 stroke: '#fff', 
//                 strokeWidth: 2,
//                 style: { filter: 'drop-shadow(0px 2px 4px rgba(0,0,0,0.2))' }
//               }}
//               animationDuration={1000}
//             />
//           </LineChart>
//         )}
//       </ResponsiveContainer>
      
//       {/* Chart Summary */}
//       {data.length > 0 && (
//         <div className="flex items-center justify-between mt-4 text-sm text-gray-500">
//           <div className="flex items-center space-x-2">
//             <div className="w-3 h-3 rounded-full" style={{ backgroundColor: config.stroke }}></div>
//             <span className="capitalize">
//               {dataKeyY === 'arrivals' ? 'Patient Arrivals' : 
//                dataKeyY === 'avg_wait_minutes' ? 'Average Wait Time' : 
//                dataKeyY.replace('_', ' ')}
//             </span>
//           </div>
//           <div className="text-right">
//             Total: {data.reduce((sum, item) => sum + (item[dataKeyY] || 0), 0)}
//             {dataKeyY === 'avg_wait_minutes' ? ' min' : ''}
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// src/components/AnalyticsChart.jsx
import React from 'react'
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid,
  Area
} from 'recharts'

const CustomTooltip = ({ active, payload, label, dataKeyY }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 shadow-xl border border-gray-200 rounded-lg backdrop-blur-sm bg-opacity-95">
        <p className="font-semibold text-gray-900 mb-2">{label}</p>
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center space-x-2 text-sm">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: entry.color }}
            ></div>
            <span className="text-gray-600 capitalize">
              {dataKeyY === 'arrivals' ? 'Patients' : 
               dataKeyY === 'avg_wait_minutes' ? 'Wait Time' : 
               entry.dataKey}:
            </span>
            <span className="font-semibold" style={{ color: entry.color }}>
              {entry.value} {dataKeyY === 'avg_wait_minutes' ? 'min' : ''}
            </span>
          </div>
        ))}
      </div>
    )
  }
  return null
}

const CustomizedDot = (props) => {
  const { cx, cy, stroke, value } = props;

  if (value > 0) {
    return (
      <svg x={cx - 6} y={cy - 6} width={12} height={12} fill="currentColor" viewBox="0 0 16 16">
        <circle cx="8" cy="8" r="4" fill={stroke} stroke="#fff" strokeWidth="2"/>
      </svg>
    );
  }
  return null;
};

export default function AnalyticsChart({ 
  data = [], 
  dataKeyX = 'day', 
  dataKeyY = 'arrivals',
  color = '#3B82F6',
  height = 300
}) {
  // Process data for better visualization
  const processedData = data.map(r => ({ 
    ...r, 
    [dataKeyX]: r.day ? 
      new Date(r.day).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 
      r[dataKeyX]
  }));

  const gradientId = `colorGradient-${dataKeyY}`;
  
  const chartConfig = {
    arrivals: {
      gradient: {
        start: { offset: 0.1, color: color, opacity: 0.3 },
        end: { offset: 0.9, color: color, opacity: 0 }
      },
      stroke: color,
      domain: [0, 'auto']
    },
    avg_wait_minutes: {
      gradient: {
        start: { offset: 0.1, color: '#10B981', opacity: 0.3 },
        end: { offset: 0.9, color: '#10B981', opacity: 0 }
      },
      stroke: '#10B981',
      domain: [0, 'auto']
    }
  };

  const config = chartConfig[dataKeyY] || chartConfig.arrivals;

  return (
    <div style={{ width: '100%', height }} className="mt-2">
      <ResponsiveContainer>
        <LineChart 
          data={processedData} 
          margin={{ top: 10, right: 30, left: 20, bottom: 10 }}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop 
                offset={config.gradient.start.offset} 
                stopColor={config.stroke} 
                stopOpacity={config.gradient.start.opacity}
              />
              <stop 
                offset={config.gradient.end.offset} 
                stopColor={config.stroke} 
                stopOpacity={config.gradient.end.opacity}
              />
            </linearGradient>
          </defs>
          
          {/* REMOVED CartesianGrid to eliminate grid lines */}
          
          <XAxis 
            dataKey={dataKeyX} 
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#6b7280', fontSize: 12 }}
            tickMargin={10}
          />
          <YAxis 
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#6b7280', fontSize: 12 }}
            tickMargin={10}
            domain={config.domain}
          />
          
          <Tooltip 
            content={<CustomTooltip dataKeyY={dataKeyY} />}
            cursor={{ 
              stroke: config.stroke, 
              strokeWidth: 1, 
              strokeDasharray: '5 5',
              strokeOpacity: 0.3 
            }}
          />
          
          <Area 
            type="monotone" 
            dataKey={dataKeyY} 
            stroke={config.stroke}
            fill={`url(#${gradientId})`}
            strokeWidth={3}
            dot={<CustomizedDot />}
            activeDot={{ 
              r: 6, 
              fill: config.stroke, 
              stroke: '#fff', 
              strokeWidth: 2,
              style: { filter: 'drop-shadow(0px 2px 4px rgba(0,0,0,0.2))' }
            }}
            animationDuration={1000}
          />
        </LineChart>
      </ResponsiveContainer>
      
      {/* Chart Summary */}
      {data.length > 0 && (
        <div className="flex items-center justify-between mt-4 text-sm text-gray-500">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: config.stroke }}></div>
            <span className="capitalize">
              {dataKeyY === 'arrivals' ? 'Patient Arrivals' : 
               dataKeyY === 'avg_wait_minutes' ? 'Average Wait Time' : 
               dataKeyY.replace('_', ' ')}
            </span>
          </div>
          <div className="text-right">
            Total: {data.reduce((sum, item) => sum + (item[dataKeyY] || 0), 0)}
            {dataKeyY === 'avg_wait_minutes' ? ' min' : ''}
          </div>
        </div>
      )}
    </div>
  );
}