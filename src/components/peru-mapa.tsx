'use client';

import React, { useRef, useEffect, useState, useMemo } from 'react';
import * as d3 from 'd3';
import * as topojson from 'topojson-client';
import type { Topology } from 'topojson-specification';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import type { Departamento } from '@/lib/types';
import { cn } from '@/lib/utils';

interface PropiedadesDepartamento {
  NOMBDEP: string;
  FIRST_IDDP: string;
  count_registros?: number;
  hectares?: number;
}

interface FeatureDepartamento extends Feature<Geometry, PropiedadesDepartamento> {}

interface EstadoTooltip {
  visible: boolean;
  datos: PropiedadesDepartamento | null;
  x: number;
  y: number;
}

interface PeruMapaProps {
  departamentos: Departamento[];
  departamentoBuscado: Departamento | null;
  onResetView: () => void;
}

const Tooltip = ({ datos, x, y }: { datos: PropiedadesDepartamento; x: number; y: number }) => {
  if (!datos) return null;
  
  return (
    <div
      className="absolute p-3 rounded-lg shadow-xl bg-background/90 backdrop-blur-sm text-foreground text-sm pointer-events-none transition-opacity duration-200 border"
      style={{ left: x, top: y, transform: 'translate(15px, -50px)' }}
    >
      <p className="font-bold text-base mb-1">{datos.NOMBDEP}</p>
      <p>IDDP: <span className="font-medium">{datos.FIRST_IDDP}</span></p>
      <p>Registros: <span className="font-medium">{datos.count_registros?.toLocaleString() || 'N/A'}</span></p>
      <p>Hectáreas: <span className="font-medium">{datos.hectares?.toLocaleString() || 'N/A'}</span></p>
    </div>
  );
};

export function PeruMap({ departamentos, departamentoBuscado, onResetView }: PeruMapaProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const contenedorRef = useRef<HTMLDivElement>(null);
  const [datosGeo, setDatosGeo] = useState<FeatureCollection<Geometry, PropiedadesDepartamento> | null>(null);
  const [tooltip, setTooltip] = useState<EstadoTooltip>({ visible: false, datos: null, x: 0, y: 0 });
  const [dimensiones, setDimensiones] = useState({ width: 0, height: 0 });

  const escalaDeColor = useMemo(() => {
    if (!departamentos) return () => '#ccc';
    const nombresDepartamentos = departamentos.map(d => d.nombdep).sort();
    return d3.scaleOrdinal(d3.schemeTableau10).domain(nombresDepartamentos);
  }, [departamentos]);

  useEffect(() => {
    async function cargarDatosMapa() {
      try {
        const topologia = await d3.json<Topology>('/peru_departamental_simple.json');
        if (topologia && topologia.objects.peru_departamental_simple) {
          const geojson = topojson.feature(topologia, topologia.objects.peru_departamental_simple) as FeatureCollection<Geometry, PropiedadesDepartamento>;

          geojson.features.forEach((feature: FeatureDepartamento) => {
            const datos = departamentos.find(d => d.iddp === feature.properties.FIRST_IDDP);
            if (datos) {
              feature.properties.count_registros = datos.count_registros;
              feature.properties.hectares = datos.hectares;
            }
          });
          setDatosGeo(geojson);
        }
      } catch (error) {
        console.error("Falló la carga de datos del mapa:", error);
      }
    }
    if (departamentos.length > 0) {
      cargarDatosMapa();
    }
  }, [departamentos]);

  useEffect(() => {
    const observadorRedimension = new ResizeObserver(entradas => {
      if (entradas[0]) {
        const { width, height } = entradas[0].contentRect;
        setDimensiones({ width, height });
      }
    });

    if (contenedorRef.current) {
      observadorRedimension.observe(contenedorRef.current);
    }

    return () => {
      observadorRedimension.disconnect();
    };
  }, []);

  const { proyeccion, generadorDeRuta } = useMemo(() => {
    if (!datosGeo || dimensiones.width === 0) {
      return { proyeccion: null, generadorDeRuta: null };
    }
    const proj = d3.geoMercator().fitSize([dimensiones.width, dimensiones.height], datosGeo);
    const path = d3.geoPath().projection(proj);
    return { proyeccion: proj, generadorDeRuta: path };
  }, [datosGeo, dimensiones.width, dimensiones.height]);

  useEffect(() => {
    if (!generadorDeRuta || !svgRef.current || !datosGeo) return;

    const svg = d3.select(svgRef.current);
    const g = svg.select<SVGGElement>('g.map-content');

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, 10])
      .on('start', (event) => {
        if (event.sourceEvent && (event.sourceEvent.type === 'mousedown' || event.sourceEvent.type === 'touchstart')) {
          onResetView();
        }
      })
      .on('zoom', (event) => {
        g.attr('transform', event.transform.toString());
      });

    svg.call(zoom);

    if (departamentoBuscado && datosGeo) {
      const featureBuscada = datosGeo.features.find(f => f.properties.FIRST_IDDP === departamentoBuscado.iddp);
      if (featureBuscada) {
        const limites = generadorDeRuta.bounds(featureBuscada);
        const dx = limites[1][0] - limites[0][0];
        const dy = limites[1][1] - limites[0][1];
        const x = (limites[0][0] + limites[1][0]) / 2;
        const y = (limites[0][1] + limites[1][1]) / 2;
        const escala = Math.max(1, Math.min(8, 0.9 / Math.max(dx / dimensiones.width, dy / dimensiones.height)));
        const translacion = [dimensiones.width / 2 - escala * x, dimensiones.height / 2 - escala * y];
        
        svg.transition()
           .duration(750)
           .call(zoom.transform, d3.zoomIdentity.translate(translacion[0], translacion[1]).scale(escala));
      }
    } else {
        svg.transition().duration(750).call(zoom.transform, d3.zoomIdentity);
    }
  }, [generadorDeRuta, departamentoBuscado, datosGeo, dimensiones, onResetView]);
  
  const manejarMovimientoMouse = (event: React.MouseEvent<SVGPathElement>, feature: FeatureDepartamento) => {
    const [x, y] = d3.pointer(event);
    setTooltip({ visible: true, datos: feature.properties, x: x, y: y });
  };
  
  const manejarSalidaMouse = () => {
    setTooltip(prevState => ({ ...prevState, visible: false }));
  };

  return (
    <div ref={contenedorRef} className="w-full h-full relative cursor-grab active:cursor-grabbing bg-background">
      <svg ref={svgRef} className="w-full h-full">
        <g className="map-content">
          {datosGeo && generadorDeRuta && datosGeo.features.map((feature, i) => (
            <path
              key={i}
              d={generadorDeRuta(feature) || ''}
              fill={escalaDeColor(feature.properties.NOMBDEP)}
              className={cn(
                'department stroke-background dark:stroke-gray-900 stroke-[0.5px] transition-all duration-200 ease-in-out brightness-95 hover:brightness-110',
                { 'department-searched': departamentoBuscado?.iddp === feature.properties.FIRST_IDDP }
              )}
              onMouseMove={(e) => manejarMovimientoMouse(e, feature)}
              onMouseLeave={manejarSalidaMouse}
            />
          ))}
        </g>
      </svg>
      {tooltip.visible && tooltip.datos && <Tooltip datos={tooltip.datos} x={tooltip.x} y={tooltip.y} />}
    </div>
  );
}
