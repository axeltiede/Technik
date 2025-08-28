import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Plus, Trash2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { authService } from "@/lib/auth";
import type { EventWithTasks, User } from "@shared/schema";

interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (eventData: any) => void;
  event?: EventWithTasks | null;
  isLoading?: boolean;
}

interface TaskForm {
  title: string;
  assignedUserId: string;
}

export function EventModal({ isOpen, onClose, onSubmit, event, isLoading }: EventModalProps) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    startTime: "",
    endTime: "",
    location: "",
    status: "planned"
  });

  const [tasks, setTasks] = useState<TaskForm[]>([]);

  // Fetch users for task assignment
  const { data: users = [] } = useQuery<User[]>({
    queryKey: ['/api/users'],
    enabled: isOpen,
    meta: {
      headers: authService.getAuthHeaders()
    }
  });

  useEffect(() => {
    if (event) {
      setFormData({
        title: event.title,
        description: event.description || "",
        date: event.date,
        startTime: event.startTime,
        endTime: event.endTime || "",
        location: event.location,
        status: event.status
      });
      
      setTasks(event.tasks.map(task => ({
        title: task.title,
        assignedUserId: task.assignedUserId || ""
      })));
    } else {
      setFormData({
        title: "",
        description: "",
        date: "",
        startTime: "",
        endTime: "",
        location: "",
        status: "planned"
      });
      setTasks([]);
    }
  }, [event, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const eventData = {
      ...formData,
      tasks: tasks.filter(task => task.title.trim())
    };
    onSubmit(eventData);
  };

  const addTask = () => {
    setTasks([...tasks, { title: "", assignedUserId: "" }]);
  };

  const removeTask = (index: number) => {
    setTasks(tasks.filter((_, i) => i !== index));
  };

  const updateTask = (index: number, field: keyof TaskForm, value: string) => {
    const updatedTasks = [...tasks];
    updatedTasks[index] = { ...updatedTasks[index], [field]: value };
    setTasks(updatedTasks);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto w-[95vw] sm:w-auto mx-4 sm:mx-0">
        <DialogHeader>
          <DialogTitle className="text-lg sm:text-xl">
            {event ? "Veranstaltung bearbeiten" : "Neue Veranstaltung erstellen"}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div className="sm:col-span-2">
              <Label htmlFor="title">
                Titel <span className="text-destructive">*</span>
              </Label>
              <Input
                id="title"
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="z.B. Server Migration Workshop"
                required
                data-testid="input-event-title"
              />
            </div>
            
            <div className="sm:col-span-2">
              <Label htmlFor="description">Beschreibung</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Kurze Beschreibung der Veranstaltung..."
                rows={3}
                data-testid="textarea-event-description"
              />
            </div>
            
            <div className="sm:col-span-1">
              <Label htmlFor="date">
                Datum <span className="text-destructive">*</span>
              </Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
                data-testid="input-event-date"
              />
            </div>
            
            <div className="sm:col-span-1">
              <Label>Uhrzeit <span className="text-destructive">*</span></Label>
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-1">
                <Input
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  className="flex-1"
                  required
                  data-testid="input-event-start-time"
                />
                <span className="px-2 py-2 text-muted-foreground text-center sm:text-left">bis</span>
                <Input
                  type="time"
                  value={formData.endTime}
                  onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                  className="flex-1"
                  data-testid="input-event-end-time"
                />
              </div>
            </div>
            
            <div className="sm:col-span-2">
              <Label htmlFor="location">
                Ort <span className="text-destructive">*</span>
              </Label>
              <Input
                id="location"
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="z.B. Rechenzentrum München"
                required
                data-testid="input-event-location"
              />
            </div>
            
            <div className="sm:col-span-2">
              <Label htmlFor="status">Status</Label>
              <Select 
                value={formData.status} 
                onValueChange={(value) => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger data-testid="select-event-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="planned">Geplant</SelectItem>
                  <SelectItem value="ongoing">Laufend</SelectItem>
                  <SelectItem value="completed">Abgeschlossen</SelectItem>
                  <SelectItem value="cancelled">Abgebrochen</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          {/* Task Assignment Section */}
          <div className="border-t border-border pt-4 sm:pt-6">
            <h3 className="text-base sm:text-lg font-medium text-foreground mb-4">Aufgaben zuweisen</h3>
            
            <div className="space-y-3 sm:space-y-4">
              {tasks.map((task, index) => (
                <div key={index} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 p-3 bg-muted/50 rounded-md">
                  <Input
                    type="text"
                    placeholder="Aufgabe beschreiben..."
                    value={task.title}
                    onChange={(e) => updateTask(index, "title", e.target.value)}
                    className="flex-1 text-sm"
                    data-testid={`input-task-title-${index}`}
                  />
                  <div className="flex items-center gap-2">
                    <Select 
                      value={task.assignedUserId} 
                      onValueChange={(value) => updateTask(index, "assignedUserId", value)}
                    >
                      <SelectTrigger className="w-full sm:w-48" data-testid={`select-task-user-${index}`}>
                        <SelectValue placeholder="Benutzer auswählen" />
                      </SelectTrigger>
                      <SelectContent>
                        {users.map((user) => (
                          <SelectItem key={user.id} value={user.id}>
                            {user.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button 
                      type="button" 
                      variant="ghost"
                      size="sm"
                      className="p-2 text-destructive hover:bg-destructive/10 flex-shrink-0"
                      onClick={() => removeTask(index)}
                      data-testid={`button-remove-task-${index}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
              
              <Button 
                type="button" 
                variant="outline"
                className="w-full py-2 border-2 border-dashed border-border text-muted-foreground hover:text-foreground hover:border-ring transition-colors"
                onClick={addTask}
                data-testid="button-add-task"
              >
                <Plus className="w-4 h-4 mr-2" />
                Aufgabe hinzufügen
              </Button>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-4 pt-4 sm:pt-6 border-t border-border">
            <Button 
              type="button" 
              variant="outline"
              onClick={onClose}
              data-testid="button-cancel-event"
              className="order-2 sm:order-1"
            >
              Abbrechen
            </Button>
            <Button 
              type="submit" 
              disabled={isLoading}
              data-testid="button-submit-event"
              className="order-1 sm:order-2"
            >
              {isLoading ? "Wird gespeichert..." : (event ? "Aktualisieren" : "Erstellen")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
