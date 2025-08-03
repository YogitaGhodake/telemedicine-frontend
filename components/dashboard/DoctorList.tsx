"use client";

import React from 'react';
import { Doctor } from '@/lib/services/doctorService';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Star } from 'lucide-react';

interface DoctorListProps {
  doctors: Doctor[];
}

export function DoctorList({ doctors }: DoctorListProps) {
  if (doctors.length === 0) {
    return (
      <div className="text-center py-6 text-muted-foreground">
        No online doctors available at the moment.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {doctors.map((doctor) => (
        <div 
          key={doctor.id}
          className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/5 transition-colors"
        >
          <div className="flex items-center space-x-4">
            <Avatar>
              <AvatarImage src={doctor.image} alt={doctor.name} />
              <AvatarFallback>{doctor.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center">
                <h3 className="font-medium">{doctor.name}</h3>
                <Badge 
                  variant={doctor.online ? "default" : "outline"} 
                  className="ml-2"
                >
                  {doctor.online ? "Online" : "Offline"}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{doctor.specialty}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <Star className="h-4 w-4 fill-primary text-primary mr-1" />
              <span className="text-sm font-medium">{doctor.rating}</span>
            </div>
            <div className="text-sm text-muted-foreground">
              {doctor.patients} patients
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
