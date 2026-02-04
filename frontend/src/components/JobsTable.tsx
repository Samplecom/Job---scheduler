import { Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Play, Eye, Loader2 } from 'lucide-react';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { Job, runJob } from '@/lib/api';

interface JobsTableProps {
  jobs: Job[];
  isLoading: boolean;
}

function getStatusBadgeVariant(status: Job['status']) {
  switch (status) {
    case 'pending':
      return 'secondary';
    case 'running':
      return 'info';
    case 'completed':
      return 'success';
    case 'failed':
      return 'destructive';
    default:
      return 'outline';
  }
}

function getPriorityBadgeVariant(priority: Job['priority']) {
  switch (priority) {
    case 'HIGH':
      return 'destructive';
    case 'MEDIUM':
      return 'warning';
    case 'LOW':
      return 'secondary';
    default:
      return 'outline';
  }
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleString();
}

export default function JobsTable({ jobs, isLoading }: JobsTableProps) {
  const queryClient = useQueryClient();

  const runMutation = useMutation({
    mutationFn: runJob,
    onSuccess: () => {
      // Refetch after a delay to see status change
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ['jobs'] });
      }, 500);
      
      // Refetch again after job completes
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ['jobs'] });
      }, 4000);
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (jobs.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        No jobs found. Create your first job to get started!
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b bg-muted/50">
            <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
              Task Name
            </th>
            <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
              Status
            </th>
            <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
              Priority
            </th>
            <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
              Created
            </th>
            <th className="px-4 py-3 text-right text-sm font-medium text-muted-foreground">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id} className="border-b hover:bg-muted/30 transition-colors">
              <td className="px-4 py-3">
                <span className="font-medium">{job.taskName}</span>
              </td>
              <td className="px-4 py-3">
                <Badge variant={getStatusBadgeVariant(job.status)}>
                  {job.status}
                </Badge>
              </td>
              <td className="px-4 py-3">
                <Badge variant={getPriorityBadgeVariant(job.priority)}>
                  {job.priority}
                </Badge>
              </td>
              <td className="px-4 py-3 text-sm text-muted-foreground">
                {formatDate(job.createdAt)}
              </td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-2">
                  <Link to={`/jobs/${job.id}`}>
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4 mr-1" />
                      View
                    </Button>
                  </Link>
                  <Button
                    size="sm"
                    onClick={() => runMutation.mutate(job.id)}
                    disabled={
                      job.status === 'running' ||
                      job.status === 'completed' ||
                      runMutation.isPending
                    }
                  >
                    {job.status === 'running' ? (
                      <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                    ) : (
                      <Play className="w-4 h-4 mr-1" />
                    )}
                    {job.status === 'running' ? 'Running...' : 'Run'}
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
