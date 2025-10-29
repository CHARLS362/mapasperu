import { NextResponse } from 'next/server';
import { departments } from '@/data/departamentos';

export async function GET(
  request: Request,
  { params }: { params: { query: string } }
) {
  try {
    const query = decodeURIComponent(params.query).toLowerCase().trim();
    
    if (!query) {
      return new NextResponse('Bad Request: Query is empty', { status: 400 });
    }

    const department = departments.find(
      (d) =>
        d.nombdep.toLowerCase() === query || d.iddp.toLowerCase() === query
    );

    if (department) {
      return NextResponse.json(department);
    } else {
      return new NextResponse(JSON.stringify({ message: 'Department not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  } catch (error) {
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
