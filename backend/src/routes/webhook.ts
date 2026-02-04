import { Router, Request, Response } from 'express';

const router = Router();

// Webhook Test Receiver (for local testing)
router.post('/webhook-test', async (req: Request, res: Response) => {
  console.log('📥 Webhook received:');
  console.log(JSON.stringify(req.body, null, 2));

  res.json({
    received: true,
    timestamp: new Date().toISOString(),
    payload: req.body,
  });
});

export default router;
