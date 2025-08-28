import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, MapPin, Edit, Trash2 } from "lucide-react";
import type { EventWithTasks } from "@shared/schema";

interface EventCardProps {
  event: EventWithTasks;
  isAdmin: boolean;
  onEdit: (event: EventWithTasks) => void;
  onDelete: (eventId: string) => void;
  onView: (event: EventWithTasks) => void;
}

const statusLabels = {
  planned: { label: "Geplant", variant: "secondary" as const },
  ongoing: { label: "Laufend", variant: "default" as const },
  completed: { label: "Abgeschlossen", variant: "outline" as const },
  cancelled: { label: "Abgebrochen", variant: "destructive" as const }
};

export function EventCard({ event, isAdmin, onEdit, onDelete, onView }: EventCardProps) {
  const statusConfig = statusLabels[event.status as keyof typeof statusLabels] || statusLabels.planned;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('de-DE', { 
      day: '2-digit', 
      month: 'long', 
      year: 'numeric' 
    });
  };

  const formatTimeRange = (startTime: string, endTime?: string) => {
    if (endTime) {
      return `${startTime} - ${endTime} Uhr`;
    }
    return `${startTime} Uhr`;
  };

  return (
    <Card className="event-card bg-card border border-border rounded-lg shadow-sm overflow-hidden">
      <div className="p-4 sm:p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center mb-2 gap-2">
              <h3 className="text-base sm:text-lg font-semibold text-foreground mr-2 truncate">
                {event.title}
              </h3>
              <Badge variant={statusConfig.variant} className="self-start sm:self-auto">
                {statusConfig.label}
              </Badge>
            </div>
            
            {event.description && (
              <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                {event.description}
              </p>
            )}
            
            <div className="space-y-2 mb-4">
              <div className="flex items-center text-sm text-muted-foreground">
                <Calendar className="mr-2 w-4 h-4 flex-shrink-0" />
                <span className="truncate">{formatDate(event.date)}</span>
              </div>
              <div className="flex items-center text-sm text-muted-foreground">
                <Clock className="mr-2 w-4 h-4 flex-shrink-0" />
                <span className="truncate">{formatTimeRange(event.startTime, event.endTime || undefined)}</span>
              </div>
              <div className="flex items-center text-sm text-muted-foreground">
                <MapPin className="mr-2 w-4 h-4 flex-shrink-0" />
                <span className="truncate">{event.location}</span>
              </div>
            </div>
            
            {/* Tasks Preview */}
            {event.tasks.length > 0 && (
              <div className="mb-4">
                <h4 className="text-sm font-medium text-foreground mb-2">
                  Aufgaben ({event.tasks.length})
                </h4>
                <div className="space-y-2">
                  {event.tasks.slice(0, 2).map((task) => (
                    <div key={task.id} className="flex items-center justify-between text-sm gap-2">
                      <span className="text-muted-foreground truncate flex-1 min-w-0">{task.title}</span>
                      {task.assignedUser && (
                        <div className="flex items-center flex-shrink-0">
                          <div className="w-5 h-5 sm:w-6 sm:h-6 bg-primary/10 rounded-full flex items-center justify-center mr-1 sm:mr-2">
                            <span className="text-xs text-primary font-medium">
                              {task.assignedUser.initials}
                            </span>
                          </div>
                          <span className="text-xs text-muted-foreground hidden sm:inline truncate">
                            {task.assignedUser.name}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                  {event.tasks.length > 2 && (
                    <div className="text-xs text-muted-foreground">
                      +{event.tasks.length - 2} weitere Aufgabe{event.tasks.length - 2 !== 1 ? 'n' : ''}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
        
        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <Button 
            variant="link" 
            className="text-sm text-primary hover:text-primary/80 font-medium p-0"
            onClick={() => onView(event)}
            data-testid={`button-view-${event.id}`}
          >
            Details anzeigen
          </Button>
          
          {isAdmin && (
            <div className="flex items-center space-x-1 sm:space-x-2">
              <Button 
                variant="ghost"
                size="sm"
                className="admin-action p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md"
                onClick={() => onEdit(event)}
                data-testid={`button-edit-${event.id}`}
              >
                <Edit className="w-4 h-4" />
              </Button>
              <Button 
                variant="ghost"
                size="sm"
                className="admin-action p-2 text-destructive hover:bg-destructive/10 rounded-md"
                onClick={() => onDelete(event.id)}
                data-testid={`button-delete-${event.id}`}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
