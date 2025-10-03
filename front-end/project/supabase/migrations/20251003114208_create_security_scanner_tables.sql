/*
  # Security Scanner Database Schema

  1. New Tables
    - `scans`
      - `id` (uuid, primary key) - Unique identifier for scan
      - `external_id` (text) - ID from the external gateway API
      - `status` (text) - Current status: queued, running, done, failed
      - `mode` (text) - Scan mode: queued or direct
      - `created_at` (timestamptz) - When scan was created
      - `updated_at` (timestamptz) - Last update timestamp
      - `counts` (jsonb) - Severity counts and metrics
      
    - `targets`
      - `id` (uuid, primary key) - Unique identifier
      - `scan_id` (uuid, foreign key) - Reference to parent scan
      - `kind` (text) - Type: db or vm
      - `engine` (text, nullable) - Database engine: postgres or mysql
      - `host` (text) - Target host address
      - `port` (integer, nullable) - Target port number
      - `meta` (jsonb) - Additional metadata
      - `created_at` (timestamptz) - Creation timestamp
      
    - `tasks`
      - `id` (uuid, primary key) - Unique identifier
      - `scan_id` (uuid, foreign key) - Reference to parent scan
      - `target_id` (uuid, foreign key) - Reference to target
      - `external_id` (text, nullable) - ID from gateway API
      - `checker` (text) - Name of the security checker
      - `status` (text) - Task status: pending, running, completed, failed
      - `created_at` (timestamptz) - Creation timestamp
      - `updated_at` (timestamptz) - Last update timestamp
      
    - `findings`
      - `id` (uuid, primary key) - Unique identifier
      - `task_id` (uuid, foreign key) - Reference to parent task
      - `scan_id` (uuid, foreign key) - Reference to parent scan
      - `external_id` (text, nullable) - ID from gateway API
      - `severity` (text) - Severity level: critical, high, medium, low, info
      - `title` (text) - Finding title/summary
      - `description` (text, nullable) - Detailed description
      - `evidence` (jsonb, nullable) - Supporting evidence data
      - `recommendation` (text, nullable) - Remediation guidance
      - `created_at` (timestamptz) - Creation timestamp

  2. Security
    - Enable RLS on all tables
    - Add policies for public read access (since no auth yet)
    - Future: Add user-based policies when authentication is implemented

  3. Indexes
    - Index on scans.status for filtering
    - Index on scans.created_at for sorting
    - Index on targets.scan_id for joins
    - Index on tasks.scan_id for joins
    - Index on findings.severity for filtering
    - Index on findings.scan_id for joins
*/

-- Create scans table
CREATE TABLE IF NOT EXISTS scans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  external_id text,
  status text NOT NULL DEFAULT 'queued',
  mode text NOT NULL DEFAULT 'queued',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  counts jsonb DEFAULT '{}'::jsonb
);

-- Create targets table
CREATE TABLE IF NOT EXISTS targets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid REFERENCES scans(id) ON DELETE CASCADE,
  kind text NOT NULL,
  engine text,
  host text NOT NULL,
  port integer,
  meta jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- Create tasks table
CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid REFERENCES scans(id) ON DELETE CASCADE,
  target_id uuid REFERENCES targets(id) ON DELETE CASCADE,
  external_id text,
  checker text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create findings table
CREATE TABLE IF NOT EXISTS findings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid REFERENCES tasks(id) ON DELETE CASCADE,
  scan_id uuid REFERENCES scans(id) ON DELETE CASCADE,
  external_id text,
  severity text NOT NULL,
  title text NOT NULL,
  description text,
  evidence jsonb,
  recommendation text,
  created_at timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_scans_status ON scans(status);
CREATE INDEX IF NOT EXISTS idx_scans_created_at ON scans(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_targets_scan_id ON targets(scan_id);
CREATE INDEX IF NOT EXISTS idx_tasks_scan_id ON tasks(scan_id);
CREATE INDEX IF NOT EXISTS idx_tasks_target_id ON tasks(target_id);
CREATE INDEX IF NOT EXISTS idx_findings_scan_id ON findings(scan_id);
CREATE INDEX IF NOT EXISTS idx_findings_task_id ON findings(task_id);
CREATE INDEX IF NOT EXISTS idx_findings_severity ON findings(severity);

-- Enable Row Level Security
ALTER TABLE scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE targets ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE findings ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (temporary - will be restricted when auth is added)
CREATE POLICY "Allow public read access to scans"
  ON scans FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public insert to scans"
  ON scans FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow public update to scans"
  ON scans FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public read access to targets"
  ON targets FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public insert to targets"
  ON targets FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow public read access to tasks"
  ON tasks FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public insert to tasks"
  ON tasks FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow public update to tasks"
  ON tasks FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public read access to findings"
  ON findings FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public insert to findings"
  ON findings FOR INSERT
  TO anon
  WITH CHECK (true);