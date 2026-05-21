import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function PATCH(request: Request) {
  try {
    const { userId, activityId } = await request.json();

    const { data: current, error: fetchError } = await supabase
      .from('inscricao')
      .select('status')
      .eq('usuario_id', userId)
      .eq('evento_id', activityId)
      .single();

    if (fetchError || !current) {
      return NextResponse.json({ success: false, message: 'Inscrição não encontrada.' }, { status: 404 });
    }

    const currentStatus = current.status;
    let newStatus = 'Confirmado';

    if (currentStatus === 'Confirmado') {
      newStatus = 'Cancelado';
    } else if (currentStatus === 'Cancelado') {
      newStatus = 'Confirmado';
    } else if (currentStatus === 'Pendente') {
      newStatus = 'Confirmado';
    }

    // Busca o evento para atualizar as vagas
    const { data: event, error: eventError } = await supabase
      .from('evento')
      .select('vagas_disponiveis')
      .eq('id', activityId)
      .single();

    if (eventError || !event) {
      return NextResponse.json({ success: false, message: 'Evento não encontrado' }, { status: 404 });
    }

    if (newStatus === 'Confirmado') {
        if (event.vagas_disponiveis <= 0) {
            return NextResponse.json({ success: false, message: 'Não há vagas disponíveis.' }, { status: 400 });
        }
        
        await supabase.from('inscricao').update({ status: newStatus }).eq('usuario_id', userId).eq('evento_id', activityId);
        await supabase.from('evento').update({ vagas_disponiveis: event.vagas_disponiveis - 1 }).eq('id', activityId);
    } else {
        await supabase.from('inscricao').update({ status: newStatus }).eq('usuario_id', userId).eq('evento_id', activityId);
        await supabase.from('evento').update({ vagas_disponiveis: event.vagas_disponiveis + 1 }).eq('id', activityId);
    }

    return NextResponse.json({ success: true, message: `Status alterado para ${newStatus}.` });
  } catch (error) {
    console.error('Erro ao alterar status:', error);
    return NextResponse.json({ success: false, message: 'Erro interno.' }, { status: 500 });
  }
}
