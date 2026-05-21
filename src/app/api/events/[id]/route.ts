import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { data: event, error } = await supabase
      .from('evento')
      .select(`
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
        hours:quantidade_horas,
        isCanceled:esta_cancelado,
        isConcluded:esta_concluido
      `)
      .eq('id', id)
      .single();

    if (error || !event) {
      return NextResponse.json({ error: 'Evento não encontrado' }, { status: 404 });
    }

    // Formata a data e horário
    const formattedEvent = {
      ...event,
      date: event.data_evento ? new Date(event.data_evento).toLocaleDateString('pt-BR') : '',
      time: event.time ? event.time.substring(0, 5) : ''
    };

    return NextResponse.json(formattedEvent);
  } catch (error) {
    console.error('Erro ao buscar evento:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    let formattedDate = body.date;
    if (body.date && body.date.includes('/')) {
      const [day, month, year] = body.date.split('/');
      formattedDate = `${year}-${month}-${day}`;
    }

    const { data: event, error } = await supabase
      .from('evento')
      .update({
        titulo: body.title,
        descricao: body.description,
        data_evento: formattedDate,
        horario: body.time,
        local_evento: body.location,
        categoria: body.category,
        imagem_url: body.image,
        palestrante: body.speaker,
        vagas_totais: body.totalSpots,
        vagas_disponiveis: body.availableSpots,
        quantidade_horas: body.hours
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, event, message: 'Evento atualizado com sucesso!' });
  } catch (error) {
    console.error('Erro ao atualizar evento:', error);
    return NextResponse.json({ success: false, message: 'Erro ao atualizar evento' }, { status: 500 });
  }
}
