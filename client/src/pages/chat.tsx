import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { authService } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { MessageCircle, Send, Users, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import type { ChatMessage } from "@shared/chat-schema";

export default function ChatPage() {
  const authState = authService.getAuthState();
  const user = authState.user!;
  const { toast } = useToast();
  
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState(0);
  const wsRef = useRef<WebSocket | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Fetch initial messages
  const { data: initialMessages = [], isLoading } = useQuery<ChatMessage[]>({
    queryKey: ['/api/chat/messages'],
    meta: {
      headers: authService.getAuthHeaders()
    }
  });

  useEffect(() => {
    if (initialMessages.length > 0) {
      setMessages(initialMessages);
    }
  }, [initialMessages]);

  // WebSocket connection
  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('Connected to chat');
      setIsConnected(true);
      
      // Authenticate
      ws.send(JSON.stringify({
        type: 'auth',
        sessionId: authService.getAuthState().sessionId
      }));
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        if (data.type === 'auth') {
          if (!data.success) {
            toast({
              title: "Chat-Verbindung fehlgeschlagen",
              description: "Authentifizierung fehlgeschlagen",
              variant: "destructive"
            });
          }
        } else if (data.type === 'message') {
          const message: ChatMessage = {
            ...data.data,
            timestamp: new Date(data.data.timestamp)
          };
          setMessages(prev => [...prev, message]);
          
          // Scroll to bottom
          setTimeout(() => {
            if (scrollAreaRef.current) {
              const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
              if (scrollContainer) {
                scrollContainer.scrollTop = scrollContainer.scrollHeight;
              }
            }
          }, 100);
        } else if (data.type === 'error') {
          toast({
            title: "Chat-Fehler",
            description: data.message,
            variant: "destructive"
          });
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    ws.onclose = () => {
      console.log('Disconnected from chat');
      setIsConnected(false);
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setIsConnected(false);
      toast({
        title: "Chat-Verbindung unterbrochen",
        description: "Versuchen Sie, die Seite neu zu laden",
        variant: "destructive"
      });
    };

    return () => {
      ws.close();
    };
  }, [toast]);

  const sendMessage = () => {
    if (!newMessage.trim() || !wsRef.current || !isConnected) return;

    try {
      wsRef.current.send(JSON.stringify({
        type: 'message',
        data: {
          message: newMessage.trim()
        }
      }));
      
      setNewMessage("");
    } catch (error) {
      toast({
        title: "Nachricht senden fehlgeschlagen",
        description: "Versuchen Sie es erneut",
        variant: "destructive"
      });
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (timestamp: Date) => {
    return timestamp.toLocaleTimeString('de-DE', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (timestamp: Date) => {
    const today = new Date();
    const messageDate = new Date(timestamp);
    
    if (messageDate.toDateString() === today.toDateString()) {
      return 'Heute';
    }
    
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (messageDate.toDateString() === yesterday.toDateString()) {
      return 'Gestern';
    }
    
    return messageDate.toLocaleDateString('de-DE');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Lade Chat...</p>
        </div>
      </div>
    );
  }

  // Group messages by date
  const groupedMessages = messages.reduce((groups, message) => {
    const dateKey = formatDate(message.timestamp);
    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(message);
    return groups;
  }, {} as Record<string, ChatMessage[]>);

  return (
    <div className="p-4 sm:p-6 h-full flex flex-col">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Link href="/events">
              <Button variant="ghost" size="sm" className="mr-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Zurück
              </Button>
            </Link>
            <div>
              <h2 className="text-2xl font-semibold text-foreground mb-2">Team Chat</h2>
              <p className="text-sm text-muted-foreground">
                Sprechen Sie mit Ihrem Team in Echtzeit
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-sm text-muted-foreground">
              {isConnected ? 'Verbunden' : 'Getrennt'}
            </span>
          </div>
        </div>
      </div>

      <Card className="flex-1 flex flex-col min-h-0">
        <CardHeader className="flex-shrink-0">
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Nachrichten
          </CardTitle>
        </CardHeader>
        
        <CardContent className="flex-1 flex flex-col min-h-0 p-0">
          <ScrollArea ref={scrollAreaRef} className="flex-1 px-6 pb-4">
            <div className="space-y-4">
              {Object.entries(groupedMessages).map(([date, dayMessages]) => (
                <div key={date}>
                  <div className="flex items-center justify-center my-4">
                    <div className="bg-muted px-3 py-1 rounded-full text-xs text-muted-foreground">
                      {date}
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    {dayMessages.map((message) => (
                      <div key={message.id} className={`flex ${message.userId === user.id ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[70%] ${message.userId === user.id ? 'order-2' : 'order-1'}`}>
                          <div className={`rounded-lg px-3 py-2 ${
                            message.userId === user.id 
                              ? 'bg-primary text-primary-foreground ml-2' 
                              : 'bg-muted text-foreground mr-2'
                          }`}>
                            {message.userId !== user.id && (
                              <div className="flex items-center gap-2 mb-1">
                                <div className="w-6 h-6 bg-secondary rounded-full flex items-center justify-center">
                                  <span className="text-xs font-medium text-secondary-foreground">
                                    {message.userInitials}
                                  </span>
                                </div>
                                <span className="text-xs font-medium">{message.username}</span>
                              </div>
                            )}
                            <p className="text-sm break-words">{message.message}</p>
                            <p className={`text-xs mt-1 ${
                              message.userId === user.id 
                                ? 'text-primary-foreground/70' 
                                : 'text-muted-foreground'
                            }`}>
                              {formatTime(message.timestamp)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              
              {messages.length === 0 && (
                <div className="text-center py-12">
                  <MessageCircle className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-foreground mb-2">Noch keine Nachrichten</h3>
                  <p className="text-sm text-muted-foreground">
                    Seien Sie der Erste, der eine Nachricht sendet!
                  </p>
                </div>
              )}
            </div>
          </ScrollArea>
          
          {/* Message Input */}
          <div className="border-t border-border p-4">
            <div className="flex items-center gap-2">
              <Input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Nachricht eingeben..."
                disabled={!isConnected}
                className="flex-1"
                maxLength={500}
                data-testid="input-chat-message"
              />
              <Button 
                onClick={sendMessage}
                disabled={!newMessage.trim() || !isConnected}
                size="sm"
                data-testid="button-send-message"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}