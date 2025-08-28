import { Button } from "@/components/ui/button";
import { Menu, Plus, Search, Bell } from "lucide-react";

interface HeaderProps {
  user: any;
  onNewEvent: () => void;
  onToggleMobileMenu?: () => void;
}

export function Header({ user, onNewEvent, onToggleMobileMenu }: HeaderProps) {
  return (
    <header className="bg-card border-b border-border">
      <div className="px-6 py-4 flex items-center justify-between">
        <div className="flex items-center">
          <button 
            className="md:hidden p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted"
            onClick={onToggleMobileMenu}
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="md:hidden ml-3 flex items-center">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Plus className="text-primary-foreground w-4 h-4" />
            </div>
            <h1 className="ml-2 text-lg font-semibold text-foreground">TechEvents</h1>
          </div>
          <div className="hidden md:block">
            <h2 className="text-2xl font-semibold text-foreground">Veranstaltungen</h2>
            <p className="text-sm text-muted-foreground">Verwalten Sie Ihre technischen Events</p>
          </div>
        </div>
        
        {/* Admin Actions */}
        <div className="flex items-center space-x-4">
          {user.role === 'admin' && (
            <Button 
              onClick={onNewEvent}
              className="admin-action bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium shadow-sm hover:shadow-md flex items-center"
              data-testid="button-new-event"
            >
              <Plus className="w-4 h-4 mr-2" />
              Neue Veranstaltung
            </Button>
          )}
          
          <div className="flex items-center space-x-2">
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
