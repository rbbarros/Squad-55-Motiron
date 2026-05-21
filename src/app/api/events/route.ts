import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
  try {
    const { data: events, error } = await supabase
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
      .order('data_evento', { ascending: true });

    if (error) throw error;

    // Formata as datas e horários conforme o esperado pelo frontend
    const formattedEvents = events?.map(event => ({
      ...event,
      date: event.data_evento ? new Date(event.data_evento).toLocaleDateString('pt-BR') : '',
      time: event.time ? event.time.substring(0, 5) : '' // HH:mm
    }));

    return NextResponse.json(formattedEvents);
  } catch (error) {
    console.error('Erro ao buscar eventos:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    let formattedDate = body.date;
    if (body.date && body.date.includes('/')) {
      const [day, month, year] = body.date.split('/');
      formattedDate = `${year}-${month}-${day}`;
    }

    const { data: event, error } = await supabase
      .from('evento')
      .insert([
        {
          titulo: body.title,
          descricao: body.description,
          data_evento: formattedDate,
          horario: body.time,
          local_evento: body.location,
          categoria: body.category,
          imagem_url: body.image,
          palestrante: body.speaker,
          vagas_totais: body.totalSpots,
          vagas_disponiveis: body.totalSpots,
          quantidade_horas: body.hours
        }
      ])
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, event, message: 'Evento criado com sucesso!' });
  } catch (error) {
    console.error('Erro ao criar evento:', error);
    return NextResponse.json({ success: false, message: 'Erro ao criar evento' }, { status: 500 });
  }
}
