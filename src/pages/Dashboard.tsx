import { StatsCard } from "@/components/StatsCard";
import { LiveDetection } from "@/components/LiveDetection";
import { 
  Users, 
  Clock, 
  Shield, 
  Activity,
  TrendingUp,
  Eye,
  Database,
  Zap
} from "lucide-react";

export default function Dashboard() {
  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Real-time overview of your face recognition system
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Users"
          value="2,847"
          change={{ value: 12, label: "from last month" }}
          icon={Users}
          trend="up"
          subtitle="Registered in system"
        />
        
        <StatsCard
          title="Today's Detections"
          value="184"
          change={{ value: 8, label: "from yesterday" }}
          icon={Eye}
          trend="up"
          subtitle="Face recognitions"
        />
        
        <StatsCard
          title="Attendance Rate"
          value="94.2%"
          change={{ value: 2.1, label: "this week" }}
          icon={Clock}
          trend="up"
          subtitle="Average attendance"
        />
        
        <StatsCard
          title="Security Alerts"
          value="3"
          change={{ value: -45, label: "from last week" }}
          icon={Shield}
          trend="down"
          subtitle="Unauthorized access"
        />
        
        <StatsCard
          title="System Accuracy"
          value="98.7%"
          change={{ value: 0.3, label: "improvement" }}
          icon={TrendingUp}
          trend="up"
          subtitle="Recognition accuracy"
        />
        
        <StatsCard
          title="Database Size"
          value="12.4GB"
          change={{ value: 15, label: "growth this month" }}
          icon={Database}
          trend="up"
          subtitle="Face data stored"
        />
        
        <StatsCard
          title="Response Time"
          value="0.23s"
          change={{ value: -12, label: "faster than before" }}
          icon={Zap}
          trend="down"
          subtitle="Average detection time"
        />
        
        <StatsCard
          title="System Health"
          value="99.8%"
          change={{ value: 0.1, label: "uptime" }}
          icon={Activity}
          trend="up"
          subtitle="Operational status"
        />
      </div>

      {/* Live Detection Section */}
      <div>
        <h2 className="text-2xl font-semibold tracking-tight mb-4">Live Monitoring</h2>
        <LiveDetection />
      </div>
    </div>
  );
}
