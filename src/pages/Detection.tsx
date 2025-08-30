import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Camera, 
  Upload, 
  Search, 
  Filter,
  Download,
  Eye,
  UserCheck,
  UserX,
  Clock
} from "lucide-react";
import { LiveDetection } from "@/components/LiveDetection";

export default function Detection() {
  const [searchTerm, setSearchTerm] = useState("");
  
  // Mock detection data
  const detections = [
    { id: 1, name: "John Doe", time: "10:24:32 AM", status: "authorized", confidence: 98.5 },
    { id: 2, name: "Jane Smith", time: "10:22:15 AM", status: "authorized", confidence: 96.2 },
    { id: 3, name: "Unknown Person", time: "10:20:45 AM", status: "unauthorized", confidence: 87.3 },
    { id: 4, name: "Robert Johnson", time: "10:18:22 AM", status: "authorized", confidence: 99.1 },
    { id: 5, name: "Emily Davis", time: "10:15:07 AM", status: "authorized", confidence: 94.7 },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Face Detection</h1>
        <p className="text-muted-foreground">
          Monitor and manage real-time face recognition detections
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Live Detection Section */}
          <LiveDetection />
          
          {/* Detection Controls */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Detection Controls</span>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm">
                    <Upload className="mr-2 h-4 w-4" />
                    Upload Image
                  </Button>
                  <Button variant="outline" size="sm">
                    <Download className="mr-2 h-4 w-4" />
                    Export Data
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <Label htmlFor="detection-threshold">Detection Threshold</Label>
                  <Input 
                    id="detection-threshold" 
                    type="range" 
                    min="0" 
                    max="100" 
                    defaultValue="85" 
                    className="mt-2"
                  />
                  <div className="flex justify-between text-sm text-muted-foreground mt-1">
                    <span>0%</span>
                    <span>85%</span>
                    <span>100%</span>
                  </div>
                </div>
                <div className="flex-1">
                  <Label htmlFor="confidence-filter">Confidence Filter</Label>
                  <div className="flex items-center space-x-2 mt-2">
                    <Input 
                      id="confidence-filter"
                      placeholder="Minimum confidence %"
                      type="number"
                      min="0"
                      max="100"
                      defaultValue="80"
                    />
                    <Button variant="outline">
                      <Filter className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Detection History */}
        <div className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Recent Detections</span>
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search detections..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8"
                  />
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {detections.map((detection) => (
                  <div 
                    key={detection.id} 
                    className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="bg-muted rounded-full p-2">
                        {detection.status === "authorized" ? (
                          <UserCheck className="h-5 w-5 text-green-500" />
                        ) : (
                          <UserX className="h-5 w-5 text-destructive" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{detection.name}</p>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Clock className="mr-1 h-3 w-3" />
                          {detection.time}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center">
                        <Eye className="mr-1 h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">{detection.confidence}%</span>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        detection.status === "authorized" 
                          ? "bg-green-100 text-green-800" 
                          : "bg-destructive/10 text-destructive"
                      }`}>
                        {detection.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          
          {/* Detection Stats */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Detection Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-primary/10 rounded-lg text-center">
                  <p className="text-2xl font-bold">247</p>
                  <p className="text-sm text-muted-foreground">Today's Detections</p>
                </div>
                <div className="p-3 bg-green-100 rounded-lg text-center">
                  <p className="text-2xl font-bold text-green-800">238</p>
                  <p className="text-sm text-green-700">Authorized</p>
                </div>
                <div className="p-3 bg-destructive/10 rounded-lg text-center">
                  <p className="text-2xl font-bold text-destructive">9</p>
                  <p className="text-sm text-destructive">Unauthorized</p>
                </div>
                <div className="p-3 bg-muted rounded-lg text-center">
                  <p className="text-2xl font-bold">96.4%</p>
                  <p className="text-sm text-muted-foreground">Accuracy</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
