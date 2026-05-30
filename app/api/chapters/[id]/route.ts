import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const backendResponse = await fetch(`http://localhost:8000/chapters/${id}`);

    if (!backendResponse.ok) {
      return NextResponse.json(
        { error: `Chapter ${id} not found on server.` },
        { status: backendResponse.status }
      );
    }

    const data = await backendResponse.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error(`Error querying chapter ${id} from FastAPI:`, error);
    return NextResponse.json(
      { error: 'FastAPI backend unreachable. Checking local storage cache.' },
      { status: 503 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const body = await request.json();

    const backendResponse = await fetch(`http://localhost:8000/chapters/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!backendResponse.ok) {
      return NextResponse.json(
        { error: 'Failed to update chapter state on server.' },
        { status: backendResponse.status }
      );
    }

    const data = await backendResponse.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error(`Error modifying chapter ${id} on FastAPI:`, error);
    return NextResponse.json(
      { error: 'FastAPI backend unreachable. Using local storage.' },
      { status: 503 }
    );
  }
}
