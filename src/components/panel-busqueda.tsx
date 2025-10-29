'use client';

import { useState, FormEvent } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, RotateCcw, Landmark, AreaChart, BarChart, MapPin } from 'lucide-react';
import type { Departamento } from '@/lib/types';
import { GradientText } from '@/components/ui/gradient-text';

interface PanelBusquedaProps {
  onSearch: (query: string) => void;
  isSearching: boolean;
  searchedDepartment: Departamento | null;
  onReset: () => void;
}

export function PanelBusqueda({ onSearch, isSearching, searchedDepartment, onReset }: PanelBusquedaProps) {
  const [terminoBusqueda, setTerminoBusqueda] = useState('');

  const manejarSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearch(terminoBusqueda);
  };
  
  const manejarReinicio = () => {
    setTerminoBusqueda('');
    onReset();
  };

  return (
    <div className="flex flex-col h-full">
      <CardHeader className="pt-8">
        <div className="flex items-center gap-3 mb-2">
            <MapPin className="h-8 w-8 text-primary"/>
            <CardTitle className="text-2xl font-headline font-bold">
               <GradientText>
                  Peru DepHub
                </GradientText>
            </CardTitle>
        </div>
        <CardDescription className="text-md text-card-foreground/80">
          Explora los datos estadísticos de los departamentos del Perú.
        </CardDescription>
      </CardHeader>
      
      <CardContent className="flex-grow mt-6">
        <form onSubmit={manejarSubmit} className="flex flex-col gap-4">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Buscar por nombre o ID..."
              value={terminoBusqueda}
              onChange={(e) => setTerminoBusqueda(e.target.value)}
              className="pl-10 h-11 text-base rounded-lg shadow-inner bg-card-foreground/5 border-border focus:bg-card-foreground/10"
              disabled={isSearching}
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={isSearching || !terminoBusqueda.trim()} className="flex-grow h-11 rounded-lg text-base bg-primary/90 hover:bg-primary">
              {isSearching ? 'Buscando...' : 'Buscar'}
            </Button>
            <Button type="button" variant="outline" onClick={manejarReinicio} aria-label="Reiniciar" title="Reiniciar" className="h-11 w-11 rounded-lg">
              <RotateCcw className="h-5 w-5" />
            </Button>
          </div>
        </form>

        {searchedDepartment && (
          <div className="mt-8 animate-in fade-in-50 duration-500">
            <Card className="bg-card-foreground/5 border-primary/20 overflow-hidden shadow-lg">
               <div className="h-2 bg-primary w-full" />
              <CardHeader>
                <CardTitle className="text-xl font-headline text-primary-foreground">{searchedDepartment.nombdep}</CardTitle>
                <CardDescription className="text-card-foreground/60">IDDP: {searchedDepartment.iddp}</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 text-sm">
                <div className="flex items-center gap-3 p-3 bg-card-foreground/5 rounded-md">
                  <BarChart className="h-6 w-6 text-primary" />
                  <div>
                    <p className="font-semibold text-lg">{searchedDepartment.count_registros.toLocaleString()}</p>
                    <p className="text-card-foreground/60">Registros</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-card-foreground/5 rounded-md">
                  <AreaChart className="h-6 w-6 text-primary" />
                  <div>
                    <p className="font-semibold text-lg">{searchedDepartment.hectares.toLocaleString('es-PE')} ha</p>
                    <p className="text-card-foreground/60">Hectáreas</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </CardContent>

      <CardFooter className="text-xs text-card-foreground/40 text-center justify-center pb-6">
        <p>Datos proporcionados por la IDEP.</p>
      </CardFooter>
    </div>
  );
}
