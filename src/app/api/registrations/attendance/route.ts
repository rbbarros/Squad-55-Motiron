import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function PATCH(request: Request) {
  try {
    const { userId, activityId } = await request.json();

    const { data: current, error: fetchError } = await supabase
      .from('inscricao')
      .select('presenca')
      .eq('usuario_id', userId)
      .eq('evento_id', activityId)
      .single();

    if (fetchError || !current) {
      return NextResponse.json({ success: false, message: 'Inscrição não encontrada.' }, { status: 404 });
    }

    const newAttendance = current.presenca === 'Presente' ? 'Pendente' : 'Presente';

    const { error: updateError } = await supabase
      .from('inscricao')
      .update({ presenca: newAttendance })
      .eq('usuario_id', userId)
      .eq('evento_id', activityId);

    if (updateError) throw updateError;

    return NextResponse.json({ success: true, message: `Presença marcada como ${newAttendance}.` });
  } catch (error) {
    console.error('Erro ao alterar presença:', error);
    return NextResponse.json({ success: false, message: 'Erro interno.' }, { status: 500 });
  }
}
