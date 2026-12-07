import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const supabase = await createClient(cookieStore);
    const { data } = await supabase.from('Tareas').select('*').order('id', { ascending: false });
    return NextResponse.json(data || []);
  } catch (err) {
    return NextResponse.json([], { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { texto, horario, fecha } = await req.json();
    const cookieStore = await cookies();
    const supabase = await createClient(cookieStore);
    const { data, error } = await supabase.from('Tareas').insert({ texto, horario, fecha }).select();
    
    if (error) throw error;
    return NextResponse.json(data && data.length > 0 ? data[0] : null);
  } catch (err) {
    return NextResponse.json({ error: 'No se pudo guardar la tarea' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { completada, texto, horario, fecha } = await req.json();
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get('id'));
    const cookieStore = await cookies();
    const supabase = await createClient(cookieStore);
    
    const actualizar: any = {};
    if (completada !== undefined) actualizar.completada = completada;
    if (texto !== undefined) actualizar.texto = texto;
    if (horario !== undefined) actualizar.horario = horario;
    if (fecha !== undefined) actualizar.fecha = fecha;
    
    const { data, error } = await supabase.from('Tareas').update(actualizar).eq('id', id).select();
    
    if (error) throw error;
    return NextResponse.json(data && data.length > 0 ? data[0] : null);
  } catch (err) {
    return NextResponse.json({ error: 'No se pudo actualizar la tarea' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get('id'));
    const cookieStore = await cookies();
    const supabase = await createClient(cookieStore);
    await supabase.from('Tareas').delete().eq('id', id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: 'No se pudo eliminar la tarea' }, { status: 500 });
  }
}