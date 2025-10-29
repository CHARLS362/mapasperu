'use client';

import { useState, useEffect, FormEvent } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PeruMap } from '@/components/peru-map';
import type { DepartmentData } from '@/lib/types';
import { Search, RotateCcw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Home() {
  const [departmentsData, setDepartmentsData] = useState<DepartmentData[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchedDepartment, setSearchedDepartment] = useState<DepartmentData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/departamentos');
        if (!res.ok) throw new Error('Failed to fetch departments data');
        const data: DepartmentData[] = await res.json();
        setDepartmentsData(data);
      } catch (error) {
        console.error(error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "No se pudieron cargar los datos de los departamentos.",
        });
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, [toast]);

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setSearchedDepartment(null);

    try {
      const res = await fetch(`/api/departamentos/buscar/${encodeURIComponent(searchQuery.trim())}`);
      if (!res.ok) {
        if (res.status === 404) {
          toast({
            variant: "destructive",
            title: "No encontrado",
            description: `No se encontró el departamento "${searchQuery}".`,
          });
        } else {
          throw new Error('Search failed');
        }
        setSearchedDepartment(null);
      } else {
        const data: DepartmentData = await res.json();
        setSearchedDepartment(data);
      }
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Error de búsqueda",
        description: "Ocurrió un error al buscar el departamento.",
      });
    } finally {
      setIsSearching(false);
    }
  };

  const handleReset = () => {
    setSearchQuery('');
    setSearchedDepartment(null);
  };

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-4xl">
        <Card className="shadow-lg border-none">
          <CardHeader>
            <CardTitle className="text-3xl font-headline font-bold">Peru DepHub</CardTitle>
            <CardDescription>Mapa interactivo de los departamentos del Perú</CardDescription>
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-center gap-2 pt-4">
              <div className="relative w-full sm:flex-grow">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                 <Input
                  type="text"
                  placeholder="Buscar por nombre o IDDP..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  disabled={isSearching}
                />
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <Button type="submit" disabled={isSearching || !searchQuery.trim()} className="w-full sm:w-auto">
                  {isSearching ? 'Buscando...' : 'Buscar'}
                </Button>
                <Button type="button" variant="outline" onClick={handleReset} aria-label="Reiniciar mapa" title="Reiniciar mapa">
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>
            </form>
          </CardHeader>
          <CardContent>
            <div className="aspect-[4/3] w-full bg-card rounded-lg overflow-hidden relative border">
              {isLoading ? (
                 <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                   Cargando mapa...
                 </div>
              ) : (
                <PeruMap
                  departmentsData={departmentsData}
                  searchedDepartment={searchedDepartment}
                  onResetView={handleReset}
                />
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
