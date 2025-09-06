'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, MapPin, Users, TrendingUp, ArrowRight, Shield } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-yellow-50">
      <div className="container mx-auto px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <Badge variant="destructive" className="mb-4">2025 CLIMATE TECH SUMMIT</Badge>
          <h1 className="text-5xl md:text-7xl font-bold mb-6">
            <span className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
              폭염 취약계층
            </span>
          </h1>
          <h2 className="text-4xl md:text-6xl font-bold mb-6">
            <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
              우선순위 지원 시스템
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            데이터 기반으로 폭염 위험지역과 취약계층을 식별하여
            한정된 복지 자원을 가장 시급한 곳부터 효과적으로 배분합니다
          </p>
          <Link href="/heatwave">
            <Button size="lg" className="text-lg px-8 py-6">
              대시보드 시작하기 <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12"
        >
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-red-500" />
                즉시 대응 필요
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-600">15개</div>
              <p className="text-sm text-muted-foreground">고위험 지역</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Users className="h-4 w-4 text-orange-500" />
                취약인구
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">12.3만명</div>
              <p className="text-sm text-muted-foreground">보호 대상</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <MapPin className="h-4 w-4 text-blue-500" />
                관할 지역
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">632개</div>
              <p className="text-sm text-muted-foreground">모니터링 중</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-green-500" />
                효율성 증대
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">73%</div>
              <p className="text-sm text-muted-foreground">업무 단축</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="max-w-5xl mx-auto"
        >
          <Card className="border-2 border-orange-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-orange-500" />
                시스템 특징
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-2">실시간 데이터 분석</h3>
                  <p className="text-sm text-muted-foreground">
                    열쾌적도, 인구통계, 소득수준 등 다차원 데이터를 실시간으로 분석하여 
                    위험도를 계산합니다
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">우선순위 자동 산정</h3>
                  <p className="text-sm text-muted-foreground">
                    복잡한 데이터를 기반으로 방문 우선순위를 자동으로 계산하여 
                    현장 실무자의 의사결정을 지원합니다
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">맞춤형 권고사항</h3>
                  <p className="text-sm text-muted-foreground">
                    각 지역별 특성에 맞는 구체적인 대응 방안과 정책 제언을 
                    자동으로 생성합니다
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">효과 측정 가능</h3>
                  <p className="text-sm text-muted-foreground">
                    대응 전후 데이터 비교를 통해 정책 효과를 정량적으로 
                    측정하고 개선할 수 있습니다
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.9 }}
          className="text-center mt-12"
        >
          <p className="text-sm text-muted-foreground">
            본 시스템은 기후기술스타트업서밋 해커톤에서 개발되었습니다
          </p>
        </motion.div>
      </div>
    </div>
  );
}
