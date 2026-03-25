import AppLayout from "@/components/AppLayout";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { HelpCircle, Mail, MessageSquare, Smartphone, Activity, Shield, Users } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

const faqSections = [
  {
    title: "Général",
    icon: HelpCircle,
    items: [
      { q: "Comment fonctionne VitalTrack ?", a: "VitalTrack vous permet de suivre votre alimentation, activité physique et bien-être mental au quotidien. Connectez vos capteurs ou saisissez manuellement vos données pour un suivi complet." },
      { q: "Mes données sont-elles sécurisées ?", a: "Oui, toutes vos données sont chiffrées et stockées de manière sécurisée. Seul vous avez accès à vos informations personnelles." },
      { q: "L'application est-elle gratuite ?", a: "VitalTrack propose une version gratuite avec toutes les fonctionnalités de base. Des options premium seront disponibles prochainement." },
    ],
  },
  {
    title: "Capteurs & Intégration",
    icon: Smartphone,
    items: [
      { q: "Comment connecter les capteurs de mon téléphone ?", a: "VitalTrack utilise les capteurs natifs de votre appareil (accéléromètre, podomètre) via l'application mobile. Installez l'app native pour un suivi automatique de vos pas et étages." },
      { q: "Quels capteurs sont supportés ?", a: "Nous supportons l'accéléromètre (pas), le baromètre (étages montés), et le GPS (distance parcourue) sur les appareils compatibles." },
      { q: "Les données des capteurs sont-elles en temps réel ?", a: "Oui, les données sont synchronisées en temps réel lorsque l'application native est active. En arrière-plan, la synchronisation se fait périodiquement." },
    ],
  },
  {
    title: "Suivi de santé",
    icon: Activity,
    items: [
      { q: "Comment sont calculées les calories ?", a: "Les calories consommées sont basées sur vos entrées alimentaires. Les calories brûlées prennent en compte le type d'activité, la durée et l'intensité." },
      { q: "Comment fonctionne le suivi du sommeil ?", a: "Entrez vos heures de coucher et de réveil, ainsi que la qualité perçue de votre sommeil. L'app calcule la durée et suit vos tendances." },
      { q: "Puis-je exporter mes données ?", a: "L'export de données sera disponible prochainement. Vous pourrez exporter en CSV ou PDF." },
    ],
  },
  {
    title: "Communauté",
    icon: Users,
    items: [
      { q: "Comment fonctionne le forum ?", a: "Le forum permet d'échanger avec d'autres utilisateurs sur la nutrition, le fitness et le bien-être. Vous pouvez publier, commenter et aimer les posts." },
      { q: "Puis-je signaler un contenu inapproprié ?", a: "Oui, un système de signalement sera bientôt disponible. En attendant, contactez le support." },
    ],
  },
  {
    title: "Confidentialité",
    icon: Shield,
    items: [
      { q: "Qui peut voir mes données de santé ?", a: "Personne d'autre que vous. Vos données de santé sont privées par défaut et ne sont jamais partagées sans votre consentement explicite." },
      { q: "Comment supprimer mon compte ?", a: "Contactez le support technique pour demander la suppression de votre compte et de toutes vos données associées." },
    ],
  },
];

const FAQ = () => {
  const { toast } = useToast();
  const [supportForm, setSupportForm] = useState({ subject: "", message: "" });

  const handleSupport = (e: React.FormEvent) => {
    e.preventDefault();
    toast({ title: "Message envoyé", description: "Notre équipe vous répondra sous 48h." });
    setSupportForm({ subject: "", message: "" });
  };

  return (
    <AppLayout>
      <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground flex items-center gap-2">
            <HelpCircle className="h-6 w-6 text-primary" /> FAQ & Support
          </h1>
          <p className="text-muted-foreground mt-1">Trouvez des réponses ou contactez-nous</p>
        </div>

        {/* FAQ Sections */}
        {faqSections.map((section) => (
          <Card key={section.title} className="border-border/40">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <section.icon className="h-5 w-5 text-primary" /> {section.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible>
                {section.items.map((item, i) => (
                  <AccordionItem key={i} value={`${section.title}-${i}`}>
                    <AccordionTrigger className="text-sm text-left">{item.q}</AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground">{item.a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        ))}

        {/* Support Form */}
        <Card className="border-border/40">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Mail className="h-5 w-5 text-primary" /> Contacter le support
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSupport} className="space-y-4">
              <div className="space-y-2">
                <Input placeholder="Sujet" value={supportForm.subject} onChange={(e) => setSupportForm({ ...supportForm, subject: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Textarea placeholder="Décrivez votre problème..." value={supportForm.message} onChange={(e) => setSupportForm({ ...supportForm, message: e.target.value })} required rows={4} />
              </div>
              <Button type="submit" className="w-full gap-2"><MessageSquare className="h-4 w-4" /> Envoyer</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

export default FAQ;
