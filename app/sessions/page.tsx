"use client";

import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getAllSessions, initiateSession, endSession, Session } from '@/lib/services/sessionService';
import { getAllDoctors, Doctor } from '@/lib/services/doctorService';
import { getAllDevices, Device } from '@/lib/services/deviceService';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Clock, Video, User, Tablet, Search } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';

export default function SessionsPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // New session form state
  const [newSession, setNewSession] = useState({
    doctorId: 0,
    deviceId: '',
    patientName: '',
    symptoms: ''
  });
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sessionsData, doctorsData, devicesData] = await Promise.all([
          getAllSessions(),
          getAllDoctors(),
          getAllDevices()
        ]);
        
        setSessions(sessionsData);
        setDoctors(doctorsData);
        setDevices(devicesData);
      } catch (error) {
        console.error('Error fetching sessions data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleInitiateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const { doctorId, deviceId, patientName, symptoms } = newSession;
      
      if (!doctorId || !deviceId || !patientName || !symptoms) {
        alert('Please fill in all fields');
        return;
      }
      
      const newSessionData = await initiateSession(
        doctorId,
        deviceId,
        patientName,
        symptoms
      );
      
      // Add the new session to the list
      setSessions([...sessions, { 
        ...newSessionData, 
        id: sessions.length + 1, // Mock ID for demo
        startTime: new Date().toISOString(),
        endTime: null,
        status: 'active'
      }]);
      
      // Reset form and close dialog
      setNewSession({
        doctorId: 0,
        deviceId: '',
        patientName: '',
        symptoms: ''
      });
      setIsDialogOpen(false);
    } catch (error) {
      console.error('Error initiating session:', error);
    }
  };

  const handleEndSession = async (sessionId: number) => {
    try {
      await endSession(sessionId);
      
      // Update the session in the list
      setSessions(sessions.map(session => 
        session.id === sessionId 
          ? { ...session, endTime: new Date().toISOString(), status: 'completed' } 
          : session
      ));
    } catch (error) {
      console.error('Error ending session:', error);
    }
  };

  // Filter sessions based on active tab and search query
  const filteredSessions = sessions.filter(session => {
    // Filter by tab
    if (activeTab === 'active' && session.status !== 'active') return false;
    if (activeTab === 'completed' && session.status !== 'completed') return false;
    
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const doctor = doctors.find(d => d.id === session.doctorId);
      const device = devices.find(d => d.id === session.deviceId);
      
      return (
        session.patientName.toLowerCase().includes(query) ||
        (doctor && doctor.name.toLowerCase().includes(query)) ||
        (device && device.name.toLowerCase().includes(query)) ||
        session.symptoms.toLowerCase().includes(query)
      );
    }
    
    return true;
  });

  // Get doctor and device names for a session
  const getDoctorName = (doctorId: number) => {
    const doctor = doctors.find(d => d.id === doctorId);
    return doctor ? doctor.name : 'Unknown Doctor';
  };
  
  const getDeviceName = (deviceId: string) => {
    const device = devices.find(d => d.id === deviceId);
    return device ? device.name : 'Unknown Device';
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Sessions</h1>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>Initiate New Session</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Initiate New Session</DialogTitle>
                <DialogDescription>
                  Connect a patient with a doctor through a pharmacy device
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleInitiateSession} className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="doctor">Select Doctor</Label>
                  <Select 
                    value={newSession.doctorId.toString()} 
                    onValueChange={(value) => setNewSession({...newSession, doctorId: parseInt(value)})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a doctor" />
                    </SelectTrigger>
                    <SelectContent>
                      {doctors
                        .filter(doctor => doctor.online)
                        .map(doctor => (
                          <SelectItem key={doctor.id} value={doctor.id.toString()}>
                            {doctor.name} - {doctor.specialty}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="device">Select Device</Label>
                  <Select 
                    value={newSession.deviceId} 
                    onValueChange={(value) => setNewSession({...newSession, deviceId: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a device" />
                    </SelectTrigger>
                    <SelectContent>
                      {devices
                        .filter(device => device.status === 'online')
                        .map(device => (
                          <SelectItem key={device.id} value={device.id}>
                            {device.name} - {device.location}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="patientName">Patient Name</Label>
                  <Input 
                    id="patientName" 
                    value={newSession.patientName}
                    onChange={(e) => setNewSession({...newSession, patientName: e.target.value})}
                    placeholder="Enter patient name"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="symptoms">Symptoms</Label>
                  <Textarea 
                    id="symptoms" 
                    value={newSession.symptoms}
                    onChange={(e) => setNewSession({...newSession, symptoms: e.target.value})}
                    placeholder="Describe patient symptoms"
                    rows={3}
                  />
                </div>
                
                <DialogFooter>
                  <Button type="submit">Initiate Session</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
        
        {/* Filters and Search */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search sessions..."
              className="pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <Tabs defaultValue="all" className="w-full sm:w-auto" onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="all">All Sessions</TabsTrigger>
              <TabsTrigger value="active">Active</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        
        {/* Sessions List */}
        <Card>
          <CardHeader>
            <CardTitle>Session Management</CardTitle>
            <CardDescription>
              View and manage telemedicine sessions
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-4">
                      <Skeleton className="h-5 w-32" />
                      <Skeleton className="h-6 w-16" />
                    </div>
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-3/4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredSessions.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                No sessions found matching your criteria.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredSessions.map((session) => {
                  const startTime = new Date(session.startTime);
                  const duration = session.endTime 
                    ? formatDistanceToNow(new Date(session.endTime), { addSuffix: false }) 
                    : formatDistanceToNow(startTime, { addSuffix: false });
                  
                  return (
                    <div 
                      key={session.id}
                      className="p-4 border rounded-lg"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4">
                        <div className="flex items-center">
                          <div className={`p-2 rounded-full ${session.status === 'active' ? 'bg-primary/10' : 'bg-muted'}`}>
                            <Video className={`h-5 w-5 ${session.status === 'active' ? 'text-primary' : 'text-muted-foreground'}`} />
                          </div>
                          <div className="ml-3">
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
                        
                        {session.status === 'active' && (
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="mt-2 sm:mt-0"
                            onClick={() => handleEndSession(session.id)}
                          >
                            End Session
                          </Button>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div className="flex items-center">
                          <User className="h-4 w-4 mr-2 text-muted-foreground" />
                          <span className="text-muted-foreground mr-1">Doctor:</span>
                          <span>{getDoctorName(session.doctorId)}</span>
                        </div>
                        
                        <div className="flex items-center">
                          <Tablet className="h-4 w-4 mr-2 text-muted-foreground" />
                          <span className="text-muted-foreground mr-1">Device:</span>
                          <span>{getDeviceName(session.deviceId)}</span>
                        </div>
                        
                        <div className="flex items-center">
                          <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
                          <span className="text-muted-foreground mr-1">
                            {session.status === 'active' ? 'Started:' : 'Duration:'}
                          </span>
                          <span>
                            {session.status === 'active' 
                              ? format(startTime, 'h:mm a')
                              : duration
                            }
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
