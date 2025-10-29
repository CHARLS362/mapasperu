'use client';

import { useState, FormEvent } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, RotateCcw, Landmark, AreaChart, BarChart } from 'lucide-react';
import type { Departamento } from '@/lib/types';
import { GradientText } from '@/components/ui/gradient-text';

interface PanelBusquedaProps {
  onSearch: (query: string) => void;
  isSearching: boolean;
  searchedDepartment: Departamento | null;
  onReset: () => void;
}

export function PanelBusqueda({ onSearch, isSearching, searchedDepartment, onReset }: PanelBusquedaProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearch(searchQuery);
  };
  
  const handleReset = () => {
    setSearchQuery('');
    onReset();
  };

  return (
    <div className="flex flex-col h-full">
      <CardHeader>
        <div className="flex items-center gap-3 mb-2">
            <Landmark className="h-8 w-8 text-primary"/>
            <CardTitle className="text-2xl font-headline font-bold">
               <GradientText
                  animationSpeed={5}
                >
                  Peru DepHub
                </GradientText>
            </CardTitle>
        </div>
        <CardDescription className="text-md text-muted-foreground">
          Explora los datos estadísticos de los departamentos del Perú.
        </CardDescription>
      </CardHeader>
      
      <CardContent className="flex-grow">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Buscar por nombre o ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 text-base rounded-lg shadow-inner"
              disabled={isSearching}
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={isSearching || !searchQuery.trim()} className="flex-grow h-11 rounded-lg text-base">
              {isSearching ? 'Buscando...' : 'Buscar'}
            </Button>
            <Button type="button" variant="outline" onClick={handleReset} aria-label="Reiniciar" title="Reiniciar" className="h-11 w-11 rounded-lg">
              <RotateCcw className="h-5 w-5" />
            </Button>
          </div>
        </form>

        {searchedDepartment && (
          <div className="mt-8 animate-in fade-in-50">
            <Card className="bg-secondary/50 border-primary/20">
              <CardHeader>
                <CardTitle className="text-xl font-headline">{searchedDepartment.nombdep}</CardTitle>
                <CardDescription>IDDP: {searchedDepartment.iddp}</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 text-sm">
                <div className="flex items-center gap-3">
                  <BarChart className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-semibold">{searchedDepartment.count_registros.toLocaleString()}</p>
                    <p className="text-muted-foreground">Registros</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <AreaChart className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-semibold">{searchedDepartment.hectares.toLocaleString('es-PE')} ha</p>
                    <p className="text-muted-foreground">Hectáreas</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </CardContent>

      <CardFooter className="text-xs text-muted-foreground text-center justify-center">
        <p>Datos proporcionados por la Infraestructura de Datos Espaciales del Perú.</p>
      </CardFooter>
    </div>
  );
}
