import { NextResponse } from 'next/server';
import { isSupabaseConfigured } from '@/lib/utils';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'Blue Waves Music Studio Platform',
    timezone: 'Asia/Kolkata',
    integrations: {
      supabase: isSupabaseConfigured(),
      r2Storage: Boolean(process.env.R2_ACCOUNT_ID && process.env.R2_ACCESS_KEY_ID),
      razorpay: Boolean(process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID),
      whatsapp: Boolean(process.env.WHATSAPP_PHONE_NUMBER_ID),
      email: Boolean(process.env.RESEND_API_KEY),
    },
  });
}
