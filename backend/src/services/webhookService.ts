import prisma from '../lib/prisma';
import { Job } from '@prisma/client';

export async function triggerWebhook(job: Job): Promise<void> {
  const webhookUrl = process.env.WEBHOOK_URL;

  if (!webhookUrl) {
    console.log('⚠️ No WEBHOOK_URL configured, skipping webhook');
    return;
  }

  const payload = {
    jobId: job.id,
    taskName: job.taskName,
    priority: job.priority,
    payload: job.payload,
    completedAt: job.completedAt?.toISOString(),
  };

  console.log(`📤 Triggering webhook to: ${webhookUrl}`);

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const responseData = await response.text();
    let parsedResponse: any;

    try {
      parsedResponse = JSON.parse(responseData);
    } catch {
      parsedResponse = { raw: responseData };
    }

    // Log webhook request/response to database
    await prisma.webhookLog.create({
      data: {
        jobId: job.id,
        url: webhookUrl,
        payload: payload,
        response: parsedResponse,
        statusCode: response.status,
        success: response.ok,
      },
    });

    if (response.ok) {
      console.log(`✅ Webhook successful: ${response.status}`);
    } else {
      console.log(`⚠️ Webhook failed: ${response.status}`);
    }
  } catch (error) {
    console.error('❌ Webhook error:', error);

    // Log failed webhook attempt
    await prisma.webhookLog.create({
      data: {
        jobId: job.id,
        url: webhookUrl,
        payload: payload,
        response: { error: error instanceof Error ? error.message : 'Unknown error' },
        statusCode: null,
        success: false,
      },
    });
  }
}
