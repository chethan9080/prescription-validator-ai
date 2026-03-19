import { StatusBadge } from "@/components/StatusBadge";
import type { ExtractionResult } from "@/components/PrescriptionUploader";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Pill, AlertCircle } from "lucide-react";

interface Props {
  result: ExtractionResult;
}

export function ResultsTable({ result }: Props) {
  return (
    <div className="space-y-6">
      {/* Overall status */}
      <Card className="border-2">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center justify-between text-xl">
            <span className="flex items-center gap-2">
              <Pill className="w-5 h-5 text-primary" />
              Validation Result
            </span>
            <StatusBadge status={result.overallStatus} size="lg" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">{result.summary}</p>
        </CardContent>
      </Card>

      {/* Medicines table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Extracted Medicines ({result.medicines.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-base font-semibold">Medicine</TableHead>
                <TableHead className="text-base font-semibold">Dosage</TableHead>
                <TableHead className="text-base font-semibold">Frequency</TableHead>
                <TableHead className="text-base font-semibold">Status</TableHead>
                <TableHead className="text-base font-semibold">Notes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.medicines.map((med, i) => (
                <TableRow key={i} className="text-base">
                  <TableCell className="font-medium">{med.name}</TableCell>
                  <TableCell>{med.dosage}</TableCell>
                  <TableCell>{med.frequency}</TableCell>
                  <TableCell>
                    <StatusBadge status={med.status} size="sm" />
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm max-w-xs">
                    {med.notes && (
                      <span className="flex items-start gap-1">
                        <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                        {med.notes}
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
