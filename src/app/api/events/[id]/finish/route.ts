import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    const { error } = await supabase
      .from('evento')
      .update({ esta_concluido: true })
      .eq('id', id);

    if (error) throw error;

    return NextResponse.json({ success: true, message: 'Evento concluído com sucesso!' });
  } catch (error) {
    console.error('Erro ao concluir evento:', error);
    return NextResponse.json({ success: false, message: 'Erro ao concluir evento' }, { status: 500 });
  }
}
