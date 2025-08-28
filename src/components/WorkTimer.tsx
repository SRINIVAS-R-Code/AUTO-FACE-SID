import React, { useState, useEffect, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, Pause, Square, Clock, Calendar, Target } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface WorkSession {
  id: string;
  startTime: Date;
  endTime?: Date;
  duration: number; // in seconds
  date: string;
}

interface WorkTimerProps {
  faceDetected: boolean;
  isActive: boolean;
}

const WorkTimer: React.FC<WorkTimerProps> = ({ faceDetected, isActive }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [sessionStart, setSessionStart] = useState<Date | null>(null);
  const [sessions, setSessions] = useState<WorkSession[]>([]);
  const [todayTotal, setTodayTotal] = useState(0);
  const [weekTotal, setWeekTotal] = useState(0);
  
  const { toast } = useToast();

  // Load sessions from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('workSessions');
    if (saved) {
      const parsed = JSON.parse(saved).map((s: any) => ({
        ...s,
        startTime: new Date(s.startTime),
        endTime: s.endTime ? new Date(s.endTime) : undefined,
      }));
      setSessions(parsed);
    }
  }, []);

  // Calculate daily and weekly totals
  useEffect(() => {
    const today = new Date().toDateString();
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    
    const dailyTotal = sessions
      .filter(s => new Date(s.startTime).toDateString() === today)
      .reduce((sum, s) => sum + s.duration, 0);
    
    const weeklyTotal = sessions
      .filter(s => new Date(s.startTime) > weekAgo)
      .reduce((sum, s) => sum + s.duration, 0);
    
    setTodayTotal(dailyTotal);
    setWeekTotal(weeklyTotal);
  }, [sessions]);

  // Save sessions to localStorage
  const saveSessions = useCallback((newSessions: WorkSession[]) => {
    localStorage.setItem('workSessions', JSON.stringify(newSessions));
    setSessions(newSessions);
  }, []);

  // Auto start/stop based on face detection
  useEffect(() => {
    if (!isActive) return;

    if (faceDetected && !isRunning) {
      startTimer();
    } else if (!faceDetected && isRunning) {
      pauseTimer();
    }
  }, [faceDetected, isActive, isRunning]);

  // Timer logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isRunning && sessionStart) {
      interval = setInterval(() => {
        setCurrentTime(Math.floor((Date.now() - sessionStart.getTime()) / 1000));
      }, 1000);
    }
    
    return () => clearInterval(interval);
  }, [isRunning, sessionStart]);

  const startTimer = useCallback(() => {
    if (isRunning) return;
    
    const now = new Date();
    setSessionStart(now);
    setCurrentTime(0);
    setIsRunning(true);
    
    toast({
      title: "Work Session Started",
      description: "Timer is now tracking your work time",
    });
  }, [isRunning, toast]);

  const pauseTimer = useCallback(() => {
    if (!isRunning) return;
    
    setIsRunning(false);
    
    toast({
      title: "Work Session Paused",
      description: "Timer paused - step back into view to resume",
    });
  }, [isRunning, toast]);

  const stopTimer = useCallback(() => {
    if (!sessionStart) return;
    
    const endTime = new Date();
    const duration = Math.floor((endTime.getTime() - sessionStart.getTime()) / 1000);
    
    if (duration > 60) { // Only save sessions longer than 1 minute
      const newSession: WorkSession = {
        id: Date.now().toString(),
        startTime: sessionStart,
        endTime,
        duration,
        date: sessionStart.toDateString(),
      };
      
      saveSessions([...sessions, newSession]);
      
      toast({
        title: "Session Completed",
        description: `Worked for ${formatTime(duration)}`,
      });
    }
    
    setIsRunning(false);
    setCurrentTime(0);
    setSessionStart(null);
  }, [sessionStart, sessions, saveSessions, toast]);

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    } else {
      return `${minutes}m ${secs}s`;
    }
  };

  const formatCompactTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else {
      return `${minutes}m`;
    }
  };

  return (
    <div className="space-y-6">
      {/* Main Timer */}
      <Card className="glass-card p-6 animate-slide-up">
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Clock className={`h-6 w-6 ${isRunning ? 'text-success animate-pulse' : 'text-muted-foreground'}`} />
            <h2 className="text-2xl font-bold">Work Timer</h2>
          </div>
          
          <div className={`text-6xl font-mono font-bold transition-colors ${
            isRunning ? 'text-success' : 'text-muted-foreground'
          }`}>
            {formatTime(currentTime)}
          </div>
          
          <div className="flex justify-center gap-2">
            <Button
              onClick={startTimer}
              disabled={isRunning || !isActive}
              variant="default"
              className="bg-gradient-success hover:opacity-90"
            >
              <Play className="h-4 w-4 mr-2" />
              Start
            </Button>
            
            <Button
              onClick={pauseTimer}
              disabled={!isRunning}
              variant="secondary"
            >
              <Pause className="h-4 w-4 mr-2" />
              Pause
            </Button>
            
            <Button
              onClick={stopTimer}  
              disabled={!sessionStart}
              variant="destructive"
              className="bg-danger hover:bg-danger/90"
            >
              <Square className="h-4 w-4 mr-2" />
              Stop
            </Button>
          </div>

          <div className="text-sm text-muted-foreground">
            {isActive ? (
              faceDetected ? (
                <span className="text-success">✓ Auto-tracking enabled - Present</span>
              ) : (
                <span className="text-warning">⚠ Auto-tracking enabled - Away</span>
              )
            ) : (
              "Enable camera for automatic face detection"
            )}
          </div>
        </div>
      </Card>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="glass-card p-4 animate-slide-up">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-primary rounded-lg">
              <Calendar className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Today</p>
              <p className="text-2xl font-bold">{formatCompactTime(todayTotal + currentTime)}</p>
            </div>
          </div>
        </Card>

        <Card className="glass-card p-4 animate-slide-up">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-success rounded-lg">
              <Target className="h-5 w-5 text-success-foreground" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">This Week</p>
              <p className="text-2xl font-bold">{formatCompactTime(weekTotal + currentTime)}</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default WorkTimer;