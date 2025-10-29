'use client';

import React, { useRef, useEffect, useState, useMemo } from 'react';
import * as d3 from 'd3';
import * as topojson from 'topojson-client';
import type { Topology } from 'topojson-specification';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import type { DepartmentData } from '@/lib/types';
import { cn } from '@/lib/utils';

interface DepartmentProperties {
  NOMBDEP: string;
  FIRST_IDDP: string;
  count_registros?: number;
  hectares?: number;
}

interface DepartmentFeature extends Feature<Geometry, DepartmentProperties> {}

interface TooltipState {
  visible: boolean;
  data: DepartmentProperties | null;
  x: number;
  y: number;
}

interface PeruMapProps {
  departmentsData: DepartmentData[];
  searchedDepartment: DepartmentData | null;
  onResetView: () => void;
}

const Tooltip = ({ data, x, y }: { data: DepartmentProperties; x: number; y: number }) => {
  if (!data) return null;
  
  return (
    <div
      className="absolute p-3 rounded-lg shadow-xl bg-background/90 backdrop-blur-sm text-foreground text-sm pointer-events-none transition-opacity duration-200 border"
      style={{ left: x, top: y, transform: 'translate(15px, -50px)' }}
    >
      <p className="font-bold text-base mb-1">{data.NOMBDEP}</p>
      <p>IDDP: <span className="font-medium">{data.FIRST_IDDP}</span></p>
      <p>Registros: <span className="font-medium">{data.count_registros?.toLocaleString() || 'N/A'}</span></p>
      <p>Hectáreas: <span className="font-medium">{data.hectares?.toLocaleString() || 'N/A'}</span></p>
    </div>
  );
};

export function PeruMap({ departmentsData, searchedDepartment, onResetView }: PeruMapProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [geoData, setGeoData] = useState<FeatureCollection<Geometry, DepartmentProperties> | null>(null);
  const [tooltip, setTooltip] = useState<TooltipState>({ visible: false, data: null, x: 0, y: 0 });
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  const colorScale = useMemo(() => {
    if (!departmentsData) return () => '#ccc';
    const departmentNames = departmentsData.map(d => d.nombdep).sort();
    return d3.scaleOrdinal(d3.schemeCategory10).domain(departmentNames);
  }, [departmentsData]);

  useEffect(() => {
    async function loadMapData() {
      try {
        const topology = await d3.json<Topology>('/peru_departamental_simple.json');
        if (topology && topology.objects.peru_departamental_simple) {
          const geojson = topojson.feature(topology, topology.objects.peru_departamental_simple) as FeatureCollection<Geometry, DepartmentProperties>;

          geojson.features.forEach((feature: DepartmentFeature) => {
            const data = departmentsData.find(d => d.iddp === feature.properties.FIRST_IDDP);
            if (data) {
              feature.properties.count_registros = data.count_registros;
              feature.properties.hectares = data.hectares;
            }
          });
          setGeoData(geojson);
        }
      } catch (error) {
        console.error("Failed to load map data:", error);
      }
    }
    if (departmentsData.length > 0) {
      loadMapData();
    }
  }, [departmentsData]);

  useEffect(() => {
    const resizeObserver = new ResizeObserver(entries => {
      if (entries[0]) {
        const { width, height } = entries[0].contentRect;
        setDimensions({ width, height });
      }
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  const { projection, pathGenerator } = useMemo(() => {
    if (!geoData || dimensions.width === 0) {
      return { projection: null, pathGenerator: null };
    }
    const proj = d3.geoMercator().fitSize([dimensions.width, dimensions.height], geoData);
    const path = d3.geoPath().projection(proj);
    return { projection: proj, pathGenerator: path };
  }, [geoData, dimensions.width, dimensions.height]);

  useEffect(() => {
    if (!pathGenerator || !svgRef.current || !geoData) return;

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

    if (searchedDepartment && geoData) {
      const searchedFeature = geoData.features.find(f => f.properties.FIRST_IDDP === searchedDepartment.iddp);
      if (searchedFeature) {
        const bounds = pathGenerator.bounds(searchedFeature);
        const dx = bounds[1][0] - bounds[0][0];
        const dy = bounds[1][1] - bounds[0][1];
        const x = (bounds[0][0] + bounds[1][0]) / 2;
        const y = (bounds[0][1] + bounds[1][1]) / 2;
        const scale = Math.max(1, Math.min(8, 0.9 / Math.max(dx / dimensions.width, dy / dimensions.height)));
        const translate = [dimensions.width / 2 - scale * x, dimensions.height / 2 - scale * y];
        
        svg.transition()
           .duration(750)
           .call(zoom.transform, d3.zoomIdentity.translate(translate[0], translate[1]).scale(scale));
      }
    } else {
        svg.transition().duration(750).call(zoom.transform, d3.zoomIdentity);
    }
  }, [pathGenerator, searchedDepartment, geoData, dimensions, onResetView]);
  
  const handleMouseMove = (event: React.MouseEvent<SVGPathElement>, feature: DepartmentFeature) => {
    const [x, y] = d3.pointer(event);
    setTooltip({ visible: true, data: feature.properties, x: x, y: y });
  };
  
  const handleMouseLeave = () => {
    setTooltip(prevState => ({ ...prevState, visible: false }));
  };

  return (
    <div ref={containerRef} className="w-full h-full relative cursor-grab active:cursor-grabbing">
      <svg ref={svgRef} className="w-full h-full">
        <g className="map-content">
          {geoData && pathGenerator && geoData.features.map((feature, i) => (
            <path
              key={i}
              d={pathGenerator(feature) || ''}
              fill={colorScale(feature.properties.NOMBDEP)}
              className={cn(
                'department stroke-background dark:stroke-gray-900 stroke-[1px] transition-all duration-200 ease-in-out brightness-90 hover:brightness-110',
                { 'department-searched': searchedDepartment?.iddp === feature.properties.FIRST_IDDP }
              )}
              onMouseMove={(e) => handleMouseMove(e, feature)}
              onMouseLeave={handleMouseLeave}
            />
          ))}
        </g>
      </svg>
      {tooltip.visible && tooltip.data && <Tooltip data={tooltip.data} x={tooltip.x} y={tooltip.y} />}
    </div>
  );
}
