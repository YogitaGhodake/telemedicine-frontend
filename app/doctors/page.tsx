"use client";

import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { getAllDoctors, updateDoctorAvailability, Doctor } from '@/lib/services/doctorService';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Search, Star, Users } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'online' | 'offline'>('all');

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const data = await getAllDoctors();
        setDoctors(data);
        setFilteredDoctors(data);
      } catch (error) {
        console.error('Error fetching doctors:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  useEffect(() => {
    // Apply filters and search
    let result = [...doctors];
    
    // Apply status filter
    if (filter === 'online') {
      result = result.filter(doctor => doctor.online);
    } else if (filter === 'offline') {
      result = result.filter(doctor => !doctor.online);
    }
    
    // Apply search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        doctor => 
          doctor.name.toLowerCase().includes(query) || 
          doctor.specialty.toLowerCase().includes(query)
      );
    }
    
    setFilteredDoctors(result);
  }, [doctors, filter, searchQuery]);

  const handleAvailabilityToggle = async (doctor: Doctor) => {
    try {
      const updatedDoctor = await updateDoctorAvailability(doctor.id, !doctor.online);
      
      // Update the doctors list with the updated doctor
      setDoctors(doctors.map(d => 
        d.id === doctor.id ? { ...d, online: !d.online } : d
      ));
    } catch (error) {
      console.error('Error updating doctor availability:', error);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Doctors</h1>
          <Button>Add New Doctor</Button>
        </div>
        
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search doctors..."
              className="pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="flex gap-2">
            <Button 
              variant={filter === 'all' ? 'default' : 'outline'} 
              onClick={() => setFilter('all')}
            >
              All
            </Button>
            <Button 
              variant={filter === 'online' ? 'default' : 'outline'} 
              onClick={() => setFilter('online')}
            >
              Online
            </Button>
            <Button 
              variant={filter === 'offline' ? 'default' : 'outline'} 
              onClick={() => setFilter('offline')}
            >
              Offline
            </Button>
          </div>
        </div>
        
        {/* Doctors List */}
        <Card>
          <CardHeader>
            <CardTitle>Doctor Management</CardTitle>
            <CardDescription>
              View and manage all doctors in the system
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <Skeleton className="h-12 w-12 rounded-full" />
                      <div>
                        <Skeleton className="h-4 w-32 mb-2" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                    </div>
                    <Skeleton className="h-6 w-12" />
                  </div>
                ))}
              </div>
            ) : filteredDoctors.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                No doctors found matching your criteria.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredDoctors.map((doctor) => (
                  <div 
                    key={doctor.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex items-center space-x-4">
                      <Avatar className="h-12 w-12">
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
                        <div className="flex items-center mt-1">
                          <Star className="h-3 w-3 fill-primary text-primary mr-1" />
                          <span className="text-xs">{doctor.rating}</span>
                          <span className="mx-2 text-muted-foreground text-xs">•</span>
                          <Users className="h-3 w-3 mr-1 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">{doctor.patients} patients</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 mt-4 sm:mt-0">
                      <Label htmlFor={`availability-${doctor.id}`} className="text-sm">
                        Availability
                      </Label>
                      <Switch
                        id={`availability-${doctor.id}`}
                        checked={doctor.online}
                        onCheckedChange={() => handleAvailabilityToggle(doctor)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
