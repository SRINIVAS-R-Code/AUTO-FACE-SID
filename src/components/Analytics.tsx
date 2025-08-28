import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { TrendingUp, Clock, Activity, Brain, Calendar, Target, Award } from 'lucide-react';

interface WorkSession {
  id: string;
  startTime: Date;
  endTime?: Date;
  duration: number;
  date: string;
}

const Analytics: React.FC = () => {
  const [sessions, setSessions] = useState<WorkSession[]>([]);
  const [stats, setStats] = useState({
    totalHours: 0,
    avgSessionLength: 0,
    longestSession: 0,
    productiveHours: 0,
    totalSessions: 0,
  });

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

  useEffect(() => {
    if (sessions.length === 0) return;

    const totalDuration = sessions.reduce((sum, s) => sum + s.duration, 0);
    const avgDuration = totalDuration / sessions.length;
    const longestDuration = Math.max(...sessions.map(s => s.duration));
    const productiveThreshold = 25 * 60; // 25 minutes
    const productiveSessions = sessions.filter(s => s.duration >= productiveThreshold);
    const productiveHours = productiveSessions.reduce((sum, s) => sum + s.duration, 0);

    setStats({
      totalHours: totalDuration / 3600,
      avgSessionLength: avgDuration / 60,
      longestSession: longestDuration / 60,
      productiveHours: productiveHours / 3600,
      totalSessions: sessions.length,
    });
  }, [sessions]);

  // Prepare chart data
  const dailyData = () => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date.toDateString();
    });

    return last7Days.map(date => {
      const dayTotal = sessions
        .filter(s => new Date(s.startTime).toDateString() === date)
        .reduce((sum, s) => sum + s.duration, 0);
      
      return {
        date: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
        hours: Math.round((dayTotal / 3600) * 10) / 10,
      };
    });
  };

  const hourlyData = () => {
    const hourCounts = Array(24).fill(0);
    
    sessions.forEach(session => {
      const hour = new Date(session.startTime).getHours();
      hourCounts[hour] += session.duration / 3600;
    });

    return hourCounts.map((hours, index) => ({
      hour: `${index}:00`,
      hours: Math.round(hours * 10) / 10,
    })).filter(d => d.hours > 0);
  };

  const sessionLengthData = () => {
    const buckets = {
      'Short (0-15m)': 0,
      'Medium (15-45m)': 0,
      'Long (45m-2h)': 0,
      'Extended (2h+)': 0,
    };

    sessions.forEach(session => {
      const minutes = session.duration / 60;
      if (minutes < 15) buckets['Short (0-15m)']++;
      else if (minutes < 45) buckets['Medium (15-45m)']++;
      else if (minutes < 120) buckets['Long (45m-2h)']++;
      else buckets['Extended (2h+)']++;
    });

    return Object.entries(buckets).map(([name, value]) => ({ name, value }));
  };

  const formatTime = (hours: number): string => {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

  if (sessions.length === 0) {
    return (
      <Card className="glass-card p-8 text-center animate-slide-up">
        <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">No Data Yet</h3>
        <p className="text-muted-foreground">
          Start using the face detection timer to see your productivity analytics here.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="glass-card p-4 animate-slide-up">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-primary rounded-lg">
              <Clock className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Hours</p>
              <p className="text-xl font-bold">{formatTime(stats.totalHours)}</p>
            </div>
          </div>
        </Card>

        <Card className="glass-card p-4 animate-slide-up">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-success rounded-lg">
              <Target className="h-5 w-5 text-success-foreground" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Avg Session</p>
              <p className="text-xl font-bold">{Math.round(stats.avgSessionLength)}m</p>
            </div>
          </div>
        </Card>

        <Card className="glass-card p-4 animate-slide-up">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-warning/20 rounded-lg">
              <Award className="h-5 w-5 text-warning" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Longest Session</p>
              <p className="text-xl font-bold">{Math.round(stats.longestSession)}m</p>
            </div>
          </div>
        </Card>

        <Card className="glass-card p-4 animate-slide-up">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-500/20 rounded-lg">
              <Brain className="h-5 w-5 text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Productive Hours</p>
              <p className="text-xl font-bold">{formatTime(stats.productiveHours)}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <Tabs defaultValue="daily" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="daily">Daily Trend</TabsTrigger>
          <TabsTrigger value="hourly">Peak Hours</TabsTrigger>
          <TabsTrigger value="sessions">Session Types</TabsTrigger>
        </TabsList>

        <TabsContent value="daily">
          <Card className="glass-card p-6 animate-slide-up">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-semibold">Daily Work Hours (Last 7 Days)</h3>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyData()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="date" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(220 13% 8%)', 
                      border: '1px solid hsl(220 13% 18%)',
                      borderRadius: '8px'
                    }}
                  />
                  <Bar dataKey="hours" fill="url(#primaryGradient)" radius={[4, 4, 0, 0]} />
                  <defs>
                    <linearGradient id="primaryGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3B82F6" />
                      <stop offset="100%" stopColor="#1E40AF" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="hourly">
          <Card className="glass-card p-6 animate-slide-up">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="h-5 w-5 text-success" />
              <h3 className="text-lg font-semibold">Most Productive Hours</h3>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={hourlyData()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="hour" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(220 13% 8%)', 
                      border: '1px solid hsl(220 13% 18%)',
                      borderRadius: '8px'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="hours" 
                    stroke="#10B981" 
                    strokeWidth={3}
                    dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="sessions">
          <Card className="glass-card p-6 animate-slide-up">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="h-5 w-5 text-warning" />
              <h3 className="text-lg font-semibold">Session Distribution</h3>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sessionLengthData()}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    dataKey="value"
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {sessionLengthData().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(220 13% 8%)', 
                      border: '1px solid hsl(220 13% 18%)',
                      borderRadius: '8px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Analytics;