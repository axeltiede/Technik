import { authService } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Calendar, Users, BarChart3, Settings, LogOut, MessageCircle } from "lucide-react";
import { Link, useLocation } from "wouter";

interface SidebarProps {
  user: any;
}

export function Sidebar({ user }: SidebarProps) {
  const [location] = useLocation();
  
  const handleLogout = () => {
    authService.logout();
  };

  const isActive = (path: string) => location === path;

  return (
    <aside className="hidden md:flex md:w-64 md:flex-col">
      <div className="flex flex-col flex-grow bg-card border-r border-border">
        <div className="flex items-center flex-shrink-0 px-4 py-6">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Calendar className="text-primary-foreground w-4 h-4" />
            </div>
            <h1 className="ml-3 text-xl font-semibold text-foreground">TechEvents</h1>
          </div>
        </div>
        
        {/* User Role Indicator */}
        <div className="px-4 pb-4">
          <div className="bg-primary/10 text-primary px-3 py-2 rounded-md text-sm font-medium">
            <Users className="inline w-4 h-4 mr-2" />
            {user.role === 'admin' ? 'Administrator' : 'Betrachter'}
          </div>
        </div>
        
        <nav className="flex-1 px-4 pb-4 space-y-2">
          <Link href="/events">
            <button 
              className={`${
                isActive('/events') 
                  ? 'bg-primary text-primary-foreground' 
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              } group flex items-center w-full px-3 py-2 text-sm font-medium rounded-md transition-colors`}
            >
              <Calendar className="mr-3 w-4 h-4" />
              Veranstaltungen
            </button>
          </Link>

          <Link href="/chat">
            <button 
              className={`${
                isActive('/chat') 
                  ? 'bg-primary text-primary-foreground' 
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              } group flex items-center w-full px-3 py-2 text-sm font-medium rounded-md transition-colors`}
            >
              <MessageCircle className="mr-3 w-4 h-4" />
              Team Chat
            </button>
          </Link>
          
          {user.role === 'admin' && (
            <>
              <Link href="/users">
                <button 
                  className={`${
                    isActive('/users') 
                      ? 'bg-primary text-primary-foreground' 
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  } group flex items-center w-full px-3 py-2 text-sm font-medium rounded-md transition-colors`}
                >
                  <Users className="mr-3 w-4 h-4" />
                  Benutzer
                </button>
              </Link>
              
              <Link href="/reports">
                <button 
                  className={`${
                    isActive('/reports') 
                      ? 'bg-primary text-primary-foreground' 
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  } group flex items-center w-full px-3 py-2 text-sm font-medium rounded-md transition-colors`}
                >
                  <BarChart3 className="mr-3 w-4 h-4" />
                  Berichte
                </button>
              </Link>
              
              <Link href="/settings">
                <button 
                  className={`${
                    isActive('/settings') 
                      ? 'bg-primary text-primary-foreground' 
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  } group flex items-center w-full px-3 py-2 text-sm font-medium rounded-md transition-colors`}
                >
                  <Settings className="mr-3 w-4 h-4" />
                  Einstellungen
                </button>
              </Link>
            </>
          )}
        </nav>
        
        <div className="flex-shrink-0 px-4 py-4 border-t border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center min-w-0">
              <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-secondary-foreground text-sm font-medium">
                  {user.initials}
                </span>
              </div>
              <div className="ml-3 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{user.name}</p>
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              </div>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleLogout}
              data-testid="button-logout"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </aside>
  );
}
