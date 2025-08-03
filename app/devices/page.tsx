"use client";

import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getAllDevices, registerDevice, updateDeviceStatus, Device, GpsCoordinates } from '@/lib/services/deviceService';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, MapPin, Clock, Tablet } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { MapMock } from '@/components/dashboard/MapMock';
import { Switch } from '@/components/ui/switch';

export default function DevicesPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [filteredDevices, setFilteredDevices] = useState<Device[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'online' | 'offline'>('all');
  
  // New device form state
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newDevice, setNewDevice] = useState({
    name: '',
    location: '',
    lat: 28.6139,
    lng: 77.2090
  });

  useEffect(() => {
    const fetchDevices = async () => {
      try {
        const data = await getAllDevices();
        setDevices(data);
        setFilteredDevices(data);
      } catch (error) {
        console.error('Error fetching devices:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDevices();
  }, []);

  useEffect(() => {
    // Apply filters and search
    let result = [...devices];
    
    // Apply status filter
    if (filter === 'online') {
      result = result.filter(device => device.status === 'online');
    } else if (filter === 'offline') {
      result = result.filter(device => device.status === 'offline');
    }
    
    // Apply search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        device => 
          device.name.toLowerCase().includes(query) || 
          device.location.toLowerCase().includes(query) ||
          device.id.toLowerCase().includes(query)
      );
    }
    
    setFilteredDevices(result);
  }, [devices, filter, searchQuery]);

  const handleRegisterDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const { name, location, lat, lng } = newDevice;
      
      if (!name || !location) {
        alert('Please fill in all required fields');
        return;
      }
      
      const gps: GpsCoordinates = { lat, lng };
      const registeredDevice = await registerDevice(name, location, gps);
      
      // Add the new device to the list
      setDevices([...devices, { 
        ...registeredDevice, 
        id: `pharma${devices.length + 1}`.padStart(3, '0'), // Mock ID for demo
        status: 'online',
        lastPing: new Date().toISOString()
      }]);
      
      // Reset form and close dialog
      setNewDevice({
        name: '',
        location: '',
        lat: 28.6139,
        lng: 77.2090
      });
      setIsDialogOpen(false);
    } catch (error) {
      console.error('Error registering device:', error);
    }
  };

  const handleStatusToggle = async (device: Device) => {
    try {
      const newStatus = device.status === 'online' ? 'offline' : 'online';
      await updateDeviceStatus(device.id, newStatus);
      
      // Update the devices list with the updated device
      setDevices(devices.map(d => 
        d.id === device.id ? { 
          ...d, 
          status: newStatus,
          lastPing: newStatus === 'online' ? new Date().toISOString() : d.lastPing
        } : d
      ));
    } catch (error) {
      console.error('Error updating device status:', error);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Devices</h1>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>Register New Device</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Register New Device</DialogTitle>
                <DialogDescription>
                  Add a new pharmacy device to the telemedicine network
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleRegisterDevice} className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Device Name</Label>
                  <Input 
                    id="name" 
                    value={newDevice.name}
                    onChange={(e) => setNewDevice({...newDevice, name: e.target.value})}
                    placeholder="Enter device name"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input 
                    id="location" 
                    value={newDevice.location}
                    onChange={(e) => setNewDevice({...newDevice, location: e.target.value})}
                    placeholder="Enter device location"
                    required
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="lat">Latitude</Label>
                    <Input 
                      id="lat" 
                      type="number"
                      step="0.0001"
                      value={newDevice.lat}
                      onChange={(e) => setNewDevice({...newDevice, lat: parseFloat(e.target.value)})}
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="lng">Longitude</Label>
                    <Input 
                      id="lng" 
                      type="number"
                      step="0.0001"
                      value={newDevice.lng}
                      onChange={(e) => setNewDevice({...newDevice, lng: parseFloat(e.target.value)})}
                      required
                    />
                  </div>
                </div>
                
                <DialogFooter>
                  <Button type="submit">Register Device</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
        
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search devices..."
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
        
        {/* Map View */}
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>Device Locations</CardTitle>
            <CardDescription>
              Geographic distribution of pharmacy devices
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="aspect-video bg-muted/20 flex items-center justify-center">
                <Skeleton className="h-[300px] w-full" />
              </div>
            ) : (
              <MapMock devices={filteredDevices} />
            )}
          </CardContent>
        </Card>
        
        {/* Devices List */}
        <Card>
          <CardHeader>
            <CardTitle>Device Management</CardTitle>
            <CardDescription>
              View and manage all pharmacy devices in the system
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div>
                        <Skeleton className="h-4 w-32 mb-2" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                    </div>
                    <Skeleton className="h-6 w-12" />
                  </div>
                ))}
              </div>
            ) : filteredDevices.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                No devices found matching your criteria.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredDevices.map((device) => {
                  const lastPing = new Date(device.lastPing);
                  const lastPingTime = formatDistanceToNow(lastPing, { addSuffix: true });
                  
                  return (
                    <div 
                      key={device.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="flex items-center space-x-4">
                        <div className={`p-2 rounded-full ${device.status === 'online' ? 'bg-primary/10' : 'bg-muted'}`}>
                          <Tablet className={`h-5 w-5 ${device.status === 'online' ? 'text-primary' : 'text-muted-foreground'}`} />
                        </div>
                        <div>
                          <div className="flex items-center">
                            <h3 className="font-medium">{device.name}</h3>
                            <Badge 
                              variant={device.status === 'online' ? "default" : "outline"} 
                              className="ml-2"
                            >
                              {device.status === 'online' ? "Online" : "Offline"}
                            </Badge>
                          </div>
                          <div className="flex items-center text-sm text-muted-foreground">
                            <MapPin className="h-3 w-3 mr-1" />
                            <span>{device.location}</span>
                          </div>
                          <div className="flex items-center mt-1 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3 mr-1" />
                            <span>Last ping: {lastPingTime}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2 mt-4 sm:mt-0">
                        <Label htmlFor={`status-${device.id}`} className="text-sm">
                          Status
                        </Label>
                        <Switch
                          id={`status-${device.id}`}
                          checked={device.status === 'online'}
                          onCheckedChange={() => handleStatusToggle(device)}
                        />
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
