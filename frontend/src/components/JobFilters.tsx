import { Select } from './ui/Select';
import { Label } from './ui/Label';

interface JobFiltersProps {
  status: string;
  priority: string;
  onStatusChange: (status: string) => void;
  onPriorityChange: (priority: string) => void;
}

export default function JobFilters({
  status,
  priority,
  onStatusChange,
  onPriorityChange,
}: JobFiltersProps) {
  return (
    <div className="flex flex-wrap gap-4">
      <div className="space-y-1">
        <Label htmlFor="status-filter" className="text-xs text-muted-foreground">
          Status
        </Label>
        <Select
          id="status-filter"
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
          className="w-40"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="running">Running</option>
          <option value="completed">Completed</option>
          <option value="failed">Failed</option>
        </Select>
      </div>

      <div className="space-y-1">
        <Label htmlFor="priority-filter" className="text-xs text-muted-foreground">
          Priority
        </Label>
        <Select
          id="priority-filter"
          value={priority}
          onChange={(e) => onPriorityChange(e.target.value)}
          className="w-40"
        >
          <option value="">All Priorities</option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
        </Select>
      </div>
    </div>
  );
}
