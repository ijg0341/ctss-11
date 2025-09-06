'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  ChevronRight, 
  AlertTriangle,
  MapPin
} from 'lucide-react';
import { HeatwaveRiskData } from '@/types/heatwave';
import { getRiskLevelColor } from '@/lib/heatwave-calculator';

interface RiskRankingListProps {
  data: HeatwaveRiskData[];
  onSelectRegion?: (region: HeatwaveRiskData) => void;
}

export default function RiskRankingList({ data, onSelectRegion }: RiskRankingListProps) {
  const getRankBadgeVariant = (rank: number | undefined) => {
    if (!rank) return 'outline';
    if (rank <= 3) return 'destructive';
    if (rank <= 10) return 'default';
    return 'secondary';
  };

  const formatNumber = (num: number) => {
    if (num >= 10000) return `${(num / 10000).toFixed(1)}만`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}천`;
    return num.toString();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>우선순위 방문 대상 지역</span>
          <Badge variant="outline" className="ml-2">
            총 {data.length}개 지역
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-20">순위</TableHead>
              <TableHead>지역명</TableHead>
              <TableHead className="text-center">위험등급</TableHead>
              <TableHead className="text-center">위험점수</TableHead>
              <TableHead className="text-center">고령자</TableHead>
              <TableHead className="text-center">저소득층</TableHead>
              <TableHead className="text-center">취약인구</TableHead>
              <TableHead className="w-20"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((region) => (
              <TableRow 
                key={region.regionCode}
                className="cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => onSelectRegion?.(region)}
              >
                <TableCell>
                  <Badge variant={getRankBadgeVariant(region.riskRank)}>
                    {region.riskRank}위
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <div className="font-medium">{region.regionName}</div>
                      <div className="text-xs text-muted-foreground">
                        {region.regionType === 'sigun' ? '시군' : '읍면동'}
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <Badge 
                    style={{ 
                      backgroundColor: getRiskLevelColor(region.riskLevel),
                      color: 'white'
                    }}
                  >
                    {region.riskLevel}등급
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-center gap-2">
                    <span className="font-medium">{region.riskScore}</span>
                    <Progress 
                      value={region.riskScore} 
                      className="w-16 h-2"
                    />
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-center">
                    <div className="font-medium">
                      {formatNumber(region.elderlyPopulation)}명
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {region.elderlyRate.toFixed(1)}%
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-center">
                    <div className="font-medium">
                      {formatNumber(region.lowIncomePopulation)}명
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {region.lowIncomeRate.toFixed(1)}%
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-center">
                    <div className="font-medium">
                      {formatNumber(region.vulnerablePopulation)}명
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {region.vulnerableRate.toFixed(1)}%
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {data.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            검색 결과가 없습니다
          </div>
        )}

        {data.length > 0 && (
          <div className="mt-6 p-4 bg-muted/50 rounded-lg">
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-orange-500" />
              즉시 대응이 필요한 지역 (4등급 이상)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {data.filter(d => d.riskLevel >= 4).slice(0, 6).map((region) => (
                <div
                  key={region.regionCode}
                  className="flex items-center justify-between p-3 bg-white rounded-lg border cursor-pointer hover:shadow-sm transition-shadow"
                  onClick={() => onSelectRegion?.(region)}
                >
                  <div className="flex items-center gap-3">
                    <Badge 
                      variant="destructive"
                      className="text-xs"
                    >
                      긴급
                    </Badge>
                    <div>
                      <div className="font-medium text-sm">{region.regionName}</div>
                      <div className="text-xs text-muted-foreground">
                        취약인구 {formatNumber(region.vulnerablePopulation)}명
                      </div>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">
                    상세보기
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}