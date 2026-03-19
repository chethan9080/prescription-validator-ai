import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { PrescriptionUploader, type ExtractionResult } from "@/components/PrescriptionUploader";
import { ResultsTable } from "@/components/ResultsTable";
import { Shield, LogOut, RotateCcw } from "lucide-react";
import { toast } from "sonner";

export default function Dashboard() {
  const [result, setResult] = useState<ExtractionResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    toast.success("Signed out");
  };

  const handleReset = () => {
    setResult(null);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="rounded-full bg-primary/10 p-1.5">
              <Shield className="w-5 h-5 text-primary" />
            </div>
            <h1 className="text-lg font-bold text-foreground">Prescription Validator AI</h1>
          </div>
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </header>

      {/* Main */}
      <main className="container mx-auto px-4 py-8 max-w-4xl space-y-8">
        {!result ? (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-bold text-foreground">Validate a Prescription</h2>
              <p className="text-muted-foreground text-lg">
                Upload a prescription image or PDF to extract and validate medicines
              </p>
            </div>
            <PrescriptionUploader
              onResult={setResult}
              isProcessing={isProcessing}
              setIsProcessing={setIsProcessing}
            />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-foreground">Analysis Results</h2>
              <Button variant="outline" onClick={handleReset}>
                <RotateCcw className="w-4 h-4 mr-2" />
                New Prescription
              </Button>
            </div>
            <ResultsTable result={result} />
          </div>
        )}
      </main>
    </div>
  );
}
