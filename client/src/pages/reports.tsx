import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart3, Calendar, Users, CheckCircle, Clock, AlertCircle, Download, TrendingUp, ArrowLeft } from "lucide-react";
import { authService } from "@/lib/auth";
import { Link } from "wouter";

interface Event {
  id: string;
  title: string;
  date: string;
  location: string;
  description: string;
  status: 'draft' | 'published' | 'completed';
  tasks: Task[];
}

interface Task {
  id: string;
  title: string;
  assignedUserId?: string;
  eventId: string;
  completed?: boolean;
}

export default function ReportsPage() {
  const [selectedPeriod, setSelectedPeriod] = useState("30");
  
  const { data: events = [], isLoading } = useQuery<Event[]>({
    queryKey: ['/api/events'],
    queryFn: async () => {
      const response = await fetch('/api/events', {
        headers: {
          'Authorization': `Bearer ${authService.getSessionId()}`
        }
      });
      if (!response.ok) {
        throw new Error('Failed to fetch events');
      }
      return response.json();
    }
  });

  // Calculate statistics
  const totalEvents = events.length;
  const publishedEvents = events.filter(e => e.status === 'published').length;
  const completedEvents = events.filter(e => e.status === 'completed').length;
  const totalTasks = events.reduce((sum, event) => sum + event.tasks.length, 0);
  const completedTasks = events.reduce((sum, event) => 
    sum + event.tasks.filter(task => task.completed).length, 0);

  const eventsByStatus = {
    draft: events.filter(e => e.status === 'draft').length,
    published: publishedEvents,
    completed: completedEvents
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-1/4 mb-6"></div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-muted rounded-lg"></div>
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="h-64 bg-muted rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <div className="flex items-center mb-4">
          <Link href="/events">
            <Button variant="ghost" size="sm" className="mr-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Zurück
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-foreground flex items-center">
              <BarChart3 className="mr-3 h-7 w-7" />
              Berichte
            </h1>
            <p className="text-muted-foreground">
              Übersicht über Veranstaltungen und Team-Performance
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Letzte 7 Tage</SelectItem>
                <SelectItem value="30">Letzte 30 Tage</SelectItem>
                <SelectItem value="90">Letzte 90 Tage</SelectItem>
                <SelectItem value="365">Letztes Jahr</SelectItem>
              </SelectContent>
            </Select>
            <Button>
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gesamt Veranstaltungen</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalEvents}</div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="inline w-3 h-3 mr-1" />
              +12% vom letzten Monat
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Abgeschlossene Events</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedEvents}</div>
            <p className="text-xs text-muted-foreground">
              {totalEvents > 0 ? Math.round((completedEvents / totalEvents) * 100) : 0}% aller Events
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aufgaben</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTasks}</div>
            <p className="text-xs text-muted-foreground">
              {completedTasks} abgeschlossen
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Erfolgsrate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              Aufgaben-Abschlussrate
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Event Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Veranstaltungsstatus</CardTitle>
            <CardDescription>
              Verteilung der Events nach aktuellem Status
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
                <span className="text-sm">Entwurf</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium">{eventsByStatus.draft}</span>
                <Badge variant="secondary">{eventsByStatus.draft}</Badge>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                <span className="text-sm">Veröffentlicht</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium">{eventsByStatus.published}</span>
                <Badge variant="default">{eventsByStatus.published}</Badge>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                <span className="text-sm">Abgeschlossen</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium">{eventsByStatus.completed}</span>
                <Badge variant="outline">{eventsByStatus.completed}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Events */}
        <Card>
          <CardHeader>
            <CardTitle>Aktuelle Veranstaltungen</CardTitle>
            <CardDescription>
              Die neuesten Events in Ihrem System
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {events.slice(0, 5).map((event) => (
                <div key={event.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                  <div className="flex-shrink-0">
                    {event.status === 'completed' ? (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : event.status === 'published' ? (
                      <Clock className="w-5 h-5 text-blue-500" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-yellow-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {event.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(event.date).toLocaleDateString('de-DE')} • {event.location}
                    </p>
                  </div>
                  <Badge 
                    variant={
                      event.status === 'completed' ? 'default' :
                      event.status === 'published' ? 'secondary' : 'outline'
                    }
                    className="text-xs"
                  >
                    {event.status === 'completed' ? 'Fertig' :
                     event.status === 'published' ? 'Live' : 'Entwurf'}
                  </Badge>
                </div>
              ))}
              {events.length === 0 && (
                <div className="text-center py-8">
                  <Calendar className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">
                    Noch keine Veranstaltungen vorhanden
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}