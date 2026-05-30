import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const backendResponse = await fetch('http://localhost:8000/chapters');

    if (!backendResponse.ok) {
      return NextResponse.json(
        { error: 'Failed to retrieve chapters from server.' },
        { status: backendResponse.status }
      );
    }

    const data = await backendResponse.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching chapters from FastAPI:', error);
    // Respond with 503 so client can fallback to loading local storage chapters
    return NextResponse.json(
      { error: 'FastAPI backend service offline. Displaying cached chapters.' },
      { status: 503 }
    );
  }
}
