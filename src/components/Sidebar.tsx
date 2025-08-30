import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { 
  Home, 
  Camera, 
  Users, 
  BarChart3, 
  Calendar, 
  Database, 
  Shield, 
  Settings,
  Menu,
  X
} from "lucide-react";

const navItems = [
  { name: "Dashboard", path: "/", icon: Home },
  { name: "Face Detection", path: "/detection", icon: Camera },
  { name: "User Management", path: "/users", icon: Users },
  { name: "Analytics", path: "/analytics", icon: BarChart3 },
  { name: "Attendance", path: "/attendance", icon: Calendar },
  { name: "Database", path: "/database", icon: Database },
  { name: "Security", path: "/security", icon: Shield },
  { name: "Settings", path: "/settings", icon: Settings },
];

export function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const location = useLocation();

  return (
    <aside className={`${collapsed ? "w-16" : "w-64"} bg-card border-r transition-all duration-300 flex flex-col`}>
      <div className="p-4 border-b flex items-center justify-between">
        {!collapsed && (
          <h1 className="text-xl font-bold text-primary">FaceNexus</h1>
        )}
        <Button variant="ghost" size="icon" onClick={onToggle}>
          {collapsed ? <Menu className="h-5 w-5" /> : <X className="h-5 w-5" />}
        </Button>
      </div>
      
      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-2 px-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <li key={item.path}>
                <Link to={item.path}>
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    className={`w-full justify-start ${collapsed ? "px-2" : ""}`}
                  >
                    <Icon className="h-5 w-5" />
                    {!collapsed && <span className="ml-3">{item.name}</span>}
                  </Button>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
