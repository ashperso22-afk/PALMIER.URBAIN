import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import AppLayout from "@/components/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Apple, Dumbbell, Brain, Flame, Moon, Footprints, Building2, Droplets, TrendingUp } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import ActivityRing from "@/components/ActivityRing";
import { Progress } from "@/components/ui/progress";

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    calories: 0, caloriesBurned: 0, activities: 0, avgMood: 0, sleepHours: 0,
    steps: 0, proteins: 0, carbs: 0, fats: 0,
  });
  const today = new Date().toISOString().split("T")[0];

  // Goals
  const goals = { calories: 2000, steps: 10000, caloriesBurned: 500, water: 8, floors: 10 };

  useEffect(() => {
    if (!user) return;
    const fetchStats = async () => {
      const [nutrition, activity, wellness] = await Promise.all([
        supabase.from("nutrition_entries").select("calories, proteins, carbs, fats").eq("user_id", user.id).gte("logged_at", today),
        supabase.from("activity_entries").select("calories_burned, duration_minutes, steps").eq("user_id", user.id).gte("logged_at", today),
        supabase.from("wellness_entries").select("mood_score, sleep_hours").eq("user_id", user.id).gte("logged_at", today),
      ]);

      const totalCalories = nutrition.data?.reduce((s, e) => s + (e.calories || 0), 0) || 0;
      const totalProteins = nutrition.data?.reduce((s, e) => s + (Number(e.proteins) || 0), 0) || 0;
      const totalCarbs = nutrition.data?.reduce((s, e) => s + (Number(e.carbs) || 0), 0) || 0;
      const totalFats = nutrition.data?.reduce((s, e) => s + (Number(e.fats) || 0), 0) || 0;
      const totalCaloriesBurned = activity.data?.reduce((s, e) => s + (e.calories_burned || 0), 0) || 0;
      const totalSteps = activity.data?.reduce((s, e) => s + (e.steps || 0), 0) || 0;
      const totalActivities = activity.data?.length || 0;
      const avgMood = wellness.data?.length ? Math.round(wellness.data.reduce((s, e) => s + e.mood_score, 0) / wellness.data.length) : 0;
      const sleepHours = wellness.data?.length ? +(wellness.data.reduce((s, e) => s + (Number(e.sleep_hours) || 0), 0) / wellness.data.length).toFixed(1) : 0;

      setStats({ calories: totalCalories, caloriesBurned: totalCaloriesBurned, activities: totalActivities, avgMood, sleepHours, steps: totalSteps, proteins: totalProteins, carbs: totalCarbs, fats: totalFats });
    };
    fetchStats();
  }, [user, today]);

  return (
    <AppLayout>
      <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground">
            Résumé du jour 🏃
          </h1>
          <p className="text-muted-foreground mt-1">
            {format(new Date(), "EEEE d MMMM yyyy", { locale: fr })}
          </p>
        </div>

        {/* Activity Rings */}
        <Card className="border-border/40 overflow-hidden">
          <div className="bg-gradient-to-br from-card to-secondary/30 p-6">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-5">Anneaux d'activité</h2>
            <div className="flex flex-wrap justify-center gap-6 sm:gap-10">
              <ActivityRing
                progress={(stats.caloriesBurned / goals.caloriesBurned) * 100}
                color="hsl(var(--health-orange))"
                label="Calories brûlées"
                value={`${stats.caloriesBurned}`}
                icon={<Flame className="h-4 w-4 text-health-orange" />}
                size={110}
                strokeWidth={9}
              />
              <ActivityRing
                progress={(stats.steps / goals.steps) * 100}
                color="hsl(var(--health-green))"
                label="Pas"
                value={`${stats.steps.toLocaleString()}`}
                icon={<Footprints className="h-4 w-4 text-health-green" />}
                size={110}
                strokeWidth={9}
              />
              <ActivityRing
                progress={stats.avgMood ? (stats.avgMood / 10) * 100 : 0}
                color="hsl(var(--health-purple))"
                label="Humeur"
                value={stats.avgMood ? `${stats.avgMood}/10` : "—"}
                icon={<Brain className="h-4 w-4 text-health-purple" />}
                size={110}
                strokeWidth={9}
              />
              <ActivityRing
                progress={stats.sleepHours ? (stats.sleepHours / 8) * 100 : 0}
                color="hsl(var(--health-blue))"
                label="Sommeil"
                value={stats.sleepHours ? `${stats.sleepHours}h` : "—"}
                icon={<Moon className="h-4 w-4 text-health-blue" />}
                size={110}
                strokeWidth={9}
              />
            </div>
          </div>
        </Card>

        {/* Quick Stats Grid */}
        <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Pas", value: stats.steps.toLocaleString(), goal: `/ ${goals.steps.toLocaleString()}`, progress: (stats.steps / goals.steps) * 100, icon: Footprints, color: "text-health-green", bg: "bg-health-green/10" },
            { label: "Calories", value: `${stats.calories}`, goal: `/ ${goals.calories} kcal`, progress: (stats.calories / goals.calories) * 100, icon: Apple, color: "text-health-orange", bg: "bg-health-orange/10" },
            { label: "Séances", value: `${stats.activities}`, goal: "aujourd'hui", progress: Math.min(stats.activities * 33, 100), icon: Dumbbell, color: "text-health-blue", bg: "bg-health-blue/10" },
            { label: "Sommeil", value: stats.sleepHours ? `${stats.sleepHours}h` : "—", goal: "/ 8h", progress: stats.sleepHours ? (stats.sleepHours / 8) * 100 : 0, icon: Moon, color: "text-health-pink", bg: "bg-health-pink/10" },
          ].map((stat) => (
            <Card key={stat.label} className="border-border/40">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className={`rounded-lg p-1.5 ${stat.bg}`}>
                    <stat.icon className={`h-4 w-4 ${stat.color}`} />
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">{stat.label}</span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-xl font-bold text-foreground">{stat.value}</span>
                  <span className="text-xs text-muted-foreground">{stat.goal}</span>
                </div>
                <Progress value={Math.min(stat.progress, 100)} className="h-1.5 mt-2" />
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Nutrition Breakdown */}
        <Card className="border-border/40">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Apple className="h-5 w-5 text-health-orange" /> Nutrition du jour
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 text-center">
              {[
                { label: "Protéines", value: `${stats.proteins}g`, color: "bg-health-blue" },
                { label: "Glucides", value: `${stats.carbs}g`, color: "bg-health-orange" },
                { label: "Lipides", value: `${stats.fats}g`, color: "bg-health-pink" },
              ].map((macro) => (
                <div key={macro.label} className="space-y-1">
                  <div className={`h-1.5 rounded-full ${macro.color} mx-auto w-12 opacity-60`} />
                  <p className="text-lg font-bold text-foreground">{macro.value}</p>
                  <p className="text-xs text-muted-foreground">{macro.label}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Feature Cards */}
        <div className="grid gap-3 md:grid-cols-3">
          {[
            { title: "Alimentation", desc: "Suivez vos repas et macros", icon: Apple, color: "text-health-green", link: "/nutrition" },
            { title: "Activité", desc: "Exercices, pas et calories", icon: Dumbbell, color: "text-health-blue", link: "/activity" },
            { title: "Bien-être", desc: "Humeur, sommeil et gratitude", icon: Brain, color: "text-health-purple", link: "/wellness" },
          ].map((card) => (
            <Card key={card.title} className="border-border/40 hover:shadow-md transition-shadow cursor-pointer group" onClick={() => window.location.href = card.link}>
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl p-2.5 bg-secondary group-hover:bg-primary/10 transition-colors">
                    <card.icon className={`h-5 w-5 ${card.color}`} />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{card.title}</p>
                    <p className="text-xs text-muted-foreground">{card.desc}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppLayout>
  );
};

export default Dashboard;
