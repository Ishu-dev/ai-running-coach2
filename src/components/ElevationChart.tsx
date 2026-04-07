import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface ElevationChartProps {
  data: { elevation: number; distance: number }[];
}

export function ElevationChart({ data }: ElevationChartProps) {
  if (!data || data.length === 0) return null;

  return (
    <div className="w-full h-48 bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mt-4">
      <h3 className="text-sm font-medium text-gray-700 mb-4">Elevation Profile</h3>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorElevation" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis 
            dataKey="distance" 
            type="number" 
            domain={['dataMin', 'dataMax']} 
            tickFormatter={(val) => `${val.toFixed(1)}km`}
            tick={{ fontSize: 12, fill: '#6b7280' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis 
            dataKey="elevation" 
            domain={['dataMin - 10', 'dataMax + 10']} 
            tickFormatter={(val) => `${val.toFixed(0)}m`}
            tick={{ fontSize: 12, fill: '#6b7280' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip 
            formatter={(value: number) => [`${value.toFixed(1)} m`, 'Elevation']}
            labelFormatter={(label: number) => `Distance: ${label.toFixed(2)} km`}
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
          />
          <Area 
            type="monotone" 
            dataKey="elevation" 
            stroke="#3b82f6" 
            strokeWidth={2}
            fillOpacity={1} 
            fill="url(#colorElevation)" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
