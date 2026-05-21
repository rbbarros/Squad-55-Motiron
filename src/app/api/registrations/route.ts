import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
  try {
    const { data: registrations, error } = await supabase
      .from('inscricao')
      .select(`
        id,
        status,
        date:data_inscricao,
        attendance:presenca,
        user:usuario_id (
          id,
          nome,
          email
        ),
        event:evento_id (
          id,
          titulo
        )
      `)
      .order('data_inscricao', { ascending: false });

    if (error) throw error;

    const formattedRegistrations = registrations?.map((reg: any) => ({
      id: reg.id,
      userId: reg.user?.id,
      activityId: reg.event?.id,
      name: reg.user?.nome,
      email: reg.user?.email,
      eventId: reg.event?.id,
      event: reg.event?.titulo,
      status: reg.status,
      date: reg.date ? new Date(reg.date).toLocaleDateString('pt-BR') : '',
      attendance: reg.attendance
    }));

    return NextResponse.json(formattedRegistrations);
  } catch (error) {
    console.error('Erro ao buscar inscrições:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { userId, activityId } = await request.json();

    // Busca o evento para verificar vagas
    const { data: event, error: eventError } = await supabase
      .from('evento')
      .select('vagas_disponiveis')
      .eq('id', activityId)
      .single();

    if (eventError || !event) {
      return NextResponse.json({ success: false, message: 'Evento não encontrado' }, { status: 404 });
    }

    if (event.vagas_disponiveis <= 0) {
      return NextResponse.json({ success: false, message: 'Não há vagas disponíveis' }, { status: 400 });
    }

    // Tenta realizar a inscrição
    const { error: insertError } = await supabase
      .from('inscricao')
      .insert([{ usuario_id: userId, evento_id: activityId }]);

    if (insertError) {
      if (insertError.code === '23505') {
        return NextResponse.json({ success: false, message: 'Você já está inscrito neste evento' }, { status: 400 });
      }
      throw insertError;
    }

    // Atualiza as vagas disponíveis
    const { error: updateError } = await supabase
      .from('evento')
      .update({ vagas_disponiveis: event.vagas_disponiveis - 1 })
      .eq('id', activityId);

    if (updateError) throw updateError;

    return NextResponse.json({ success: true, message: 'Inscrição realizada com sucesso' });
  } catch (error: any) {
    console.error('Erro ao realizar inscrição:', error);
    return NextResponse.json({ success: false, message: 'Erro interno' }, { status: 500 });
  }
}
