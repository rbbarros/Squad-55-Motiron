import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
  try {
    const { data: categories, error } = await supabase
      .from('categoria')
      .select('id, name:nome, description:descricao, image:imagem_url')
      .order('nome', { ascending: true });

    if (error) throw error;

    return NextResponse.json(categories || []);
  } catch (error) {
    console.error('Erro ao buscar categorias:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const { data: category, error } = await supabase
      .from('categoria')
      .insert([
        {
          nome: body.name,
          descricao: body.description,
          imagem_url: body.image
        }
      ])
      .select('id, name:nome, description:descricao, image:imagem_url')
      .single();

    if (error) {
      if (error.code === '23505') { // Unique violation
         return NextResponse.json({ success: false, message: 'Categoria já existe.' }, { status: 400 });
      }
      throw error;
    }

    return NextResponse.json({ success: true, category, message: 'Categoria criada com sucesso!' });
  } catch (error) {
    console.error('Erro ao criar categoria:', error);
    return NextResponse.json({ success: false, message: 'Erro ao criar categoria' }, { status: 500 });
  }
}
