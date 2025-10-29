'use client';

import { useState, useEffect } from 'react';
import type { Departamento } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { PeruMap } from '@/components/peru-mapa';
import { PanelBusqueda } from '@/components/panel-busqueda';

export default function Home() {
  const [departamentos, setDepartamentos] = useState<Departamento[]>([]);
  const [departamentoBuscado, setDepartamentoBuscado] = useState<Departamento | null>(null);
  const [estaCargando, setEstaCargando] = useState(true);
  const [estaBuscando, setEstaBuscando] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    async function obtenerDatos() {
      try {
        const res = await fetch('/api/departamentos');
        if (!res.ok) throw new Error('Falló la carga de datos de departamentos');
        const data: Departamento[] = await res.json();
        setDepartamentos(data);
      } catch (error) {
        console.error(error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "No se pudieron cargar los datos de los departamentos.",
        });
      } finally {
        setEstaCargando(false);
      }
    }
    obtenerDatos();
  }, [toast]);

  const manejarBusqueda = async (query: string) => {
    if (!query.trim()) return;

    setEstaBuscando(true);
    setDepartamentoBuscado(null);

    try {
      const res = await fetch(`/api/departamentos/buscar/${encodeURIComponent(query.trim())}`);
      if (!res.ok) {
        if (res.status === 404) {
          toast({
            variant: "destructive",
            title: "No encontrado",
            description: `No se encontró el departamento "${query}".`,
          });
        } else {
          throw new Error('La búsqueda falló');
        }
        setDepartamentoBuscado(null);
      } else {
        const data: Departamento = await res.json();
        setDepartamentoBuscado(data);
      }
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Error de búsqueda",
        description: "Ocurrió un error al buscar el departamento.",
      });
    } finally {
      setEstaBuscando(false);
    }
  };

  const manejarReinicio = () => {
    setDepartamentoBuscado(null);
  };

  return (
    <main className="grid grid-cols-1 md:grid-cols-12 min-h-screen bg-background">
      <div className="md:col-span-3 lg:col-span-3 xl:col-span-3 bg-card text-card-foreground border-r p-4 sm:p-6 flex flex-col">
        <PanelBusqueda
          onSearch={manejarBusqueda}
          isSearching={estaBuscando}
          searchedDepartment={departamentoBuscado}
          onReset={manejarReinicio}
        />
      </div>
      <div className="md:col-span-9 lg:col-span-9 xl:col-span-9 h-[50vh] md:h-screen w-full flex items-center justify-center p-4">
        <div className="w-full h-full rounded-xl overflow-hidden bg-muted/30 border shadow-inner">
          {estaCargando ? (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground bg-background">
              Cargando mapa...
            </div>
          ) : (
            <PeruMap
              departamentos={departamentos}
              departamentoBuscado={departamentoBuscado}
              onResetView={manejarReinicio}
            />
          )}
        </div>
      </div>
    </main>
  );
}
