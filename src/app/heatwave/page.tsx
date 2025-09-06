'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  AlertCircle,
  Download,
  RefreshCw
} from 'lucide-react';
import { 
  HeatwaveRiskData, 
  DashboardStats, 
  FilterOptions 
} from '@/types/heatwave';
import { fetchHeatwaveRiskData } from '@/lib/heatwave-api';
import { getRiskLevelLabel } from '@/lib/heatwave-calculator';
import HeatwaveMap from '@/components/heatwave/HeatwaveMap';
import RiskRankingList from '@/components/heatwave/RiskRankingList';
import VulnerableStats from '@/components/heatwave/VulnerableStats';
import RegionDetailModal from '@/components/heatwave/RegionDetailModal';

export default function HeatwaveDashboard() {
  const [riskData, setRiskData] = useState<HeatwaveRiskData[]>([]);
  const [filteredData, setFilteredData] = useState<HeatwaveRiskData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRegion, setSelectedRegion] = useState<HeatwaveRiskData | null>(null);
  const [filters, setFilters] = useState<FilterOptions>({
    regionType: 'all',
    riskLevel: 'all',
    sortBy: 'risk',
    sortOrder: 'desc',
    searchQuery: ''
  });
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [riskData, filters]);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchHeatwaveRiskData('all');
      setRiskData(data);
      calculateStats(data);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (data: HeatwaveRiskData[]) => {
    const highRiskRegions = data.filter(d => d.riskLevel >= 4).length;
    const totalVulnerable = data.reduce((sum, d) => sum + d.vulnerablePopulation, 0);
    const avgRiskScore = data.reduce((sum, d) => sum + d.riskScore, 0) / data.length;
    
    const riskLevelDist = [1, 2, 3, 4, 5].map(level => {
      const count = data.filter(d => d.riskLevel === level).length;
      return {
        level,
        count,
        percentage: (count / data.length) * 100
      };
    });

    setStats({
      totalRegions: data.length,
      highRiskRegions,
      totalVulnerablePopulation: totalVulnerable,
      averageRiskScore: Math.round(avgRiskScore),
      lastUpdated: new Date().toISOString(),
      regionTypeBreakdown: {
        sigun: data.filter(d => d.regionType === 'sigun').length,
        emd: data.filter(d => d.regionType === 'emd').length
      },
      riskLevelDistribution: riskLevelDist
    });
  };

  const applyFilters = () => {
    let filtered = [...riskData];

    if (filters.regionType !== 'all') {
      filtered = filtered.filter(d => d.regionType === filters.regionType);
    }

    if (filters.riskLevel !== 'all') {
      filtered = filtered.filter(d => d.riskLevel === filters.riskLevel);
    }

    if (filters.searchQuery) {
      filtered = filtered.filter(d => 
        d.regionName.toLowerCase().includes(filters.searchQuery!.toLowerCase())
      );
    }

    filtered.sort((a, b) => {
      let comparison = 0;
      switch (filters.sortBy) {
        case 'risk':
          comparison = a.riskScore - b.riskScore;
          break;
        case 'elderly':
          comparison = a.elderlyRate - b.elderlyRate;
          break;
        case 'lowIncome':
          comparison = a.lowIncomeRate - b.lowIncomeRate;
          break;
        case 'vulnerable':
          comparison = a.vulnerableRate - b.vulnerableRate;
          break;
        case 'name':
          comparison = a.regionName.localeCompare(b.regionName);
          break;
      }
      return filters.sortOrder === 'desc' ? -comparison : comparison;
    });

    setFilteredData(filtered);
  };

  const exportData = () => {
    const csvContent = [
      ['순위', '지역명', '위험점수', '위험등급', '고령자비율', '저소득층비율', '취약인구'],
      ...filteredData.map(d => [
        d.riskRank,
        d.regionName,
        d.riskScore,
        getRiskLevelLabel(d.riskLevel),
        `${d.elderlyRate.toFixed(1)}%`,
        `${d.lowIncomeRate.toFixed(1)}%`,
        d.vulnerablePopulation
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `폭염취약지역_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <RefreshCw className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">폭염 취약계층 우선순위 지원 시스템</h1>
          <p className="text-muted-foreground mt-2">
            데이터 기반으로 폭염 위험지역과 취약계층을 식별하여 효과적인 복지 자원 배분을 지원합니다
          </p>
        </div>
        <Button onClick={loadData} variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          새로고침
        </Button>
      </div>

      {stats && stats.highRiskRegions > 0 && (
        <Alert className="border-red-200 bg-red-50">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>긴급 대응 필요</AlertTitle>
          <AlertDescription>
            현재 <span className="font-bold text-red-600">{stats.highRiskRegions}개 지역</span>이 
            고위험(4등급 이상)으로 분류되어 즉시 방문 확인이 필요합니다.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">전체 관할 지역</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalRegions || 0}</div>
            <p className="text-xs text-muted-foreground">
              시군 {stats?.regionTypeBreakdown.sigun || 0} / 읍면동 {stats?.regionTypeBreakdown.emd || 0}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">고위험 지역</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {stats?.highRiskRegions || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              즉시 대응 필요
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">총 취약인구</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {((stats?.totalVulnerablePopulation || 0) / 1000).toFixed(1)}천명
            </div>
            <p className="text-xs text-muted-foreground">
              고령자, 저소득층, 장애인
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">평균 위험도</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.averageRiskScore || 0}점</div>
            <p className="text-xs text-muted-foreground">
              100점 만점 기준
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-4 items-center">
        <div className="flex-1">
          <Input
            placeholder="지역명 검색..."
            value={filters.searchQuery}
            onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
            className="max-w-sm"
          />
        </div>
        <Select
          value={filters.regionType}
          onValueChange={(value) => setFilters({ ...filters, regionType: value as 'all' | 'sigun' | 'emd' })}
        >
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">전체</SelectItem>
            <SelectItem value="sigun">시군</SelectItem>
            <SelectItem value="emd">읍면동</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={filters.riskLevel.toString()}
          onValueChange={(value) => setFilters({ ...filters, riskLevel: value === 'all' ? 'all' : parseInt(value) as 1 | 2 | 3 | 4 | 5 })}
        >
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">모든 등급</SelectItem>
            <SelectItem value="5">5등급 (매우높음)</SelectItem>
            <SelectItem value="4">4등급 (높음)</SelectItem>
            <SelectItem value="3">3등급 (보통)</SelectItem>
            <SelectItem value="2">2등급 (낮음)</SelectItem>
            <SelectItem value="1">1등급 (매우낮음)</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" onClick={exportData}>
          <Download className="h-4 w-4 mr-2" />
          내보내기
        </Button>
      </div>

      <Tabs defaultValue="ranking" className="space-y-4">
        <TabsList>
          <TabsTrigger value="ranking">우선순위 목록</TabsTrigger>
          <TabsTrigger value="map">위험도 지도</TabsTrigger>
          <TabsTrigger value="stats">취약인구 통계</TabsTrigger>
        </TabsList>

        <TabsContent value="ranking">
          <RiskRankingList 
            data={filteredData} 
            onSelectRegion={setSelectedRegion}
          />
        </TabsContent>

        <TabsContent value="map">
          <HeatwaveMap 
            data={filteredData}
            onSelectRegion={setSelectedRegion}
          />
        </TabsContent>

        <TabsContent value="stats">
          <VulnerableStats data={filteredData} />
        </TabsContent>
      </Tabs>

      {selectedRegion && (
        <RegionDetailModal
          region={selectedRegion}
          isOpen={!!selectedRegion}
          onClose={() => setSelectedRegion(null)}
        />
      )}
    </div>
  );
}