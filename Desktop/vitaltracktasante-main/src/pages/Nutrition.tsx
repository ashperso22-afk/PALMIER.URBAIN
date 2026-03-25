import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import AppLayout from "@/components/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Apple } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface NutritionEntry {
  id: string;
  meal_type: string;
  food_name: string;
  calories: number;
  proteins: number;
  carbs: number;
  fats: number;
  logged_at: string;
}

const mealLabels: Record<string, string> = {
  breakfast: "🌅 Petit-déjeuner",
  lunch: "☀️ Déjeuner",
  dinner: "🌙 Dîner",
  snack: "🍎 Collation",
};

const Nutrition = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [entries, setEntries] = useState<NutritionEntry[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ meal_type: "lunch", food_name: "", calories: "", proteins: "", carbs: "", fats: "" });

  const fetchEntries = async () => {
    if (!user) return;
    const today = new Date().toISOString().split("T")[0];
    const { data } = await supabase.from("nutrition_entries").select("*").eq("user_id", user.id).gte("logged_at", today).order("logged_at", { ascending: false });
    setEntries((data as NutritionEntry[]) || []);
  };

  useEffect(() => { fetchEntries(); }, [user]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const { error } = await supabase.from("nutrition_entries").insert({
      user_id: user.id,
      meal_type: form.meal_type,
      food_name: form.food_name,
      calories: parseInt(form.calories) || 0,
      proteins: parseFloat(form.proteins) || 0,
      carbs: parseFloat(form.carbs) || 0,
      fats: parseFloat(form.fats) || 0,
    });
    if (error) {
      toast({ title: "Erreur", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Ajouté !" });
      setOpen(false);
      setForm({ meal_type: "lunch", food_name: "", calories: "", proteins: "", carbs: "", fats: "" });
      fetchEntries();
    }
  };

  const handleDelete = async (id: string) => {
    await supabase.from("nutrition_entries").delete().eq("id", id);
    fetchEntries();
  };

  const totalCalories = entries.reduce((s, e) => s + (e.calories || 0), 0);

  return (
    <AppLayout>
      <div className="p-6 max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold font-display text-foreground flex items-center gap-2">
              <Apple className="h-6 w-6 text-health-green" /> Alimentation
            </h1>
            <p className="text-muted-foreground mt-1">Total : {totalCalories} kcal aujourd'hui</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2"><Plus className="h-4 w-4" /> Ajouter</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Ajouter un aliment</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAdd} className="space-y-4">
                <div className="space-y-2">
                  <Label>Type de repas</Label>
                  <Select value={form.meal_type} onValueChange={(v) => setForm({ ...form, meal_type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(mealLabels).map(([k, v]) => (
                        <SelectItem key={k} value={k}>{v}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Aliment</Label>
                  <Input placeholder="ex: Salade César" value={form.food_name} onChange={(e) => setForm({ ...form, food_name: e.target.value })} required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Calories (kcal)</Label>
                    <Input type="number" value={form.calories} onChange={(e) => setForm({ ...form, calories: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Protéines (g)</Label>
                    <Input type="number" step="0.1" value={form.proteins} onChange={(e) => setForm({ ...form, proteins: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Glucides (g)</Label>
                    <Input type="number" step="0.1" value={form.carbs} onChange={(e) => setForm({ ...form, carbs: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Lipides (g)</Label>
                    <Input type="number" step="0.1" value={form.fats} onChange={(e) => setForm({ ...form, fats: e.target.value })} />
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
              Aucun repas enregistré aujourd'hui. Commencez par ajouter un aliment !
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {entries.map((entry) => (
              <Card key={entry.id} className="border-border/40">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{mealLabels[entry.meal_type]}</p>
                    <p className="font-medium text-foreground">{entry.food_name}</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {entry.calories} kcal · P:{entry.proteins}g · G:{entry.carbs}g · L:{entry.fats}g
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

export default Nutrition;
