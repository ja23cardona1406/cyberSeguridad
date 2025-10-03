import { useState } from 'react';
import { Shield, ArrowLeft } from 'lucide-react';
import { createScan } from '../lib/api';
import { ScanForm } from './ScanForm';
import type { Target } from '../types/api';

interface CreateScanProps {
  onScanCreated: (scanId: string) => void;
  onBack?: () => void;
}

export function CreateScan({ onScanCreated, onBack }: CreateScanProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (targets: Target[]) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await createScan({
        targets,
        mode: 'queued',
      });

      onScanCreated(result.scan_id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create scan');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {onBack && (
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Dashboard
          </button>
        )}

        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-blue-600 p-3 rounded-xl">
              <Shield className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Create New Scan</h1>
          <p className="text-gray-600">Configure and launch security scans for your infrastructure</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}

          <ScanForm onSubmit={handleSubmit} isLoading={isLoading} />
        </div>

        <div className="mt-6 text-center text-sm text-gray-500">
          <p>Scans are processed in background and results will be available shortly</p>
        </div>
      </div>
    </div>
  );
}
