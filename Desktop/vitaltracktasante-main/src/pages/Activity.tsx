import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import AppLayout from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Dumbbell } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface ActivityEntry {
  id: string;
  activity_type: string;
  duration_minutes: number;
  calories_burned: number;
  distance_km: number | null;
  steps: number | null;
  intensity: string;
  logged_at: string;
}

const intensityLabels: Record<string, string> = { low: "🟢 Faible", moderate: "🟡 Modérée", high: "🔴 Intense" };

const Activity = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [entries, setEntries] = useState<ActivityEntry[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ activity_type: "", duration_minutes: "", calories_burned: "", distance_km: "", steps: "", intensity: "moderate" });

  const fetchEntries = async () => {
    if (!user) return;
    const today = new Date().toISOString().split("T")[0];
    const { data } = await supabase.from("activity_entries").select("*").eq("user_id", user.id).gte("logged_at", today).order("logged_at", { ascending: false });
    setEntries((data as ActivityEntry[]) || []);
  };

  useEffect(() => { fetchEntries(); }, [user]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const { error } = await supabase.from("activity_entries").insert({
      user_id: user.id,
      activity_type: form.activity_type,
      duration_minutes: parseInt(form.duration_minutes) || 0,
      calories_burned: parseInt(form.calories_burned) || 0,
      distance_km: form.distance_km ? parseFloat(form.distance_km) : null,
      steps: form.steps ? parseInt(form.steps) : null,
      intensity: form.intensity,
    });
    if (error) {
      toast({ title: "Erreur", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Activité ajoutée !" });
      setOpen(false);
      setForm({ activity_type: "", duration_minutes: "", calories_burned: "", distance_km: "", steps: "", intensity: "moderate" });
      fetchEntries();
    }
  };

  const handleDelete = async (id: string) => {
    await supabase.from("activity_entries").delete().eq("id", id);
    fetchEntries();
  };

  return (
    <AppLayout>
      <div className="p-6 max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold font-display text-foreground flex items-center gap-2">
              <Dumbbell className="h-6 w-6 text-health-blue" /> Activité physique
            </h1>
            <p className="text-muted-foreground mt-1">{entries.length} activité(s) aujourd'hui</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2"><Plus className="h-4 w-4" /> Ajouter</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Ajouter une activité</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAdd} className="space-y-4">
                <div className="space-y-2">
                  <Label>Type d'activité</Label>
                  <Input placeholder="ex: Course à pied, Yoga, Natation" value={form.activity_type} onChange={(e) => setForm({ ...form, activity_type: e.target.value })} required />
                </div>
                <div className="space-y-2">
                  <Label>Intensité</Label>
                  <Select value={form.intensity} onValueChange={(v) => setForm({ ...form, intensity: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(intensityLabels).map(([k, v]) => (
                        <SelectItem key={k} value={k}>{v}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Durée (min)</Label>
                    <Input type="number" value={form.duration_minutes} onChange={(e) => setForm({ ...form, duration_minutes: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Calories brûlées</Label>
                    <Input type="number" value={form.calories_burned} onChange={(e) => setForm({ ...form, calories_burned: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Distance (km)</Label>
                    <Input type="number" step="0.01" value={form.distance_km} onChange={(e) => setForm({ ...form, distance_km: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Pas</Label>
                    <Input type="number" value={form.steps} onChange={(e) => setForm({ ...form, steps: e.target.value })} />
                  </div>
                </div>
                <Button type="submit" className="w-full">Enregistrer</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {entries.length === 0 ? (
          <Card className="border-border/40">
            <CardContent className="p-8 text-center text-muted-foreground">
              Aucune activité enregistrée aujourd'hui.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {entries.map((entry) => (
              <Card key={entry.id} className="border-border/40">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">{entry.activity_type}</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {intensityLabels[entry.intensity]} · {entry.duration_minutes} min · {entry.calories_burned} kcal
                      {entry.distance_km ? ` · ${entry.distance_km} km` : ""}
                      {entry.steps ? ` · ${entry.steps} pas` : ""}
                    </p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(entry.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default Activity;
