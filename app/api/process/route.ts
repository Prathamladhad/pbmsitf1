import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    // Prepare body for forwarding
    // Since it's formData, we can forward it directly to the Python backend
    const backendResponse = await fetch('http://localhost:8000/process', {
      method: 'POST',
      body: formData,
    });

    if (!backendResponse.ok) {
      const errorMsg = await backendResponse.text();
      return NextResponse.json(
        { error: `FastAPI backend error: ${errorMsg}` },
        { status: backendResponse.status }
      );
    }

    const data = await backendResponse.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error proxying request to FastAPI /process:', error);
    // Return a 503 Service Unavailable so client falls back to offline storage
    return NextResponse.json(
      { error: 'FastAPI backend service is offline or unreachable. Using local processor.' },
      { status: 503 }
    );
  }
}
