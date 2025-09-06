'use client';

import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Users,
  Heart,
  Home,
  AlertCircle,
  Thermometer,
  MapPin,
  Phone,
  FileText,
  TrendingUp
} from 'lucide-react';
import { HeatwaveRiskData, RegionDetail } from '@/types/heatwave';
import { fetchRegionDetail } from '@/lib/heatwave-api';
import { 
  getThermalComfortDistribution, 
  generateRecommendations,
  getRiskLevelColor,
  getRiskLevelLabel 
} from '@/lib/heatwave-calculator';

interface RegionDetailModalProps {
  region: HeatwaveRiskData;
  isOpen: boolean;
  onClose: () => void;
}

export default function RegionDetailModal({ region, isOpen, onClose }: RegionDetailModalProps) {
  const [detail, setDetail] = useState<RegionDetail | null>(null);
  const [, setLoading] = useState(false);

  useEffect(() => {
    const loadDetail = async () => {
      setLoading(true);
      try {
        const data = await fetchRegionDetail(region.regionCode, region.regionType);
        if (data) {
          const distribution = getThermalComfortDistribution(data.thermal);
          const recommendations = generateRecommendations(region);
          
          const regionDetail: RegionDetail = {
            ...region,
            thermalComfortDistribution: distribution,
            vulnerableGroups: {
              under5: { 
                count: parseInt(data.vulnerable.age5udr_ppltn_cnt || '0'), 
                rate: parseFloat(data.vulnerable.age5udr_ppltn_rt || '0') 
              },
              over65: { 
                count: parseInt(data.vulnerable.snctz_ppltn_cnt || '0'), 
                rate: parseFloat(data.vulnerable.snctz_ppltn_rt || '0') 
              },
              disabled: { 
                count: parseInt(data.vulnerable.pwdbs_ppltn_cnt || '0'), 
                rate: parseFloat(data.vulnerable.pwdbs_ppltn_rt || '0') 
              },
              chronicDisease: { 
                count: parseInt(data.vulnerable.chds_ppltn_cnt || '0'), 
                rate: parseFloat(data.vulnerable.chds_ppltn_rt || '0') 
              },
              lowIncome: { 
                count: parseInt(data.vulnerable.aninc20mw_orls_ppltn_cnt || '0'), 
                rate: parseFloat(data.vulnerable.aninc20mw_orls_ppltn_rt || '0') 
              }
            },
            recommendations
          };
          
          setDetail(regionDetail);
        }
      } catch (error) {
        console.error('Failed to load region detail:', error);
      } finally {
        setLoading(false);
      }
    };

    if (isOpen && region) {
      loadDetail();
    }
  }, [isOpen, region]);

  const formatNumber = (num: number) => {
    if (num >= 10000) return `${(num / 10000).toFixed(1)}만`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}천`;
    return num.toString();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              {region.regionName}
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline">{region.riskRank}위</Badge>
              <Badge 
                style={{ 
                  backgroundColor: getRiskLevelColor(region.riskLevel),
                  color: 'white'
                }}
              >
                {getRiskLevelLabel(region.riskLevel)}
              </Badge>
            </div>
          </DialogTitle>
          <DialogDescription>
            {region.regionType === 'sigun' ? '시군' : '읍면동'} | 
            총인구 {formatNumber(region.totalPopulation)}명 | 
            위험점수 {region.riskScore}점
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4">
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">종합 현황</TabsTrigger>
              <TabsTrigger value="vulnerable">취약계층 분석</TabsTrigger>
              <TabsTrigger value="recommendations">대응 권고사항</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Thermometer className="h-4 w-4" />
                      열쾌적 등급 분포
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {detail?.thermalComfortDistribution && (
                      <div className="space-y-2">
                        {detail.thermalComfortDistribution
                          .filter(d => d.population > 0)
                          .map(dist => (
                            <div key={dist.grade} className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-medium">{dist.grade}등급</span>
                                <Progress value={dist.percentage} className="w-20 h-2" />
                              </div>
                              <span className="text-xs text-muted-foreground">
                                {formatNumber(dist.population)}명 ({dist.percentage}%)
                              </span>
                            </div>
                          ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <TrendingUp className="h-4 w-4" />
                      위험도 평가
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm">열스트레스</span>
                      <div className="flex items-center gap-2">
                        <Progress value={region.thermalStress} className="w-20 h-2" />
                        <span className="text-sm font-medium">{Math.round(region.thermalStress)}%</span>
                      </div>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">고령화율</span>
                      <div className="flex items-center gap-2">
                        <Progress value={region.elderlyRate * 2} className="w-20 h-2" />
                        <span className="text-sm font-medium">{region.elderlyRate.toFixed(1)}%</span>
                      </div>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">저소득층</span>
                      <div className="flex items-center gap-2">
                        <Progress value={region.lowIncomeRate * 2.5} className="w-20 h-2" />
                        <span className="text-sm font-medium">{region.lowIncomeRate.toFixed(1)}%</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">주요 지표</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold">{region.riskScore}</div>
                      <div className="text-xs text-muted-foreground">종합 위험점수</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{formatNumber(region.vulnerablePopulation)}</div>
                      <div className="text-xs text-muted-foreground">취약인구</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{region.vulnerableRate.toFixed(1)}%</div>
                      <div className="text-xs text-muted-foreground">취약인구 비율</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="vulnerable" className="space-y-4">
              {detail?.vulnerableGroups && (
                <div className="grid grid-cols-1 gap-4">
                  {Object.entries(detail.vulnerableGroups).map(([key, value]) => {
                    const labels = {
                      under5: { icon: Users, label: '5세 미만', color: 'text-blue-500' },
                      over65: { icon: Heart, label: '65세 이상', color: 'text-orange-500' },
                      disabled: { icon: Users, label: '장애인', color: 'text-purple-500' },
                      chronicDisease: { icon: Heart, label: '만성질환자', color: 'text-red-500' },
                      lowIncome: { icon: Home, label: '저소득층', color: 'text-green-500' }
                    };
                    const config = labels[key as keyof typeof labels];
                    const Icon = config.icon;
                    
                    return (
                      <Card key={key}>
                        <CardContent className="pt-6">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <Icon className={`h-5 w-5 ${config.color}`} />
                              <div>
                                <div className="font-medium">{config.label}</div>
                                <div className="text-sm text-muted-foreground">
                                  {formatNumber(value.count)}명
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-2xl font-bold">{value.rate.toFixed(1)}%</div>
                              <Progress value={value.rate * 2} className="w-20 h-2 mt-1" />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </TabsContent>

            <TabsContent value="recommendations" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-orange-500" />
                    권고 조치사항
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {detail?.recommendations.map((rec, index) => (
                      <div key={index} className="flex items-start gap-2">
                        <span className="text-orange-500 mt-0.5">•</span>
                        <span className="text-sm">{rec}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      긴급 연락처
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="text-sm">
                      <div className="font-medium">재난안전대책본부</div>
                      <div className="text-muted-foreground">119</div>
                    </div>
                    <div className="text-sm">
                      <div className="font-medium">복지상담센터</div>
                      <div className="text-muted-foreground">129</div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      보고서 생성
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button className="w-full" size="sm">
                      상세 보고서 다운로드
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}