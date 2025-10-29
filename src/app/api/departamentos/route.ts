import { NextResponse } from 'next/server';
import { departments } from '@/data/departamentos';

export async function GET() {
  try {
    return NextResponse.json(departments);
  } catch (error) {
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
