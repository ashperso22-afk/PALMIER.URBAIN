import TricolorBar from "./TricolorBar";

const OfficialHeader = () => {
  return (
    <header className="w-full">
      <TricolorBar />
      <div className="bg-card border-b border-border">
        <div className="container max-w-5xl mx-auto px-4 py-4 flex items-center gap-3">
          <div className="flex flex-col items-center leading-none">
            <span className="text-2xl font-bold tracking-tight text-primary">RF</span>
          </div>
          <div className="h-8 w-px bg-border" />
          <div>
            <h1 className="text-lg font-bold text-primary tracking-tight">AMD GENRATION</h1>
            <p className="text-xs text-muted-foreground">Portail de traitement de données</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default OfficialHeader;
