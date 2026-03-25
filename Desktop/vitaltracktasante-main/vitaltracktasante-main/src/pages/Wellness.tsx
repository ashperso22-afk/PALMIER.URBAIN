import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import AppLayout from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Plus, Trash2, Brain } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface WellnessEntry {
  id: string;
  mood_score: number;
  energy_level: number | null;
  stress_level: number | null;
  sleep_hours: number | null;
  sleep_quality: number | null;
  gratitude_notes: string | null;
  journal_entry: string | null;
  logged_at: string;
}

const moodEmoji = (score: number) => {
  if (score <= 2) return "😢";
  if (score <= 4) return "😕";
  if (score <= 6) return "😐";
  if (score <= 8) return "😊";
  return "😄";
};

const Wellness = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [entries, setEntries] = useState<WellnessEntry[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    mood_score: 5, energy_level: 5, stress_level: 5,
    sleep_hours: "", sleep_quality: 5, gratitude_notes: "", journal_entry: ""
  });

  const fetchEntries = async () => {
    if (!user) return;
    const today = new Date().toISOString().split("T")[0];
    const { data } = await supabase.from("wellness_entries").select("*").eq("user_id", user.id).gte("logged_at", today).order("logged_at", { ascending: false });
    setEntries((data as WellnessEntry[]) || []);
  };

  useEffect(() => { fetchEntries(); }, [user]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const { error } = await supabase.from("wellness_entries").insert({
      user_id: user.id,
      mood_score: form.mood_score,
      energy_level: form.energy_level,
      stress_level: form.stress_level,
      sleep_hours: form.sleep_hours ? parseFloat(form.sleep_hours) : null,
      sleep_quality: form.sleep_quality,
      gratitude_notes: form.gratitude_notes || null,
      journal_entry: form.journal_entry || null,
    });
    if (error) {
      toast({ title: "Erreur", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Enregistré !" });
      setOpen(false);
      setForm({ mood_score: 5, energy_level: 5, stress_level: 5, sleep_hours: "", sleep_quality: 5, gratitude_notes: "", journal_entry: "" });
      fetchEntries();
    }
  };

  const handleDelete = async (id: string) => {
    await supabase.from("wellness_entries").delete().eq("id", id);
    fetchEntries();
  };

  return (
    <AppLayout>
      <div className="p-6 max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold font-display text-foreground flex items-center gap-2">
              <Brain className="h-6 w-6 text-health-purple" /> Bien-être mental
            </h1>
            <p className="text-muted-foreground mt-1">Suivez votre humeur et votre bien-être</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2"><Plus className="h-4 w-4" /> Ajouter</Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Comment vous sentez-vous ?</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAdd} className="space-y-5">
                <div className="space-y-3">
                  <Label>Humeur : {moodEmoji(form.mood_score)} {form.mood_score}/10</Label>
                  <Slider value={[form.mood_score]} onValueChange={([v]) => setForm({ ...form, mood_score: v })} min={1} max={10} step={1} />
                </div>
                <div className="space-y-3">
                  <Label>Niveau d'énergie : {form.energy_level}/10</Label>
                  <Slider value={[form.energy_level]} onValueChange={([v]) => setForm({ ...form, energy_level: v })} min={1} max={10} step={1} />
                </div>
                <div className="space-y-3">
                  <Label>Niveau de stress : {form.stress_level}/10</Label>
                  <Slider value={[form.stress_level]} onValueChange={([v]) => setForm({ ...form, stress_level: v })} min={1} max={10} step={1} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Heures de sommeil</Label>
                    <Input type="number" step="0.5" placeholder="7.5" value={form.sleep_hours} onChange={(e) => setForm({ ...form, sleep_hours: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Qualité du sommeil : {form.sleep_quality}/10</Label>
                    <Slider value={[form.sleep_quality]} onValueChange={([v]) => setForm({ ...form, sleep_quality: v })} min={1} max={10} step={1} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Gratitude</Label>
                  <Textarea placeholder="De quoi êtes-vous reconnaissant(e) ?" value={form.gratitude_notes} onChange={(e) => setForm({ ...form, gratitude_notes: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Journal</Label>
                  <Textarea placeholder="Comment s'est passée votre journée ?" value={form.journal_entry} onChange={(e) => setForm({ ...form, journal_entry: e.target.value })} />
                </div>
                <Button type="submit" className="w-full">Enregistrer</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {entries.length === 0 ? (
          <Card className="border-border/40">
            <CardContent className="p-8 text-center text-muted-foreground">
              Aucune entrée aujourd'hui. Prenez un moment pour évaluer votre bien-être !
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {entries.map((entry) => (
              <Card key={entry.id} className="border-border/40">
                <CardContent className="p-4 flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="font-medium text-foreground text-lg">{moodEmoji(entry.mood_score)} Humeur : {entry.mood_score}/10</p>
                    <p className="text-sm text-muted-foreground">
                      Énergie : {entry.energy_level}/10 · Stress : {entry.stress_level}/10
                      {entry.sleep_hours ? ` · Sommeil : ${entry.sleep_hours}h (${entry.sleep_quality}/10)` : ""}
                    </p>
                    {entry.gratitude_notes && <p className="text-sm text-foreground mt-2">🙏 {entry.gratitude_notes}</p>}
                    {entry.journal_entry && <p className="text-sm text-muted-foreground mt-1">📝 {entry.journal_entry}</p>}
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

export default Wellness;
