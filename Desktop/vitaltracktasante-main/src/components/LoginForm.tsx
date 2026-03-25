import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Lock, Mail, LogIn } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const LoginForm = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulation — à remplacer par une vraie authentification
    setTimeout(() => {
      setIsLoading(false);
      toast({
        title: "Connexion",
        description: "L'authentification nécessite une connexion backend. Activez Lovable Cloud pour continuer.",
      });
    }, 1000);
  };

  return (
    <Card className="w-full max-w-md shadow-lg border-border/60">
      <CardHeader className="text-center pb-2 pt-8">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
          <Lock className="h-7 w-7 text-primary" />
        </div>
        <h2 className="text-xl font-bold text-foreground">Authentification du compte</h2>
        <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
          Veuillez saisir votre adresse mail et mot de passe afin d'authentifier votre compte.
          <br />
          Vous pourrez ensuite déposer votre dossier.
        </p>
      </CardHeader>
      <CardContent className="px-8 pb-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-medium text-foreground">
              Adresse e-mail <span className="text-accent">*</span>
            </Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                placeholder="exemple@email.fr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="pl-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-sm font-medium text-foreground">
              Mot de passe <span className="text-accent">*</span>
            </Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="pl-10"
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full gap-2"
            disabled={isLoading}
          >
            <LogIn className="h-4 w-4" />
            {isLoading ? "Connexion en cours..." : "Se connecter"}
          </Button>

          <div className="flex justify-between items-center text-sm pt-1">
            <a href="#" className="text-primary hover:underline font-medium">
              Mot de passe oublié ?
            </a>
            <a href="#" className="text-primary hover:underline font-medium">
              Créer un compte
            </a>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default LoginForm;
