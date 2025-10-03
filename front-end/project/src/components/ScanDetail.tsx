import { useEffect, useState } from 'react';
import { ArrowLeft, RefreshCw, AlertCircle, CheckCircle, Clock, Loader2 } from 'lucide-react';
import { getScan } from '../lib/api';
import type { ScanDetail as ScanDetailType, FindingSeverity } from '../types/api';
import { SeverityBadge } from './SeverityBadge';

interface ScanDetailProps {
  scanId: string;
  onBack: () => void;
}

export function ScanDetail({ scanId, onBack }: ScanDetailProps) {
  const [scan, setScan] = useState<ScanDetailType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSeverity, setSelectedSeverity] = useState<FindingSeverity | 'all'>('all');

  const fetchScan = async () => {
    try {
      setError(null);
      const data = await getScan(scanId);
      setScan(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch scan');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScan();

    const interval = setInterval(() => {
      if (scan?.scan.status === 'queued' || scan?.scan.status === 'running') {
        fetchScan();
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [scanId, scan?.scan.status]);

  const getStatusIcon = () => {
    if (!scan) return null;

    switch (scan.scan.status) {
      case 'queued':
        return <Clock className="w-5 h-5 text-gray-500" />;
      case 'running':
        return <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />;
      case 'done':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'failed':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
    }
  };

  const getStatusColor = () => {
    if (!scan) return 'bg-gray-100 text-gray-800';

    switch (scan.scan.status) {
      case 'queued':
        return 'bg-gray-100 text-gray-800';
      case 'running':
        return 'bg-blue-100 text-blue-800';
      case 'done':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
    }
  };

  const filteredFindings = scan?.findings.filter(
    f => selectedSeverity === 'all' || f.severity === selectedSeverity
  ) || [];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-6 h-6 text-red-600" />
              <div>
                <h3 className="text-lg font-medium text-red-900">Error Loading Scan</h3>
                <p className="text-red-700 mt-1">{error}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!scan) return null;

  const severityCounts = Object.entries(scan.counts)
    .filter(([key]) => ['critical', 'high', 'medium', 'low', 'info'].includes(key))
    .map(([severity, count]) => ({ severity: severity as FindingSeverity, count }));

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>

        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-900">Scan Details</h1>
            <button
              onClick={fetchScan}
              className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-gray-500 mb-1">Scan ID</p>
              <p className="text-sm font-mono text-gray-900">{scan.scan.id}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Status</p>
              <div className="flex items-center gap-2">
                {getStatusIcon()}
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor()}`}>
                  {scan.scan.status.toUpperCase()}
                </span>
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Created</p>
              <p className="text-sm text-gray-900">
                {new Date(scan.scan.created_at).toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-6">
          {severityCounts.map(({ severity, count }) => (
            <button
              key={severity}
              onClick={() => setSelectedSeverity(selectedSeverity === severity ? 'all' : severity)}
              className={`bg-white rounded-lg border-2 p-4 transition-all ${
                selectedSeverity === severity
                  ? 'border-blue-500 shadow-md'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <p className="text-2xl font-bold text-gray-900 mb-1">{count}</p>
              <SeverityBadge severity={severity} />
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Tasks</h2>
            </div>
            <div className="divide-y divide-gray-200">
              {scan.tasks.length === 0 ? (
                <p className="px-6 py-4 text-sm text-gray-500">No tasks yet</p>
              ) : (
                scan.tasks.map((task) => (
                  <div key={task.id} className="px-6 py-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-900">{task.checker}</span>
                      <span className={`text-xs px-2 py-1 rounded ${
                        task.status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : task.status === 'running'
                          ? 'bg-blue-100 text-blue-800'
                          : task.status === 'failed'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {task.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">
                Findings
                {selectedSeverity !== 'all' && (
                  <span className="ml-2 text-sm font-normal text-gray-500">
                    (filtered by {selectedSeverity})
                  </span>
                )}
              </h2>
            </div>
            <div className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
              {filteredFindings.length === 0 ? (
                <p className="px-6 py-4 text-sm text-gray-500">
                  {selectedSeverity === 'all' ? 'No findings yet' : `No ${selectedSeverity} findings`}
                </p>
              ) : (
                filteredFindings.map((finding) => (
                  <div key={finding.id} className="px-6 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm text-gray-900 flex-1">{finding.title}</p>
                      <SeverityBadge severity={finding.severity} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
