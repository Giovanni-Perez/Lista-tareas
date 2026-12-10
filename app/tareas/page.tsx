'use client';

import { useEffect, useState } from 'react';

interface Tarea {
  id: number;
  texto: string;
  horario: string | null;
  fecha: string | null;
  completada: boolean;
}

export default function TareasPage() {
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [texto, setTexto] = useState('');
  const [horario, setHorario] = useState('');
  const [fecha, setFecha] = useState('');
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState<{tipo: 'exito' | 'error', texto: string} | null>(null);

  const cargarTareas = async () => {
    try {
      const res = await fetch('/api/tareas');
      const datos = await res.json();
      setTareas(datos);
    } catch (err) {
      console.error('Error cargando tareas');
    }
  };

  useEffect(() => {
    cargarTareas();
  }, []);

  useEffect(() => {
    if (mensaje) {
      const tiempo = setTimeout(() => setMensaje(null), 4000);
      return () => clearTimeout(tiempo);
    }
  }, [mensaje]);

  const manejarGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!texto.trim()) {
      setMensaje({ tipo: 'error', texto: 'Escribe algo para agregar una tarea' });
      return;
    }
    
    setCargando(true);
    
    try {
      if (editandoId) {
        const res = await fetch(`/api/tareas?id=${editandoId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ texto, horario, fecha })
        });
        if (!res.ok) throw new Error();
        setMensaje({ tipo: 'exito', texto: 'Tarea actualizada correctamente' });
        setEditandoId(null);
      } else {
        const res = await fetch('/api/tareas', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ texto, horario, fecha })
        });
        if (!res.ok) throw new Error();
        setMensaje({ tipo: 'exito', texto: 'Tarea agregada correctamente' });
      }
      
      setTexto('');
      setHorario('');
      setFecha('');
      await cargarTareas();
    } catch (err) {
      setMensaje({ tipo: 'error', texto: 'Ocurrió un error. Inténtalo de nuevo.' });
    } finally {
      setCargando(false);
    }
  };

  const alternarCompletada = async (tarea: Tarea) => {
    try {
      const res = await fetch(`/api/tareas?id=${tarea.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completada: !tarea.completada })
      });
      if (!res.ok) throw new Error();
      await cargarTareas();
    } catch (err) {
      setMensaje({ tipo: 'error', texto: 'No se pudo actualizar la tarea' });
    }
  };

  const iniciarEdicion = (tarea: Tarea) => {
    setEditandoId(tarea.id);
    setTexto(tarea.texto);
    setHorario(tarea.horario || '');
    setFecha(tarea.fecha || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelarEdicion = () => {
    setEditandoId(null);
    setTexto('');
    setHorario('');
    setFecha('');
  };

  const borrarTarea = async (id: number) => {
    if (!confirm('¿Seguro que quieres eliminar esta tarea?')) return;
    try {
      const res = await fetch(`/api/tareas?id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setMensaje({ tipo: 'exito', texto: 'Tarea eliminada correctamente' });
      await cargarTareas();
    } catch (err) {
      setMensaje({ tipo: 'error', texto: 'No se pudo eliminar la tarea' });
    }
  };

  return (
    <div className="max-w-lg mx-auto mt-10 px-4">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h1 className="text-2xl font-bold text-center text-blue-700 mb-2">Mis Tareas</h1>
        <p className="text-center text-gray-600 mb-6">Organiza tus pendientes de forma sencilla</p>

        {mensaje && (
          <div className={`mb-4 p-3 rounded-lg text-center font-medium ${
            mensaje.tipo === 'exito' 
              ? 'bg-green-100 text-green-700 border border-green-200' 
              : 'bg-red-100 text-red-700 border border-red-200'
          }`}>
            {mensaje.texto}
          </div>
        )}

        <form onSubmit={manejarGuardar} className="mb-8 space-y-4">
          {/* Campo Tarea */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">¿Qué necesitas hacer?</label>
            <input
              type="text"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Escribe tu tarea..."
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-800"
            />
          </div>
          
          {/* Campo Hora */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Hora</label>
            <input
              type="time"
              value={horario}
              onChange={(e) => setHorario(e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-800"
            />
          </div>
          
          {/* Campo Fecha */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
            <input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-800"
            />
          </div>
          
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={cargando}
              className={`w-full py-2 rounded-lg font-medium transition text-white ${
                editandoId 
                  ? 'bg-green-600 hover:bg-green-700' 
                  : 'bg-blue-600 hover:bg-blue-700'
              } ${cargando ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {cargando ? 'Guardando...' : editandoId ? 'Guardar Cambios' : 'Agregar Tarea'}
            </button>
            
            {editandoId && (
              <button
                type="button"
                onClick={cancelarEdicion}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-medium"
              >
                Cancelar
              </button>
            )}
          </div>
        </form>

        {tareas.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-gray-600">Agrega una tarea nueva</p>
          </div>
        ) : (
          <div className="space-y-3">
            {tareas.map((tarea) => (
              <div
                key={tarea.id}
                className={`p-4 rounded-lg border flex items-start gap-3 transition ${
                  tarea.completada ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'
                }`}
              >
                <input
                  type="checkbox"
                  checked={tarea.completada}
                  onChange={() => alternarCompletada(tarea)}
                  className="w-5 h-5 cursor-pointer mt-0.5"
                />
                <div className="flex-1">
                  <p className={`text-base ${tarea.completada ? 'line-through text-gray-400' : 'text-gray-800'}`}>
                    {tarea.texto}
                  </p>
                  {tarea.horario && (
                    <p className="text-sm text-gray-600 mt-1">Hora: {tarea.horario}</p>
                  )}
                  {tarea.fecha && (
                    <p className="text-sm text-gray-500 mt-1">Fecha: {tarea.fecha}</p>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => iniciarEdicion(tarea)}
                    className="px-2 py-1 bg-amber-100 text-amber-700 rounded text-sm hover:bg-amber-200 transition font-medium"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => borrarTarea(tarea.id)}
                    className="px-2 py-1 bg-red-100 text-red-600 rounded text-sm hover:bg-red-200 transition font-medium"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        
        <p className="text-center text-sm text-gray-500 mt-6">
          Haz clic en la casilla para marcar la tarea como completada
        </p>
      </div>
    </div>
  );
}