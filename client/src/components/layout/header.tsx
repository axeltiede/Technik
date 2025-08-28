import { Button } from "@/components/ui/button";
import { Plus, Search, Bell, Calendar } from "lucide-react";

interface HeaderProps {
  user: any;
  onNewEvent: () => void;
}

export function Header({ user, onNewEvent }: HeaderProps) {
  return (
    <header className="bg-card border-b border-border">
      <div className="px-4 sm:px-6 py-4 flex items-center justify-between">
        <div className="flex items-center">
          <div className="md:hidden flex items-center">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Calendar className="text-primary-foreground w-4 h-4" />
            </div>
            <h1 className="ml-2 text-lg font-semibold text-foreground">TechEvents</h1>
          </div>
          <div className="hidden md:block">
            <h2 className="text-2xl font-semibold text-foreground">Veranstaltungen</h2>
            <p className="text-sm text-muted-foreground">Verwalten Sie Ihre technischen Events</p>
          </div>
        </div>
        
        {/* Admin Actions */}
        <div className="flex items-center space-x-2 sm:space-x-4">
          {user.role === 'admin' && (
            <Button 
              onClick={onNewEvent}
              className="admin-action bg-primary text-primary-foreground px-3 sm:px-4 py-2 rounded-md text-sm font-medium shadow-sm hover:shadow-md flex items-center"
              data-testid="button-new-event"
            >
              <Plus className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Neue Veranstaltung</span>
            </Button>
          )}
          
          <div className="hidden sm:flex items-center space-x-2">
            <Button variant="ghost" size="sm">
              <Search className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <Bell className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
