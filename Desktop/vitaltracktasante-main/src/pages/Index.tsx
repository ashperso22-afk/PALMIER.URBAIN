import OfficialHeader from "@/components/OfficialHeader";
import OfficialFooter from "@/components/OfficialFooter";
import LoginForm from "@/components/LoginForm";

const Index = () => {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <OfficialHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <LoginForm />
      </main>
      <OfficialFooter />
    </div>
  );
};

export default Index;
