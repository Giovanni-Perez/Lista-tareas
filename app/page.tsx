'use client';

import Link from 'next/link';

export default function Inicio() {
  return (
    <div className="min-h-screen bg-blue-50 flex flex-col items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-blue-700 mb-4">Mis Tareas</h1>
        <p className="text-lg text-gray-600 mb-8">Organiza tus pendientes de forma sencilla</p>
        
        <Link href="/tareas">
          <button className="bg-blue-600 hover:bg-blue-700 text-white py-3 px-8 rounded-lg font-medium transition">
            Comenzar
          </button>
        </Link>
      </div>
    </div>
  );
}