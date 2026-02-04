import { Router, Request, Response } from 'express';
import prisma from '../lib/prisma';
import { triggerWebhook } from '../services/webhookService';
import { Priority, JobStatus } from '@prisma/client';

const router = Router();

// Create Job
router.post('/jobs', async (req: Request, res: Response) => {
  try {
    const { taskName, payload, priority } = req.body;

    // Validation
    if (!taskName || typeof taskName !== 'string') {
      return res.status(400).json({ error: 'taskName is required and must be a string' });
    }

    if (!payload) {
      return res.status(400).json({ error: 'payload is required' });
    }

    const validPriorities: Priority[] = ['LOW', 'MEDIUM', 'HIGH'];
    const jobPriority: Priority = validPriorities.includes(priority) ? priority : 'MEDIUM';

    const job = await prisma.job.create({
      data: {
        taskName,
        payload,
        priority: jobPriority,
        status: 'pending',
      },
    });

    console.log(`✅ Job created: ${job.id} - ${job.taskName}`);
    res.status(201).json(job);
  } catch (error) {
    console.error('Error creating job:', error);
    res.status(500).json({ error: 'Failed to create job' });
  }
});

// List Jobs
router.get('/jobs', async (req: Request, res: Response) => {
  try {
    const { status, priority } = req.query;

    const where: any = {};

    if (status && ['pending', 'running', 'completed', 'failed'].includes(status as string)) {
      where.status = status as JobStatus;
    }

    if (priority && ['LOW', 'MEDIUM', 'HIGH'].includes(priority as string)) {
      where.priority = priority as Priority;
    }

    const jobs = await prisma.job.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    res.json({ jobs, total: jobs.length });
  } catch (error) {
    console.error('Error listing jobs:', error);
    res.status(500).json({ error: 'Failed to list jobs' });
  }
});

// Get Job Detail
router.get('/jobs/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const job = await prisma.job.findUnique({
      where: { id },
      include: {
        webhookLogs: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    res.json(job);
  } catch (error) {
    console.error('Error getting job:', error);
    res.status(500).json({ error: 'Failed to get job' });
  }
});

// Run Job
router.post('/run-job/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Find job
    const job = await prisma.job.findUnique({ where: { id } });

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    if (job.status === 'running') {
      return res.status(400).json({ error: 'Job is already running' });
    }

    if (job.status === 'completed') {
      return res.status(400).json({ error: 'Job is already completed' });
    }

    // Set status to running
    await prisma.job.update({
      where: { id },
      data: { status: 'running' },
    });

    console.log(`🏃 Job started: ${id}`);

    // Respond immediately
    res.json({ message: 'Job started', jobId: id });

    // Simulate processing (3 seconds)
    setTimeout(async () => {
      try {
        const completedAt = new Date();

        // Update job to completed
        const completedJob = await prisma.job.update({
          where: { id },
          data: {
            status: 'completed',
            completedAt,
          },
        });

        console.log(`✅ Job completed: ${id}`);

        // Trigger webhook
        await triggerWebhook(completedJob);
      } catch (error) {
        console.error(`❌ Job failed: ${id}`, error);
        
        await prisma.job.update({
          where: { id },
          data: { status: 'failed' },
        });
      }
    }, 3000);
  } catch (error) {
    console.error('Error running job:', error);
    res.status(500).json({ error: 'Failed to run job' });
  }
});

// Delete Job
router.delete('/jobs/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.job.delete({ where: { id } });

    res.json({ message: 'Job deleted', jobId: id });
  } catch (error) {
    console.error('Error deleting job:', error);
    res.status(500).json({ error: 'Failed to delete job' });
  }
});

export default router;
