'use client';

import { useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { HeatwaveRiskData } from '@/types/heatwave';
import { getRiskLevelColor, getRiskLevelLabel } from '@/lib/heatwave-calculator';

interface HeatwaveMapProps {
  data: HeatwaveRiskData[];
  onSelectRegion?: (region: HeatwaveRiskData) => void;
}

export default function HeatwaveMap({ data, onSelectRegion }: HeatwaveMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const initializeMap = () => {
      const sampleMapData = generateSampleMapData(data);
      
      if (mapRef.current) {
        renderMap(sampleMapData);
      }
    };

    if (typeof window !== 'undefined' && mapRef.current) {
      initializeMap();
    }
  }, [data]);

  const generateSampleMapData = (regions: HeatwaveRiskData[]) => {
    const baseCoordinates = {
      lat: 37.5665,
      lng: 126.9780
    };

    return regions.slice(0, 50).map((region, index) => {
      const angle = (index / 50) * 2 * Math.PI;
      const radius = 0.05 + (Math.random() * 0.1);
      
      return {
        ...region,
        coordinates: {
          lat: baseCoordinates.lat + (Math.cos(angle) * radius),
          lng: baseCoordinates.lng + (Math.sin(angle) * radius)
        }
      };
    });
  };

  const renderMap = (mapData: HeatwaveRiskData[]) => {
    if (!mapRef.current) return;

    mapRef.current.innerHTML = '';
    
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 800 600');
    svg.setAttribute('class', 'w-full h-full');

    mapData.forEach((region, index) => {
      if (!region.coordinates) return;
      const x = 100 + (region.coordinates.lng - 126.5) * 500;
      const y = 300 - (region.coordinates.lat - 37.5) * 500;
      const size = 20 + (region.riskScore / 100) * 30;

      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', x.toString());
      circle.setAttribute('cy', y.toString());
      circle.setAttribute('r', size.toString());
      circle.setAttribute('fill', getRiskLevelColor(region.riskLevel));
      circle.setAttribute('opacity', '0.6');
      circle.setAttribute('class', 'cursor-pointer hover:opacity-100 transition-opacity');
      
      circle.addEventListener('click', () => {
        if (onSelectRegion) onSelectRegion(region);
      });

      const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
      title.textContent = `${region.regionName}: 위험도 ${region.riskScore}점`;
      circle.appendChild(title);

      svg.appendChild(circle);

      if (index < 10) {
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', x.toString());
        text.setAttribute('y', (y + size + 15).toString());
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('class', 'text-xs font-medium fill-current');
        text.textContent = region.regionName;
        svg.appendChild(text);
      }
    });

    mapRef.current.appendChild(svg);
  };

  const top5Regions = data.slice(0, 5);

  return (
    <Card>
      <CardHeader>
        <CardTitle>폭염 위험도 지도</CardTitle>
        <div className="flex gap-4 mt-2">
          {[5, 4, 3, 2, 1].map(level => (
            <div key={level} className="flex items-center gap-1">
              <div 
                className="w-4 h-4 rounded"
                style={{ backgroundColor: getRiskLevelColor(level as 1 | 2 | 3 | 4 | 5) }}
              />
              <span className="text-xs">{getRiskLevelLabel(level as 1 | 2 | 3 | 4 | 5)}</span>
            </div>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <div 
              ref={mapRef} 
              className="h-[500px] bg-slate-50 rounded-lg relative border"
            >
              <div className="absolute top-4 left-4 bg-white p-3 rounded-lg shadow-sm">
                <h3 className="font-semibold text-sm mb-2">최우선 대응지역</h3>
                <div className="space-y-1">
                  {top5Regions.map((region, index) => (
                    <div 
                      key={region.regionCode}
                      className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded"
                      onClick={() => onSelectRegion?.(region)}
                    >
                      <Badge 
                        variant="destructive" 
                        className="text-xs"
                      >
                        {index + 1}위
                      </Badge>
                      <span className="text-sm">{region.regionName}</span>
                      <span className="text-xs text-muted-foreground">
                        {region.riskScore}점
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">지도 범례</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-xs text-muted-foreground">
                  원의 크기: 위험도 점수<br/>
                  원의 색상: 위험 등급
                </p>
                <div className="space-y-2 pt-2">
                  <div className="text-xs">
                    <span className="font-semibold">클릭하여 상세정보 보기</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    각 지역을 클릭하면 상세 정보를 확인할 수 있습니다
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">위험도 분포</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {[5, 4, 3, 2, 1].map(level => {
                    const count = data.filter(d => d.riskLevel === level).length;
                    const percentage = data.length > 0 ? (count / data.length) * 100 : 0;
                    return (
                      <div key={level} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-3 h-3 rounded"
                            style={{ backgroundColor: getRiskLevelColor(level as 1 | 2 | 3 | 4 | 5) }}
                          />
                          <span className="text-xs">{level}등급</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium">{count}개</span>
                          <span className="text-xs text-muted-foreground">
                            ({percentage.toFixed(1)}%)
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}