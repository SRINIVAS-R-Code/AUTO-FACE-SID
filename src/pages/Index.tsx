import React, { useState } from 'react';
import WebcamFeed from '@/components/WebcamFeed';
import WorkTimer from '@/components/WorkTimer';
import Analytics from '@/components/Analytics';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Eye, 
  Clock, 
  BarChart3, 
  Brain, 
  Wifi, 
  Shield,
  Cpu,
  HardDrive,
  Battery
} from 'lucide-react';

const Index = () => {
  const [faceDetected, setFaceDetected] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);

  const handleFaceDetection = (detected: boolean) => {
    setFaceDetected(detected);
  };

  const toggleCamera = () => {
    setCameraActive(!cameraActive);
  };

  // System info (simulated for demo)
  const systemInfo = {
    cpu: '45%',
    memory: '62%',
    battery: '89%',
    network: 'Online',
    uptime: '4h 23m',
  };

  return (
    <div className="min-h-screen bg-gradient-dashboard">
      {/* Header */}
      <header className="border-b border-border/50 backdrop-blur-sm bg-card/30 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-primary rounded-lg">
                <Brain className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                  Face Nexus Dashboard
                </h1>
                <p className="text-sm text-muted-foreground">AI-Powered Work Tracking</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Badge variant={faceDetected ? "default" : "secondary"} className={
                faceDetected 
                  ? "bg-success text-success-foreground animate-pulse" 
                  : "bg-secondary text-secondary-foreground"
              }>
                <Eye className="h-3 w-3 mr-1" />
                {faceDetected ? 'Present' : 'Away'}
              </Badge>
              
              <Badge variant={cameraActive ? "default" : "outline"} className={
                cameraActive ? "bg-primary text-primary-foreground" : ""
              }>
                <Shield className="h-3 w-3 mr-1" />
                {cameraActive ? 'Active' : 'Inactive'}
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* System Status Bar */}
        <Card className="glass-card p-4 mb-6 animate-slide-up">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-primary" />
                <span>CPU: {systemInfo.cpu}</span>
              </div>
              <div className="flex items-center gap-2">
                <HardDrive className="h-4 w-4 text-success" />
                <span>Memory: {systemInfo.memory}</span>
              </div>
              <div className="flex items-center gap-2">
                <Battery className="h-4 w-4 text-warning" />
                <span>Battery: {systemInfo.battery}</span>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Wifi className="h-4 w-4 text-success" />
                <span>{systemInfo.network}</span>
              </div>
              <div className="text-muted-foreground">
                Uptime: {systemInfo.uptime}
              </div>
            </div>
          </div>
        </Card>

        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-card/50 backdrop-blur-sm">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <Eye className="h-4 w-4" />
              Live Feed
            </TabsTrigger>
            <TabsTrigger value="timer" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Timer
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-6">
                <WebcamFeed
                  onFaceDetected={handleFaceDetection}
                  isActive={cameraActive}
                  onToggle={toggleCamera}
                />
                
                {/* Quick Stats */}
                <Card className="glass-card p-4 animate-slide-up">
                  <h3 className="text-lg font-semibold mb-3">Session Status</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Face Detection</span>
                      <Badge variant={faceDetected ? "default" : "secondary"} className={
                        faceDetected ? "bg-success text-success-foreground" : ""
                      }>
                        {faceDetected ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Camera Status</span>
                      <Badge variant={cameraActive ? "default" : "outline"}>
                        {cameraActive ? 'Running' : 'Stopped'}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">  
                      <span className="text-muted-foreground">Auto Tracking</span>
                      <Badge variant={cameraActive && faceDetected ? "default" : "secondary"} className={
                        cameraActive && faceDetected ? "bg-success text-success-foreground" : ""
                      }>
                        {cameraActive && faceDetected ? 'Enabled' : 'Disabled'}
                      </Badge>
                    </div>
                  </div>
                </Card>
              </div>
              
              <div>
                <WorkTimer faceDetected={faceDetected} isActive={cameraActive} />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="timer">
            <WorkTimer faceDetected={faceDetected} isActive={cameraActive} />
          </TabsContent>

          <TabsContent value="analytics">
            <Analytics />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Index;