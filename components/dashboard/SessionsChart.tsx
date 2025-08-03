"use client";

import React from 'react';
import { Card } from '@/components/ui/card';

export function SessionsChart() {
  // This is a simplified mock chart component
  // In a real application, you would use a library like recharts, chart.js, or d3.js
  
  // Mock data for the chart
  const data = [
    { day: 'Mon', sessions: 12 },
    { day: 'Tue', sessions: 18 },
    { day: 'Wed', sessions: 15 },
    { day: 'Thu', sessions: 22 },
    { day: 'Fri', sessions: 26 },
    { day: 'Sat', sessions: 17 },
    { day: 'Sun', sessions: 9 },
  ];
  
  // Find the maximum value for scaling
  const maxSessions = Math.max(...data.map(d => d.sessions));
  
  return (
    <div className="w-full h-[200px] flex flex-col">
      {/* Chart title and legend */}
      <div className="flex justify-between items-center mb-2">
        <div className="text-sm font-medium">Sessions per day</div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center">
            <div className="w-3 h-3 rounded-full bg-primary mr-1"></div>
            <span className="text-xs text-muted-foreground">Sessions</span>
          </div>
        </div>
      </div>
      
      {/* Chart bars */}
      <div className="flex-1 flex items-end space-x-2">
        {data.map((item) => {
          const height = `${(item.sessions / maxSessions) * 100}%`;
          
          return (
            <div key={item.day} className="flex-1 flex flex-col items-center justify-end">
              <div 
                className="w-full bg-primary rounded-t-sm transition-all duration-500 ease-in-out hover:opacity-80"
                style={{ height }}
                title={`${item.sessions} sessions`}
              ></div>
              <div className="text-xs mt-1 text-muted-foreground">{item.day}</div>
            </div>
          );
        })}
      </div>
      
      {/* Y-axis labels */}
      <div className="absolute left-0 top-0 h-full flex flex-col justify-between pointer-events-none opacity-0">
        <div className="text-xs text-muted-foreground">{maxSessions}</div>
        <div className="text-xs text-muted-foreground">0</div>
      </div>
    </div>
  );
}
