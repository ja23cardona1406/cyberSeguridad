import { useState } from 'react';
import { Plus, Trash2, Database, Server } from 'lucide-react';
import type { Target, TargetKind, DbEngine } from '../types/api';

interface ScanFormProps {
  onSubmit: (targets: Target[]) => void;
  isLoading: boolean;
}

export function ScanForm({ onSubmit, isLoading }: ScanFormProps) {
  const [targets, setTargets] = useState<Target[]>([
    { kind: 'db', engine: 'postgres', host: '', port: 5432 }
  ]);

  const addTarget = () => {
    setTargets([...targets, { kind: 'db', engine: 'postgres', host: '', port: 5432 }]);
  };

  const removeTarget = (index: number) => {
    setTargets(targets.filter((_, i) => i !== index));
  };

  const updateTarget = (index: number, field: keyof Target, value: string | number) => {
    const newTargets = [...targets];
    const target = { ...newTargets[index] };

    if (field === 'kind') {
      target.kind = value as TargetKind;
      if (value === 'vm') {
        delete target.engine;
        target.port = 22;
      } else {
        target.engine = 'postgres';
        target.port = 5432;
      }
    } else if (field === 'engine') {
      target.engine = value as DbEngine;
      target.port = value === 'postgres' ? 5432 : 3306;
    } else if (field === 'host') {
      target.host = value as string;
    } else if (field === 'port') {
      target.port = value ? Number(value) : undefined;
    }

    newTargets[index] = target;
    setTargets(newTargets);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validTargets = targets.filter(t => t.host.trim());
    if (validTargets.length > 0) {
      onSubmit(validTargets);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        {targets.map((target, index) => (
          <div key={index} className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                Target {index + 1}
              </h3>
              {targets.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeTarget(index)}
                  className="text-red-600 hover:text-red-700 p-1"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type
                </label>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => updateTarget(index, 'kind', 'db')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md border transition-colors ${
                      target.kind === 'db'
                        ? 'bg-blue-50 border-blue-500 text-blue-700'
                        : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Database className="w-4 h-4" />
                    Database
                  </button>
                  <button
                    type="button"
                    onClick={() => updateTarget(index, 'kind', 'vm')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md border transition-colors ${
                      target.kind === 'vm'
                        ? 'bg-blue-50 border-blue-500 text-blue-700'
                        : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Server className="w-4 h-4" />
                    VM
                  </button>
                </div>
              </div>

              {target.kind === 'db' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Engine
                  </label>
                  <select
                    value={target.engine || 'postgres'}
                    onChange={(e) => updateTarget(index, 'engine', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="postgres">PostgreSQL</option>
                    <option value="mysql">MySQL</option>
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Host
                </label>
                <input
                  type="text"
                  value={target.host}
                  onChange={(e) => updateTarget(index, 'host', e.target.value)}
                  placeholder="10.0.0.10"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Port
                </label>
                <input
                  type="number"
                  value={target.port || ''}
                  onChange={(e) => updateTarget(index, 'port', e.target.value)}
                  placeholder={target.kind === 'vm' ? '22' : target.engine === 'postgres' ? '5432' : '3306'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={addTarget}
        className="w-full flex items-center justify-center gap-2 py-2 px-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-500 hover:text-blue-600 transition-colors"
      >
        <Plus className="w-5 h-5" />
        Add Target
      </button>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isLoading ? 'Creating Scan...' : 'Start Scan'}
      </button>
    </form>
  );
}
