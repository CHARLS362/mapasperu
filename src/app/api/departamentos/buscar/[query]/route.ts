import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(
  request: Request,
  { params }: { params: { query: string } }
) {
  try {
    const query = decodeURIComponent(params.query).toLowerCase().trim();
    
    if (!query) {
      return new NextResponse('Bad Request: Query is empty', { status: 400 });
    }
    
    const connection = await pool.getConnection();
    const [rows]: any[] = await connection.query(
      'SELECT iddp, nombdep, count_registros, hectares FROM departamentos WHERE nombdep LIKE ? OR iddp = ?',
      [`%${query}%`, query]
    );
    connection.release();

    if (rows.length > 0) {
      return NextResponse.json(rows[0]);
    } else {
      return new NextResponse(JSON.stringify({ message: 'Department not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  } catch (error) {
    console.error(error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
