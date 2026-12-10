import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';

// GET: Obtener todas las tareas
export async function GET() {
  try {
    const cookieStore = await cookies();
    const supabase = await createClient(cookieStore);
    // Traemos todas las tareas de la tabla
    const { data } = await supabase.from('Tareas').select('*').order('id', { ascending: false });
    return NextResponse.json(data || []);
  } catch (err) {
    // Si falla, regresamos vacío
    return NextResponse.json([], { status: 500 });
  }
}

// POST: Agregar una tarea nueva
export async function POST(req: NextRequest) {
  try {
    const { texto, horario, fecha } = await req.json();
    const cookieStore = await cookies();
    const supabase = await createClient(cookieStore);
    // Guardamos la tarea en la base de datos
    const { data, error } = await supabase.from('Tareas').insert({ texto, horario, fecha }).select();
    
    if (error) throw error;
    return NextResponse.json(data && data.length > 0 ? data[0] : null);
  } catch (err) {
    // Si no se pudo guardar
    return NextResponse.json({ error: 'No se pudo guardar la tarea' }, { status: 500 });
  }
}

// PUT: Cambiar o editar una tarea
export async function PUT(req: NextRequest) {
  try {
    const { completada, texto, horario, fecha } = await req.json();
    // Sabemos cuál tarea es por su ID
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get('id'));
    const cookieStore = await cookies();
    const supabase = await createClient(cookieStore);
    
    // Solo cambiamos lo que el usuario modificó
    const actualizar: any = {};
    if (completada !== undefined) actualizar.completada = completada;
    if (texto !== undefined) actualizar.texto = texto;
    if (horario !== undefined) actualizar.horario = horario;
    if (fecha !== undefined) actualizar.fecha = fecha;
    
    // Actualizamos la tarea en la base de datos
    const { data, error } = await supabase.from('Tareas').update(actualizar).eq('id', id).select();
    
    if (error) throw error;
    return NextResponse.json(data && data.length > 0 ? data[0] : null);
  } catch (err) {
    // Si no se pudo editar
    return NextResponse.json({ error: 'No se pudo actualizar la tarea' }, { status: 500 });
  }
}

// DELETE: Borrar una tarea
export async function DELETE(req: NextRequest) {
  try {
    // Obtenemos el ID de la tarea a borrar
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get('id'));
    const cookieStore = await cookies();
    const supabase = await createClient(cookieStore);
    // La eliminamos de la base de datos
    await supabase.from('Tareas').delete().eq('id', id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    // Si no se pudo borrar
    return NextResponse.json({ error: 'No se pudo eliminar la tarea' }, { status: 500 });
  }
}