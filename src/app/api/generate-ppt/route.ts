import { NextRequest, NextResponse } from 'next/server';
import { createX402Challenge, verifyX402Proof, X402_HEADERS } from '@/lib/x402-protocol';
import { AIAnalysisResult } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const txId = req.headers.get(X402_HEADERS.TX_ID) || req.headers.get('x-payment-proof');
    const senderAddress = req.headers.get('x-algo-sender');

    const body = await req.json().catch(() => ({}));
    const analysis = body.analysis as AIAnalysisResult | undefined;

    // 1. Enforce HTTP 402 Payment Required Protocol
    const receipt = await verifyX402Proof(txId, senderAddress);

    if (!receipt.verified) {
      const { challenge, headers } = createX402Challenge();
      return new NextResponse(JSON.stringify(challenge), {
        status: 402,
        headers,
      });
    }

    if (!analysis) {
      return NextResponse.json(
        { error: 'Missing analysis payload for PowerPoint generation.' },
        { status: 400 }
      );
    }

    // 2. Successful Payment Authorized Execution
    return NextResponse.json({
      success: true,
      message: 'PowerPoint slide deck authorized and generated successfully.',
      receipt,
      analysis,
    });
  } catch (error: any) {
    console.error('PPT Generation API error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate presentation deck.' },
      { status: 500 }
    );
  }
}
