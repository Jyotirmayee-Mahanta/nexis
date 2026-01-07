import { useCallback, useState } from 'react';
import { Upload, FileText, X, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { SAMPLE_CSV } from '@/lib/mock-data';

interface CSVUploaderProps {
  onUpload: (content: string) => void;
  hasData: boolean;
  onClear: () => void;
}

export function CSVUploader({ onUpload, hasData, onClear }: CSVUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files && files[0]) {
      handleFile(files[0]);
    }
  }, []);

  const handleFile = (file: File) => {
    if (!file.name.endsWith('.csv')) {
      return;
    }
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      onUpload(content);
    };
    reader.readAsText(file);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      handleFile(files[0]);
    }
  };

  const loadSampleData = () => {
    setFileName('sample-transactions.csv');
    onUpload(SAMPLE_CSV);
  };

  if (hasData) {
    return (
      <Card variant="outlined" size="sm" className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <FileText className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="font-medium text-sm">{fileName || 'transactions.csv'}</p>
            <p className="text-xs text-muted-foreground">Data loaded successfully</p>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={() => { onClear(); setFileName(null); }}>
          <X className="w-4 h-4" />
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      <Card
        variant="ghost"
        size="lg"
        className={cn(
          "border-2 border-dashed cursor-pointer transition-all duration-200",
          isDragging 
            ? "border-primary bg-primary/5" 
            : "border-border hover:border-primary/50 hover:bg-muted/30"
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => document.getElementById('csv-input')?.click()}
      >
        <div className="flex flex-col items-center justify-center py-6 text-center">
          <div className={cn(
            "w-14 h-14 rounded-full flex items-center justify-center mb-4 transition-colors",
            isDragging ? "bg-primary/20" : "bg-muted"
          )}>
            <Upload className={cn(
              "w-6 h-6 transition-colors",
              isDragging ? "text-primary" : "text-muted-foreground"
            )} />
          </div>
          <p className="font-medium text-foreground">Drop your UPI CSV here</p>
          <p className="text-sm text-muted-foreground mt-1">
            or click to browse
          </p>
          <p className="text-xs text-muted-foreground mt-3">
            Required: date, amount, type, category, merchant
          </p>
        </div>
        <input
          id="csv-input"
          type="file"
          accept=".csv"
          className="hidden"
          onChange={handleFileInput}
        />
      </Card>
      
      <Button 
        variant="outline" 
        className="w-full gap-2" 
        onClick={loadSampleData}
      >
        <Sparkles className="w-4 h-4" />
        Load Sample Data
      </Button>
    </div>
  );
}
