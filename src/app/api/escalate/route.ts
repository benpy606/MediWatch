import { NextRequest, NextResponse } from 'next/server';

export type EscalationType = 'missed_dose' | 'low_stock' | 'emergency';

export interface EscalateRequestBody {
  type: EscalationType;
  patientId?: string;
  patientName?: string;
  caregiverName?: string;
  medicationName?: string;
  dosage?: string;
  scheduledTime?: string;
  stockLeft?: number;
  lowStockThreshold?: number;
  overdueMinutes?: number;
}

export interface EscalateResponseBody {
  delivered: boolean;
  mode: 'live' | 'sandbox';
  previewMessage: string;
  timestamp: string;
}

function formatPreviewMessage(body: EscalateRequestBody): string {
  const patientName = body.patientName?.trim() || 'Patient';
  const patientId = body.patientId?.trim() || 'PT-000';
  const medName = body.medicationName?.trim() || 'Scheduled Medication';
  const dosage = body.dosage?.trim() || 'prescribed dose';

  switch (body.type) {
    case 'missed_dose': {
      const time = body.scheduledTime?.trim() || 'scheduled time';
      const overdue =
        typeof body.overdueMinutes === 'number' && body.overdueMinutes > 0
          ? ` (${body.overdueMinutes}m overdue)`
          : ' (15+ min overdue)';
      return `[MediWatch 15-Min Missed Dose Alert] ${patientName} (${patientId}) has not taken ${medName} (${dosage}) scheduled at ${time}${overdue}. Please check in.`;
    }
    case 'low_stock': {
      const stock = typeof body.stockLeft === 'number' ? body.stockLeft : 0;
      const threshold =
        typeof body.lowStockThreshold === 'number' ? body.lowStockThreshold : 5;
      return `[MediWatch Low Stock Refill Alert] ${patientName} (${patientId}): ${medName} has ${stock} tablet(s) remaining (threshold: ${threshold}). Please arrange a refill.`;
    }
    case 'emergency': {
      return `[MediWatch URGENT EMERGENCY] ${patientName} (${patientId}) triggered "FEEL DIZZY / ALERT FAMILY". Immediate caregiver check-in required.`;
    }
  }
}

export async function POST(request: NextRequest) {
  let body: EscalateRequestBody;
  try {
    body = (await request.json()) as EscalateRequestBody;
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body' },
      { status: 400 }
    );
  }

  if (
    body.type !== 'missed_dose' &&
    body.type !== 'low_stock' &&
    body.type !== 'emergency'
  ) {
    return NextResponse.json(
      { error: 'Invalid escalation type. Expected missed_dose, low_stock, or emergency.' },
      { status: 400 }
    );
  }

  const previewMessage = formatPreviewMessage(body);
  const timestamp = new Date().toISOString();

  const webhookUrl = process.env.ESCALATION_WEBHOOK_URL;
  const twilioSid = process.env.TWILIO_ACCOUNT_SID;
  const twilioToken = process.env.TWILIO_AUTH_TOKEN;
  const twilioFrom = process.env.TWILIO_FROM_NUMBER;
  const caregiverPhone = process.env.CAREGIVER_PHONE_NUMBER;

  if (webhookUrl) {
    try {
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: body.type,
          message: previewMessage,
          patientId: body.patientId,
          patientName: body.patientName,
          timestamp,
        }),
      });
      const response: EscalateResponseBody = {
        delivered: res.ok,
        mode: 'live',
        previewMessage,
        timestamp,
      };
      return NextResponse.json(response);
    } catch {
      const response: EscalateResponseBody = {
        delivered: false,
        mode: 'live',
        previewMessage,
        timestamp,
      };
      return NextResponse.json(response, { status: 502 });
    }
  }

  if (twilioSid && twilioToken && twilioFrom && caregiverPhone) {
    try {
      const auth = Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64');
      const params = new URLSearchParams({
        To: caregiverPhone,
        From: twilioFrom,
        Body: previewMessage,
      });
      const res = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`,
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: params.toString(),
        }
      );
      const response: EscalateResponseBody = {
        delivered: res.ok,
        mode: 'live',
        previewMessage,
        timestamp,
      };
      return NextResponse.json(response);
    } catch {
      const response: EscalateResponseBody = {
        delivered: false,
        mode: 'live',
        previewMessage,
        timestamp,
      };
      return NextResponse.json(response, { status: 502 });
    }
  }

  const response: EscalateResponseBody = {
    delivered: true,
    mode: 'sandbox',
    previewMessage,
    timestamp,
  };
  return NextResponse.json(response);
}
