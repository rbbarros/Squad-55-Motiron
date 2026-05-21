import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: userId } = await params;
    const { data: registrations, error } = await supabase
      .from('inscricao')
      .select(`
        activityId:evento_id,
        status,
        date:data_inscricao,
        attendance:presenca
      `)
      .eq('usuario_id', userId);

    if (error) throw error;

    return NextResponse.json(registrations);
  } catch (error) {
    console.error('Erro ao buscar inscrições brutas:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
