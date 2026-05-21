import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: activityId } = await params;
    const { userId } = await request.json();

    // 1. Deleta a inscrição
    const { error: deleteError } = await supabase
      .from('inscricao')
      .delete()
      .eq('usuario_id', userId)
      .eq('evento_id', activityId);

    if (deleteError) throw deleteError;

    // 2. Incrementa as vagas disponíveis no evento
    const { data: event, error: fetchError } = await supabase
      .from('evento')
      .select('vagas_disponiveis')
      .eq('id', activityId)
      .single();

    if (!fetchError && event) {
      await supabase
        .from('evento')
        .update({ vagas_disponiveis: event.vagas_disponiveis + 1 })
        .eq('id', activityId);
    }

    return NextResponse.json({ success: true, message: 'Inscrição cancelada com sucesso!' });
  } catch (error) {
    console.error('Erro ao cancelar inscrição:', error);
    return NextResponse.json({ success: false, message: 'Erro ao cancelar inscrição' }, { status: 500 });
  }
}
