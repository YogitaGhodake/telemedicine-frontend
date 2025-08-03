"use client";

import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getOnlineDoctors } from '@/lib/services/doctorService';
import { getActiveSessions } from '@/lib/services/sessionService';
import { getOnlineDevices } from '@/lib/services/deviceService';
import { Doctor } from '@/lib/services/doctorService';
import { Session } from '@/lib/services/sessionService';
import { Device } from '@/lib/services/deviceService';
import { Users, Video, Tablet } from 'lucide-react';
import { MapMock } from '@/components/dashboard/MapMock';
import { DoctorList } from '@/components/dashboard/DoctorList';
import { SessionList } from '@/components/dashboard/SessionList';
import { Skeleton } from '@/components/ui/skeleton';
import { SessionsChart } from '@/components/dashboard/SessionsChart';

export default function DashboardPage() {
  const [onlineDoctors, setOnlineDoctors] = useState<Doctor[]>([]);
  const [activeSessions, setActiveSessions] = useState<Session[]>([]);
  const [onlineDevices, setOnlineDevices] = useState<Device[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [doctors, sessions, devices] = await Promise.all([
          getOnlineDoctors(),
          getActiveSessions(),
          getOnlineDevices()
        ]);
        
        setOnlineDoctors(doctors);
        setActiveSessions(sessions);
        setOnlineDevices(devices);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        
        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* Online Doctors */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Online Doctors</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className="text-2xl font-bold">{onlineDoctors.length}</div>
              )}
              <p className="text-xs text-muted-foreground">
                {isLoading ? (
                  <Skeleton className="h-4 w-28 mt-1" />
                ) : (
                  `${Math.round((onlineDoctors.length / 5) * 100)}% of total doctors`
                )}
              </p>
            </CardContent>
          </Card>
          
          {/* Active Sessions */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Sessions</CardTitle>
              <Video className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className="text-2xl font-bold">{activeSessions.length}</div>
              )}
              <p className="text-xs text-muted-foreground">
                {isLoading ? (
                  <Skeleton className="h-4 w-28 mt-1" />
                ) : (
                  `${activeSessions.length} patients currently being served`
                )}
              </p>
            </CardContent>
          </Card>
          
          {/* Online Devices */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Online Devices</CardTitle>
              <Tablet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className="text-2xl font-bold">{onlineDevices.length}</div>
              )}
              <p className="text-xs text-muted-foreground">
                {isLoading ? (
                  <Skeleton className="h-4 w-28 mt-1" />
                ) : (
                  `${Math.round((onlineDevices.length / 5) * 100)}% of total devices`
                )}
              </p>
            </CardContent>
          </Card>
        </div>
        
        {/* Main Content */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Map View */}
          <Card className="col-span-2 md:col-span-1">
            <CardHeader>
              <CardTitle>Device Locations</CardTitle>
              <CardDescription>
                Real-time locations of pharmacy devices
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="aspect-video bg-muted/20 flex items-center justify-center">
                  <Skeleton className="h-[200px] w-full" />
                </div>
              ) : (
                <MapMock devices={onlineDevices} />
              )}
            </CardContent>
          </Card>
          
          {/* Sessions Chart */}
          <Card className="col-span-2 md:col-span-1">
            <CardHeader>
              <CardTitle>Sessions Overview</CardTitle>
              <CardDescription>
                Daily session statistics
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-[200px] w-full" />
              ) : (
                <SessionsChart />
              )}
            </CardContent>
          </Card>
          
          {/* Online Doctors List */}
          <Card className="col-span-2">
            <CardHeader>
              <CardTitle>Online Doctors</CardTitle>
              <CardDescription>
                Currently available doctors
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : (
                <DoctorList doctors={onlineDoctors} />
              )}
            </CardContent>
          </Card>
          
          {/* Active Sessions List */}
          <Card className="col-span-2">
            <CardHeader>
              <CardTitle>Active Sessions</CardTitle>
              <CardDescription>
                Currently ongoing patient sessions
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : (
                <SessionList sessions={activeSessions} />
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
