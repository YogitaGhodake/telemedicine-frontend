"use client";

import React from 'react';
import { Session } from '@/lib/services/sessionService';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';
import { Video, Clock } from 'lucide-react';

interface SessionListProps {
  sessions: Session[];
}

export function SessionList({ sessions }: SessionListProps) {
  if (sessions.length === 0) {
    return (
      <div className="text-center py-6 text-muted-foreground">
        No active sessions at the moment.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {sessions.map((session) => {
        const startTime = new Date(session.startTime);
        const duration = formatDistanceToNow(startTime, { addSuffix: false });
        
        return (
          <div 
            key={session.id}
            className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/5 transition-colors"
          >
            <div className="flex items-center space-x-4">
              <div className="bg-primary/10 p-2 rounded-full">
                <Video className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="flex items-center">
                  <h3 className="font-medium">{session.patientName}</h3>
                  <Badge 
                    variant={session.status === 'active' ? "default" : "outline"} 
                    className="ml-2"
                  >
                    {session.status === 'active' ? "Active" : "Completed"}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{session.symptoms}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center text-sm text-muted-foreground">
                <Clock className="h-4 w-4 mr-1" />
                <span>{duration}</span>
              </div>
              
              {session.status === 'active' && (
                <Button size="sm" variant="outline">
                  Join
                </Button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
