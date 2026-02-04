const API_BASE = '/api';

export interface Job {
  id: string;
  taskName: string;
  payload: Record<string, unknown>;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  status: 'pending' | 'running' | 'completed' | 'failed';
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  webhookLogs?: WebhookLog[];
}

export interface WebhookLog {
  id: string;
  jobId: string;
  url: string;
  payload: Record<string, unknown>;
  response: Record<string, unknown> | null;
  statusCode: number | null;
  success: boolean;
  createdAt: string;
}

export interface CreateJobInput {
  taskName: string;
  payload: Record<string, unknown>;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface JobsResponse {
  jobs: Job[];
  total: number;
}

export async function fetchJobs(
  status?: string,
  priority?: string
): Promise<JobsResponse> {
  const params = new URLSearchParams();
  if (status) params.append('status', status);
  if (priority) params.append('priority', priority);

  const url = `${API_BASE}/jobs${params.toString() ? `?${params}` : ''}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error('Failed to fetch jobs');
  }

  return response.json();
}

export async function fetchJob(id: string): Promise<Job> {
  const response = await fetch(`${API_BASE}/jobs/${id}`);

  if (!response.ok) {
    throw new Error('Failed to fetch job');
  }

  return response.json();
}

export async function createJob(input: CreateJobInput): Promise<Job> {
  const response = await fetch(`${API_BASE}/jobs`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to create job');
  }

  return response.json();
}

export async function runJob(id: string): Promise<{ message: string; jobId: string }> {
  const response = await fetch(`${API_BASE}/run-job/${id}`, {
    method: 'POST',
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to run job');
  }

  return response.json();
}

export async function deleteJob(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/jobs/${id}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Failed to delete job');
  }
}
