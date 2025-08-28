import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Settings, User, Bell, Shield, Database, Save, Download, Upload, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

export default function SettingsPage() {
  const { toast } = useToast();
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(false);
  const [autoBackup, setAutoBackup] = useState(true);
  const [language, setLanguage] = useState("de");
  const [theme, setTheme] = useState("system");

  const handleSaveSettings = () => {
    toast({
      title: "Einstellungen gespeichert",
      description: "Ihre Änderungen wurden erfolgreich gespeichert.",
    });
  };

  const handleExportData = () => {
    toast({
      title: "Datenexport gestartet",
      description: "Ihre Daten werden vorbereitet und als Download bereitgestellt.",
    });
  };

  const handleImportData = () => {
    toast({
      title: "Datenimport",
      description: "Wählen Sie eine Datei zum Importieren aus.",
    });
  };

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
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center">
              <Settings className="mr-3 h-7 w-7" />
              Einstellungen
            </h1>
            <p className="text-muted-foreground">
              Verwalten Sie Ihre Kontoeinstellungen und Systemkonfiguration
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 max-w-4xl">
        {/* Profile Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <User className="mr-2 h-5 w-5" />
              Profil
            </CardTitle>
            <CardDescription>
              Verwalten Sie Ihre persönlichen Informationen
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" defaultValue="Max Mustermann" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">E-Mail</Label>
                <Input id="email" type="email" defaultValue="max@example.com" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">Rolle</Label>
              <div className="flex items-center space-x-2">
                <Badge variant="default">Administrator</Badge>
                <span className="text-sm text-muted-foreground">
                  Vollzugriff auf alle Funktionen
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Bell className="mr-2 h-5 w-5" />
              Benachrichtigungen
            </CardTitle>
            <CardDescription>
              Konfigurieren Sie Ihre Benachrichtigungseinstellungen
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">E-Mail Benachrichtigungen</Label>
                <p className="text-sm text-muted-foreground">
                  Erhalten Sie Updates über neue Events und Aufgaben
                </p>
              </div>
              <Switch
                checked={emailNotifications}
                onCheckedChange={setEmailNotifications}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Push Benachrichtigungen</Label>
                <p className="text-sm text-muted-foreground">
                  Browser-Benachrichtigungen für wichtige Updates
                </p>
              </div>
              <Switch
                checked={pushNotifications}
                onCheckedChange={setPushNotifications}
              />
            </div>
          </CardContent>
        </Card>

        {/* System Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="mr-2 h-5 w-5" />
              System
            </CardTitle>
            <CardDescription>
              Allgemeine Systemeinstellungen und Präferenzen
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="language">Sprache</Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="de">Deutsch</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="fr">Français</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="theme">Design</Label>
                <Select value={theme} onValueChange={setTheme}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Hell</SelectItem>
                    <SelectItem value="dark">Dunkel</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Automatische Sicherung</Label>
                <p className="text-sm text-muted-foreground">
                  Täglich um 02:00 Uhr automatisch sichern
                </p>
              </div>
              <Switch
                checked={autoBackup}
                onCheckedChange={setAutoBackup}
              />
            </div>
          </CardContent>
        </Card>

        {/* Data Management */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Database className="mr-2 h-5 w-5" />
              Datenverwaltung
            </CardTitle>
            <CardDescription>
              Import, Export und Backup Ihrer Daten
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col space-y-3 sm:flex-row sm:space-y-0 sm:space-x-3">
              <Button onClick={handleExportData} className="flex-1">
                <Download className="mr-2 h-4 w-4" />
                Daten exportieren
              </Button>
              <Button variant="outline" onClick={handleImportData} className="flex-1">
                <Upload className="mr-2 h-4 w-4" />
                Daten importieren
              </Button>
            </div>
            <div className="bg-muted/50 rounded-lg p-4">
              <h4 className="text-sm font-medium mb-2">Letzte Sicherung</h4>
              <p className="text-sm text-muted-foreground">
                28. August 2025, 02:00 Uhr
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Größe: 2.4 MB • Status: Erfolgreich
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Privacy & Security */}
        <Card>
          <CardHeader>
            <CardTitle>Datenschutz & Sicherheit</CardTitle>
            <CardDescription>
              Verwalten Sie Ihre Privatsphäre-Einstellungen
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Sitzungsdauer</Label>
                <p className="text-sm text-muted-foreground">
                  Automatische Abmeldung nach 24 Stunden Inaktivität
                </p>
              </div>
              <Badge variant="outline">24h</Badge>
            </div>
            <Separator />
            <div className="space-y-2">
              <Button variant="outline" className="w-full justify-start">
                Passwort ändern
              </Button>
              <Button variant="outline" className="w-full justify-start">
                Zwei-Faktor-Authentifizierung
              </Button>
              <Button variant="outline" className="w-full justify-start">
                Aktive Sitzungen anzeigen
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button onClick={handleSaveSettings} className="w-full sm:w-auto">
            <Save className="mr-2 h-4 w-4" />
            Einstellungen speichern
          </Button>
        </div>
      </div>
    </div>
  );
}