'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  RadialLinearScale
} from 'chart.js';
import { Bar, Pie, Radar, Line } from 'react-chartjs-2';
import { HeatwaveRiskData } from '@/types/heatwave';
import { Users, Heart, Home, AlertCircle } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  RadialLinearScale
);

interface VulnerableStatsProps {
  data: HeatwaveRiskData[];
}

export default function VulnerableStats({ data }: VulnerableStatsProps) {
  const formatNumber = (num: number) => {
    if (num >= 10000) return `${(num / 10000).toFixed(1)}만`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}천`;
    return num.toString();
  };

  const calculateTotals = () => {
    const totals = {
      elderly: data.reduce((sum, d) => sum + d.elderlyPopulation, 0),
      lowIncome: data.reduce((sum, d) => sum + d.lowIncomePopulation, 0),
      vulnerable: data.reduce((sum, d) => sum + d.vulnerablePopulation, 0),
      total: data.reduce((sum, d) => sum + d.totalPopulation, 0)
    };

    const averages = {
      elderlyRate: data.reduce((sum, d) => sum + d.elderlyRate, 0) / data.length,
      lowIncomeRate: data.reduce((sum, d) => sum + d.lowIncomeRate, 0) / data.length,
      vulnerableRate: data.reduce((sum, d) => sum + d.vulnerableRate, 0) / data.length
    };

    return { totals, averages };
  };

  const { totals, averages } = calculateTotals();

  const top10Regions = data.slice(0, 10);

  const barChartData = {
    labels: top10Regions.map(d => d.regionName),
    datasets: [
      {
        label: '고령자 비율',
        data: top10Regions.map(d => d.elderlyRate),
        backgroundColor: 'rgba(255, 159, 64, 0.8)',
        borderColor: 'rgba(255, 159, 64, 1)',
        borderWidth: 1
      },
      {
        label: '저소득층 비율',
        data: top10Regions.map(d => d.lowIncomeRate),
        backgroundColor: 'rgba(75, 192, 192, 0.8)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 1
      }
    ]
  };

  const pieChartData = {
    labels: ['고령자', '저소득층', '기타 취약계층', '일반인구'],
    datasets: [
      {
        data: [
          totals.elderly,
          totals.lowIncome,
          totals.vulnerable - totals.elderly - totals.lowIncome,
          totals.total - totals.vulnerable
        ],
        backgroundColor: [
          'rgba(255, 99, 132, 0.8)',
          'rgba(54, 162, 235, 0.8)',
          'rgba(255, 206, 86, 0.8)',
          'rgba(201, 203, 207, 0.8)'
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(201, 203, 207, 1)'
        ],
        borderWidth: 1
      }
    ]
  };

  const radarChartData = {
    labels: ['위험점수', '고령화율', '저소득률', '열스트레스', '취약인구율'],
    datasets: top10Regions.slice(0, 3).map((region, index) => ({
      label: region.regionName,
      data: [
        region.riskScore,
        region.elderlyRate * 2,
        region.lowIncomeRate * 3,
        region.thermalStress,
        region.vulnerableRate * 2
      ],
      backgroundColor: `rgba(${100 + index * 50}, ${150 - index * 30}, ${200 + index * 20}, 0.3)`,
      borderColor: `rgba(${100 + index * 50}, ${150 - index * 30}, ${200 + index * 20}, 1)`,
      borderWidth: 2
    }))
  };

  const riskDistribution = [1, 2, 3, 4, 5].map(level => ({
    level,
    count: data.filter(d => d.riskLevel === level).length
  }));

  const lineChartData = {
    labels: riskDistribution.map(d => `${d.level}등급`),
    datasets: [
      {
        label: '지역 수',
        data: riskDistribution.map(d => d.count),
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        tension: 0.4
      }
    ]
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Users className="h-4 w-4" />
              총 고령자
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(totals.elderly)}명</div>
            <div className="text-xs text-muted-foreground">
              평균 {averages.elderlyRate.toFixed(1)}%
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Home className="h-4 w-4" />
              총 저소득층
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(totals.lowIncome)}명</div>
            <div className="text-xs text-muted-foreground">
              평균 {averages.lowIncomeRate.toFixed(1)}%
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Heart className="h-4 w-4" />
              총 취약인구
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(totals.vulnerable)}명</div>
            <div className="text-xs text-muted-foreground">
              평균 {averages.vulnerableRate.toFixed(1)}%
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              고위험 지역
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {data.filter(d => d.riskLevel >= 4).length}개
            </div>
            <div className="text-xs text-muted-foreground">
              전체의 {((data.filter(d => d.riskLevel >= 4).length / data.length) * 100).toFixed(1)}%
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">취약계층 비율 (상위 10개 지역)</CardTitle>
          </CardHeader>
          <CardContent>
            <Bar 
              data={barChartData} 
              options={{
                responsive: true,
                plugins: {
                  legend: { position: 'top' as const },
                  title: { display: false }
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    max: 50
                  }
                }
              }}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">전체 인구 구성</CardTitle>
          </CardHeader>
          <CardContent>
            <Pie 
              data={pieChartData}
              options={{
                responsive: true,
                plugins: {
                  legend: { position: 'right' as const },
                  title: { display: false }
                }
              }}
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">상위 3개 지역 위험도 비교</CardTitle>
          </CardHeader>
          <CardContent>
            <Radar 
              data={radarChartData}
              options={{
                responsive: true,
                plugins: {
                  legend: { position: 'top' as const }
                },
                scales: {
                  r: {
                    beginAtZero: true,
                    max: 100
                  }
                }
              }}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">위험등급별 지역 분포</CardTitle>
          </CardHeader>
          <CardContent>
            <Line 
              data={lineChartData}
              options={{
                responsive: true,
                plugins: {
                  legend: { display: false },
                  title: { display: false }
                },
                scales: {
                  y: { beginAtZero: true }
                }
              }}
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">취약계층 집중 지역 TOP 5</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data
              .sort((a, b) => b.vulnerableRate - a.vulnerableRate)
              .slice(0, 5)
              .map((region, index) => (
                <div key={region.regionCode} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline">{index + 1}</Badge>
                    <div>
                      <div className="font-medium">{region.regionName}</div>
                      <div className="text-xs text-muted-foreground">
                        취약인구 {formatNumber(region.vulnerablePopulation)}명
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-sm font-medium">{region.vulnerableRate.toFixed(1)}%</div>
                      <Progress value={region.vulnerableRate} className="w-20 h-2" />
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}