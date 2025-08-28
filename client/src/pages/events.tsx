import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { authService } from "@/lib/auth";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Sidebar } from "@/components/layout/sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Header } from "@/components/layout/header";
import { EventCard } from "@/components/event-card";
import { EventModal } from "@/components/event-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Calendar, Grid3X3, Search, Eye } from "lucide-react";
import type { EventWithTasks } from "@shared/schema";

export default function EventsPage() {
  const authState = authService.getAuthState();
  const user = authState.user!;
  const isAdmin = authService.isAdmin();
  const { toast } = useToast();

  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventWithTasks | null>(null);
  const [deletingEventId, setDeletingEventId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Fetch events
  const { data: events = [], isLoading } = useQuery<EventWithTasks[]>({
    queryKey: ['/api/events'],
    meta: {
      headers: authService.getAuthHeaders()
    }
  });

  // Create event mutation
  const createEventMutation = useMutation({
    mutationFn: async (eventData: any) => {
      const response = await apiRequest('POST', '/api/events', eventData, authService.getAuthHeaders());
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/events'] });
      setIsEventModalOpen(false);
      toast({
        title: "Erfolg",
        description: "Veranstaltung wurde erfolgreich erstellt"
      });
    },
    onError: () => {
      toast({
        title: "Fehler",
        description: "Veranstaltung konnte nicht erstellt werden",
        variant: "destructive"
      });
    }
  });

  // Update event mutation
  const updateEventMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await apiRequest('PUT', `/api/events/${id}`, data, authService.getAuthHeaders());
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/events'] });
      setIsEventModalOpen(false);
      setEditingEvent(null);
      toast({
        title: "Erfolg",
        description: "Veranstaltung wurde erfolgreich aktualisiert"
      });
    },
    onError: () => {
      toast({
        title: "Fehler",
        description: "Veranstaltung konnte nicht aktualisiert werden",
        variant: "destructive"
      });
    }
  });

  // Delete event mutation
  const deleteEventMutation = useMutation({
    mutationFn: async (eventId: string) => {
      await apiRequest('DELETE', `/api/events/${eventId}`, undefined, authService.getAuthHeaders());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/events'] });
      setDeletingEventId(null);
      toast({
        title: "Erfolg",
        description: "Veranstaltung wurde erfolgreich gelöscht"
      });
    },
    onError: () => {
      toast({
        title: "Fehler",
        description: "Veranstaltung konnte nicht gelöscht werden",
        variant: "destructive"
      });
    }
  });

  const handleCreateEvent = () => {
    setEditingEvent(null);
    setIsEventModalOpen(true);
  };

  const handleEditEvent = (event: EventWithTasks) => {
    setEditingEvent(event);
    setIsEventModalOpen(true);
  };

  const handleDeleteEvent = (eventId: string) => {
    setDeletingEventId(eventId);
  };

  const confirmDelete = () => {
    if (deletingEventId) {
      deleteEventMutation.mutate(deletingEventId);
    }
  };

  const handleViewEvent = (event: EventWithTasks) => {
    // For now, just show a toast. In a real app, this would navigate to a detail view
    toast({
      title: event.title,
      description: `Veranstaltung am ${new Date(event.date).toLocaleDateString('de-DE')} in ${event.location}`
    });
  };

  const handleEventSubmit = (eventData: any) => {
    if (editingEvent) {
      updateEventMutation.mutate({ id: editingEvent.id, data: eventData });
    } else {
      createEventMutation.mutate(eventData);
    }
  };

  // Filter events based on search and status
  const filteredEvents = events.filter((event) => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || event.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Lade Veranstaltungen...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-background">
      {/* Desktop Sidebar */}
      <Sidebar user={user} />
      
      {/* Mobile Navigation */}
      <MobileNav 
        user={user} 
        isOpen={isMobileMenuOpen} 
        onOpenChange={setIsMobileMenuOpen} 
      />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="md:hidden flex items-center justify-between bg-card border-b border-border p-4">
          <MobileNav 
            user={user} 
            isOpen={isMobileMenuOpen} 
            onOpenChange={setIsMobileMenuOpen} 
          />
          <div className="flex items-center">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Calendar className="text-primary-foreground w-4 h-4" />
            </div>
            <h1 className="ml-2 text-lg font-semibold text-foreground">TechEvents</h1>
          </div>
          {isAdmin && (
            <Button 
              onClick={handleCreateEvent}
              size="sm"
              className="bg-primary text-primary-foreground"
              data-testid="button-mobile-new-event"
            >
              <span className="text-lg">+</span>
            </Button>
          )}
        </div>
        
        <Header 
          user={user} 
          onNewEvent={handleCreateEvent}
        />
        
        <main className="flex-1 overflow-y-auto bg-background">
          <div className="p-4 sm:p-6">
            {/* View Toggle and Filters */}
            <div className="mb-6 space-y-4 lg:flex lg:items-center lg:justify-between lg:space-y-0">
              <div className="flex items-center space-x-2 sm:space-x-4">
                <div className="flex bg-muted rounded-md p-1">
                  <button className="px-2 sm:px-3 py-2 text-xs sm:text-sm font-medium bg-card text-foreground rounded shadow-sm">
                    <Grid3X3 className="w-4 h-4 mr-1 sm:mr-2 inline" />
                    <span className="hidden sm:inline">Karten</span>
                  </button>
                  <button className="px-2 sm:px-3 py-2 text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground">
                    <Calendar className="w-4 h-4 mr-1 sm:mr-2 inline" />
                    <span className="hidden sm:inline">Kalender</span>
                  </button>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full sm:w-40" data-testid="select-status-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle Status</SelectItem>
                    <SelectItem value="planned">Geplant</SelectItem>
                    <SelectItem value="ongoing">Laufend</SelectItem>
                    <SelectItem value="completed">Abgeschlossen</SelectItem>
                    <SelectItem value="cancelled">Abgebrochen</SelectItem>
                  </SelectContent>
                </Select>
                
                <div className="relative">
                  <Input
                    type="text"
                    placeholder="Events suchen..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-full sm:w-64"
                    data-testid="input-search-events"
                  />
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
                </div>
              </div>
            </div>

            {/* Events Grid */}
            {filteredEvents.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {filteredEvents.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    isAdmin={isAdmin}
                    onEdit={handleEditEvent}
                    onDelete={handleDeleteEvent}
                    onView={handleViewEvent}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-8 sm:py-12">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                  {!isAdmin ? (
                    <Eye className="text-muted-foreground w-6 h-6 sm:w-8 sm:h-8" />
                  ) : (
                    <Calendar className="text-muted-foreground w-6 h-6 sm:w-8 sm:h-8" />
                  )}
                </div>
                {!isAdmin ? (
                  <>
                    <h3 className="text-base sm:text-lg font-medium text-foreground mb-2">Nur-Lese-Modus</h3>
                    <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-4 px-4">
                      Sie haben nur Lesezugriff auf die Veranstaltungen. Kontaktieren Sie einen Administrator für Änderungen.
                    </p>
                  </>
                ) : (
                  <>
                    <h3 className="text-base sm:text-lg font-medium text-foreground mb-2">
                      {searchTerm || statusFilter !== "all" ? "Keine Veranstaltungen gefunden" : "Keine Veranstaltungen vorhanden"}
                    </h3>
                    <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-4 px-4">
                      {searchTerm || statusFilter !== "all" 
                        ? "Versuchen Sie, Ihre Suchkriterien zu ändern."
                        : "Erstellen Sie Ihre erste Veranstaltung, um zu beginnen."
                      }
                    </p>
                    {(!searchTerm && statusFilter === "all") && (
                      <Button onClick={handleCreateEvent} data-testid="button-create-first-event">
                        Erste Veranstaltung erstellen
                      </Button>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Event Modal */}
      <EventModal
        isOpen={isEventModalOpen}
        onClose={() => {
          setIsEventModalOpen(false);
          setEditingEvent(null);
        }}
        onSubmit={handleEventSubmit}
        event={editingEvent}
        isLoading={createEventMutation.isPending || updateEventMutation.isPending}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deletingEventId} onOpenChange={() => setDeletingEventId(null)}>
        <AlertDialogContent className="mx-4 sm:mx-0">
          <AlertDialogHeader>
            <AlertDialogTitle>Veranstaltung löschen</AlertDialogTitle>
            <AlertDialogDescription>
              Sind Sie sicher, dass Sie diese Veranstaltung löschen möchten? Diese Aktion kann nicht rückgängig gemacht werden.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
            <AlertDialogCancel data-testid="button-cancel-delete">Abbrechen</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              Löschen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
