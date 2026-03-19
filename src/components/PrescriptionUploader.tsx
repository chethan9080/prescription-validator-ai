import { useState, useCallback, type DragEvent, type ChangeEvent } from 'react';
import { Upload, FileText, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { api } from '@/lib/apiClient';
import { toast } from 'sonner';

export interface Medicine {
  name: string;
  dosage: string | null;
  frequency: string | null;
  status: 'safe' | 'warning' | 'critical';
  notes?: string;
}

export interface ExtractionResult {
  prescriptionId: number;
  medicines: Medicine[];
  overallStatus: 'safe' | 'warning' | 'critical';
  summary: string;
}

interface UploadResponse {
  status: string;
  data: { id: number; medicines: { name: string; dosage: string | null; frequency: string | null }[] };
}

interface ResultResponse {
  status: string;
  data: {
    medicines: { name: string; dosage: string | null; frequency: string | null }[];
    validation: {
      risk_level: 'LOW' | 'MEDIUM' | 'HIGH';
      risk_label: string;
      interaction_flags: { type: string; severity: string; drugs: string[]; reason: string }[];
    } | null;
  };
}

const RISK_TO_STATUS: Record<string, 'safe' | 'warning' | 'critical'> = {
  LOW: 'safe', MEDIUM: 'warning', HIGH: 'critical',
};

interface Props {
  onResult: (result: ExtractionResult) => void;
  isProcessing: boolean;
  setIsProcessing: (v: boolean) => void;
}

export function PrescriptionUploader({ onResult, isProcessing, setIsProcessing }: Props) {
  const [dragActive, setDragActive] = useState(false);

  const processFile = useCallback(async (file: File) => {
    if (!file.type.match(/image\/(png|jpe?g|webp)|application\/pdf/)) {
      toast.error('Please upload an image (PNG, JPG) or PDF file');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File must be under 10MB');
      return;
    }

    setIsProcessing(true);
    try {
      // 1. Upload file
      const formData = new FormData();
      formData.append('file', file);
      const uploadRes = await api.upload<UploadResponse>('/prescriptions', formData);
      const prescriptionId = uploadRes.data.id;

      // 2. Trigger validation
      await api.post(`/prescriptions/${prescriptionId}/validate`, {});

      // 3. Fetch full result
      const resultRes = await api.get<ResultResponse>(`/results/${prescriptionId}`);
      const { medicines, validation } = resultRes.data;

      const overallStatus = validation ? RISK_TO_STATUS[validation.risk_level] : 'safe';

      // Map each medicine — flag it if it appears in any interaction
      const flaggedDrugs = new Set(
        (validation?.interaction_flags ?? []).flatMap((f) => f.drugs.map((d) => d.toLowerCase()))
      );

      const mappedMedicines: Medicine[] = medicines.map((m) => {
        const flagged = flaggedDrugs.has(m.name.toLowerCase());
        const flags = (validation?.interaction_flags ?? []).filter((f) =>
          f.drugs.some((d) => d.toLowerCase() === m.name.toLowerCase())
        );
        return {
          name: m.name,
          dosage: m.dosage,
          frequency: m.frequency,
          status: flagged ? RISK_TO_STATUS[flags[0]?.severity ?? 'LOW'] : 'safe',
          notes: flags.map((f) => f.reason).join('; ') || undefined,
        };
      });

      const summary = validation
        ? `${validation.risk_label} — ${validation.interaction_flags.length} issue(s) found`
        : 'No validation data available';

      onResult({ prescriptionId, medicines: mappedMedicines, overallStatus, summary });
      toast.success('Prescription analyzed successfully');
    } catch (err: unknown) {
      console.error('Processing error:', err);
      toast.error(err instanceof Error ? err.message : 'Failed to process prescription');
    } finally {
      setIsProcessing(false);
    }
  }, [onResult, setIsProcessing]);

  const handleDrop = useCallback((e: DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, [processFile]);

  const handleFileInput = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = '';
  }, [processFile]);

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
      onDragLeave={() => setDragActive(false)}
      onDrop={handleDrop}
      className={cn(
        'relative flex flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed p-12 transition-all cursor-pointer',
        dragActive ? 'border-primary bg-primary/5 scale-[1.01]' : 'border-border hover:border-primary/50 hover:bg-muted/50',
        isProcessing && 'pointer-events-none opacity-60'
      )}
      onClick={() => !isProcessing && document.getElementById('file-input')?.click()}
    >
      <input
        id="file-input"
        type="file"
        accept="image/png,image/jpeg,image/webp,application/pdf"
        className="hidden"
        onChange={handleFileInput}
        disabled={isProcessing}
      />
      {isProcessing ? (
        <>
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
          <p className="text-lg font-medium text-foreground">Analyzing prescription…</p>
          <p className="text-sm text-muted-foreground">Extracting medicines and validating</p>
        </>
      ) : (
        <>
          <div className="rounded-full bg-primary/10 p-4">
            <Upload className="w-8 h-8 text-primary" />
          </div>
          <div className="text-center">
            <p className="text-lg font-medium text-foreground">Upload Prescription</p>
            <p className="text-sm text-muted-foreground mt-1">
              Drag & drop or click to select — PNG, JPG, or PDF
            </p>
          </div>
          <Button variant="outline" size="sm" className="mt-2">
            <FileText className="w-4 h-4 mr-2" />
            Browse Files
          </Button>
        </>
      )}
    </div>
  );
}
