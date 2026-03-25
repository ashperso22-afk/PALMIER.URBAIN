import TricolorBar from "./TricolorBar";

const OfficialFooter = () => {
  return (
    <footer className="w-full mt-auto">
      <div className="bg-card border-t border-border py-6">
        <div className="container max-w-5xl mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground">
            Portail officiel – AMD GENRATION © République Française
          </p>
          <div className="flex justify-center gap-6 mt-3 text-xs text-muted-foreground">
            <a href="#" className="hover:text-primary transition-colors">Mentions légales</a>
            <a href="#" className="hover:text-primary transition-colors">Politique de confidentialité</a>
            <a href="#" className="hover:text-primary transition-colors">Accessibilité</a>
            <a href="#" className="hover:text-primary transition-colors">Contact</a>
          </div>
        </div>
      </div>
      <TricolorBar />
    </footer>
  );
};

export default OfficialFooter;
