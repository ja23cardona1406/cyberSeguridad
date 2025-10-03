import type { ScanCreate, ScanSummary, ScanDetail } from '../types/api';
import { supabase } from './supabase';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const text = await response.text();
    throw new ApiError(response.status, text || response.statusText);
  }
  return response.json();
}

export async function createScan(body: ScanCreate): Promise<ScanSummary> {
  const { data: scan, error: scanError } = await supabase
    .from('scans')
    .insert({
      status: 'queued',
      mode: body.mode,
      counts: {}
    })
    .select()
    .single();

  if (scanError || !scan) {
    throw new Error(scanError?.message || 'Failed to create scan in database');
  }

  for (const target of body.targets) {
    const { error: targetError } = await supabase
      .from('targets')
      .insert({
        scan_id: scan.id,
        kind: target.kind,
        engine: target.engine,
        host: target.host,
        port: target.port,
        meta: target.meta || {}
      });

    if (targetError) {
      throw new Error(targetError.message);
    }
  }

  try {
    const response = await fetch(`${API_URL}/scan/db`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
    const gatewayResult = await handleResponse<ScanSummary>(response);

    await supabase
      .from('scans')
      .update({
        external_id: gatewayResult.scan_id,
        status: gatewayResult.status,
        counts: gatewayResult.counts
      })
      .eq('id', scan.id);

    return {
      scan_id: scan.id,
      status: gatewayResult.status,
      counts: gatewayResult.counts
    };
  } catch (error) {
    return {
      scan_id: scan.id,
      status: 'queued',
      counts: {}
    };
  }
}

export async function getScan(id: string): Promise<ScanDetail> {
  const { data: scan, error: scanError } = await supabase
    .from('scans')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (scanError) {
    throw new Error(scanError.message);
  }

  if (!scan) {
    throw new Error('Scan not found');
  }

  if (scan.external_id) {
    try {
      const response = await fetch(`${API_URL}/scans/${scan.external_id}`);
      const gatewayDetail = await handleResponse<ScanDetail>(response);

      await supabase
        .from('scans')
        .update({
          status: gatewayDetail.scan.status,
          counts: gatewayDetail.counts,
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      for (const task of gatewayDetail.tasks) {
        await supabase
          .from('tasks')
          .upsert({
            external_id: task.id,
            scan_id: id,
            checker: task.checker,
            status: task.status
          }, {
            onConflict: 'external_id'
          });
      }

      for (const finding of gatewayDetail.findings) {
        await supabase
          .from('findings')
          .upsert({
            external_id: finding.id,
            scan_id: id,
            severity: finding.severity,
            title: finding.title
          }, {
            onConflict: 'external_id'
          });
      }

      return gatewayDetail;
    } catch (error) {
      console.warn('Gateway unavailable, using local data');
    }
  }

  const { data: tasks } = await supabase
    .from('tasks')
    .select('*')
    .eq('scan_id', id);

  const { data: findings } = await supabase
    .from('findings')
    .select('*')
    .eq('scan_id', id);

  return {
    scan: {
      id: scan.id,
      status: scan.status,
      mode: scan.mode,
      created_at: scan.created_at
    },
    tasks: (tasks || []).map(t => ({
      id: t.id,
      checker: t.checker,
      status: t.status
    })),
    findings: (findings || []).map(f => ({
      id: f.id,
      severity: f.severity as any,
      title: f.title
    })),
    counts: (scan.counts as Record<string, number>) || {}
  };
}

export async function getAllScans() {
  const { data, error } = await supabase
    .from('scans')
    .select(`
      *,
      targets (count),
      findings (count)
    `)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function checkHealth(): Promise<{ status: string }> {
  const response = await fetch(`${API_URL}/health`);
  return handleResponse<{ status: string }>(response);
}
