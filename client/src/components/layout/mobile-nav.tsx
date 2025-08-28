import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { authService } from "@/lib/auth";
import { Calendar, Users, BarChart3, Settings, LogOut, Menu } from "lucide-react";

interface MobileNavProps {
  user: any;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MobileNav({ user, isOpen, onOpenChange }: MobileNavProps) {
  const handleLogout = () => {
    authService.logout();
    onOpenChange(false);
  };

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm" 
          className="md:hidden p-2"
          data-testid="button-mobile-menu"
        >
          <Menu className="w-5 h-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-64 p-0">
        <SheetHeader className="p-6 pb-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Calendar className="text-primary-foreground w-4 h-4" />
            </div>
            <SheetTitle className="ml-3 text-xl font-semibold text-foreground">TechEvents</SheetTitle>
          </div>
        </SheetHeader>
        
        {/* User Role Indicator */}
        <div className="px-6 pb-4">
          <div className="bg-primary/10 text-primary px-3 py-2 rounded-md text-sm font-medium">
            <Users className="inline w-4 h-4 mr-2" />
            {user.role === 'admin' ? 'Administrator' : 'Betrachter'}
          </div>
        </div>
        
        <nav className="flex-1 px-6 pb-4 space-y-2">
          <button 
            className="bg-primary text-primary-foreground group flex items-center w-full px-3 py-2 text-sm font-medium rounded-md"
            onClick={() => onOpenChange(false)}
          >
            <Calendar className="mr-3 w-4 h-4" />
            Veranstaltungen
          </button>
          
          {user.role === 'admin' && (
            <>
              <button 
                className="text-muted-foreground hover:bg-muted hover:text-foreground group flex items-center w-full px-3 py-2 text-sm font-medium rounded-md transition-colors"
                onClick={() => onOpenChange(false)}
              >
                <Users className="mr-3 w-4 h-4" />
                Benutzer
              </button>
              <button 
                className="text-muted-foreground hover:bg-muted hover:text-foreground group flex items-center w-full px-3 py-2 text-sm font-medium rounded-md transition-colors"
                onClick={() => onOpenChange(false)}
              >
                <BarChart3 className="mr-3 w-4 h-4" />
                Berichte
              </button>
              <button 
                className="text-muted-foreground hover:bg-muted hover:text-foreground group flex items-center w-full px-3 py-2 text-sm font-medium rounded-md transition-colors"
                onClick={() => onOpenChange(false)}
              >
                <Settings className="mr-3 w-4 h-4" />
                Einstellungen
              </button>
            </>
          )}
        </nav>
        
        <div className="p-6 border-t border-border">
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
              data-testid="button-mobile-logout"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}