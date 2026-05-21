import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { data: agenda, error } = await supabase
      .from('inscricao')
      .select(`
        status,
        event:evento_id (
          id,
          title:titulo,
          description:descricao,
          data_evento,
          time:horario,
          location:local_evento,
          category:categoria,
          image:imagem_url,
          speaker:palestrante,
          totalSpots:vagas_totais,
          availableSpots:vagas_disponiveis,
          isCanceled:esta_cancelado,
          isConcluded:esta_concluido
        )
      `)
      .eq('usuario_id', id)
      .order('evento_id'); // Supabase order can be tricky with joined tables, better to sort in JS if needed or use a flatter query

    if (error) throw error;

    const formattedAgenda = agenda?.map((item: any) => ({
      ...item.event,
      registrationStatus: item.status,
      date: item.event?.data_evento ? new Date(item.event.data_evento).toLocaleDateString('pt-BR') : '',
      time: item.event?.time ? item.event.time.substring(0, 5) : ''
    }));

    return NextResponse.json(formattedAgenda);
  } catch (error) {
    console.error('Erro ao buscar agenda:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
