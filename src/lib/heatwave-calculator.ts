import { 
  ThermalComfortData, 
  VulnerablePopulation, 
  HeatwaveRiskData,
  RiskCalculationWeights 
} from '@/types/heatwave';

const DEFAULT_WEIGHTS: RiskCalculationWeights = {
  thermalStress: 0.35,
  elderlyRate: 0.25,
  lowIncomeRate: 0.20,
  disabledRate: 0.10,
  chronicDiseaseRate: 0.10
};

export function calculateThermalStressScore(data: ThermalComfortData): number {
  const weights = [0, 0, 0, 0, 0.1, 0.2, 0.3, 0.5, 0.7, 1];
  let totalScore = 0;
  let totalPopulation = 0;

  for (let grade = 1; grade <= 10; grade++) {
    const populationKey = `thrcf_grd${grade}_livng_ppltn_cnt` as keyof ThermalComfortData;
    const population = (data[populationKey] as number) || 0;
    totalScore += population * weights[grade - 1];
    totalPopulation += population;
  }

  return totalPopulation > 0 ? (totalScore / totalPopulation) * 100 : 0;
}

export function calculateRiskScore(
  thermal: ThermalComfortData,
  vulnerable: VulnerablePopulation,
  weights: RiskCalculationWeights = DEFAULT_WEIGHTS
): number {
  const thermalScore = calculateThermalStressScore(thermal);
  
  const elderlyRate = parseFloat(vulnerable.snctz_ppltn_rt || '0');
  const lowIncomeRate = parseFloat(vulnerable.aninc20mw_orls_ppltn_rt || '0');
  const disabledRate = parseFloat(vulnerable.pwdbs_ppltn_rt || '0');
  const chronicDiseaseRate = parseFloat(vulnerable.chds_ppltn_rt || '0');

  const normalizedElderly = Math.min(elderlyRate * 2, 100);
  const normalizedLowIncome = Math.min(lowIncomeRate * 2.5, 100);
  const normalizedDisabled = Math.min(disabledRate * 5, 100);
  const normalizedChronic = Math.min(chronicDiseaseRate * 2, 100);

  const riskScore = 
    thermalScore * weights.thermalStress +
    normalizedElderly * weights.elderlyRate +
    normalizedLowIncome * weights.lowIncomeRate +
    normalizedDisabled * weights.disabledRate +
    normalizedChronic * weights.chronicDiseaseRate;

  return Math.min(Math.round(riskScore), 100);
}

export function getRiskLevel(score: number): 1 | 2 | 3 | 4 | 5 {
  if (score >= 80) return 5;
  if (score >= 60) return 4;
  if (score >= 40) return 3;
  if (score >= 20) return 2;
  return 1;
}

export function mergeRegionData(
  thermal: ThermalComfortData,
  vulnerable: VulnerablePopulation,
  weights?: RiskCalculationWeights
): HeatwaveRiskData {
  const riskScore = calculateRiskScore(thermal, vulnerable, weights);
  const thermalStress = calculateThermalStressScore(thermal);
  
  const elderlyPopulation = parseInt(vulnerable.snctz_ppltn_cnt || '0');
  const lowIncomePopulation = parseInt(vulnerable.aninc20mw_orls_ppltn_cnt || '0');
  const disabledPopulation = parseInt(vulnerable.pwdbs_ppltn_cnt || '0');
  const totalVulnerable = elderlyPopulation + lowIncomePopulation + disabledPopulation;
  
  const totalPopulation = parseInt(vulnerable.sigun_ppltn_cnt || vulnerable.emd_ppltn_cnt || '0');
  const vulnerableRate = totalPopulation > 0 ? (totalVulnerable / totalPopulation) * 100 : 0;

  return {
    regionCode: (thermal.emd_cd || thermal.sigun_cd).trim(),
    regionName: (thermal.emd_nm || thermal.sigun_nm).trim(),
    regionType: thermal.emd_cd ? 'emd' : 'sigun',
    riskScore,
    riskLevel: getRiskLevel(riskScore),
    thermalStress,
    elderlyPopulation,
    elderlyRate: parseFloat(vulnerable.snctz_ppltn_rt || '0'),
    lowIncomePopulation,
    lowIncomeRate: parseFloat(vulnerable.aninc20mw_orls_ppltn_rt || '0'),
    vulnerablePopulation: totalVulnerable,
    vulnerableRate,
    totalPopulation
  };
}

export function calculateRankings(data: HeatwaveRiskData[]): HeatwaveRiskData[] {
  const sorted = [...data].sort((a, b) => b.riskScore - a.riskScore);
  return sorted.map((item, index) => ({
    ...item,
    riskRank: index + 1
  }));
}

export function getThermalComfortDistribution(data: ThermalComfortData) {
  const distribution = [];
  let totalPopulation = 0;
  
  for (let grade = 1; grade <= 10; grade++) {
    const populationKey = `thrcf_grd${grade}_livng_ppltn_cnt` as keyof ThermalComfortData;
    const population = (data[populationKey] as number) || 0;
    totalPopulation += population;
  }

  for (let grade = 1; grade <= 10; grade++) {
    const populationKey = `thrcf_grd${grade}_livng_ppltn_cnt` as keyof ThermalComfortData;
    const population = (data[populationKey] as number) || 0;
    const percentage = totalPopulation > 0 ? (population / totalPopulation) * 100 : 0;
    
    distribution.push({
      grade,
      population,
      percentage: Math.round(percentage * 10) / 10
    });
  }

  return distribution;
}

export function generateRecommendations(riskData: HeatwaveRiskData): string[] {
  const recommendations: string[] = [];
  
  if (riskData.riskLevel >= 4) {
    recommendations.push('즉시 방문 및 안전 확인이 필요한 최우선 지역입니다');
    recommendations.push('무더위 쉼터 추가 설치를 검토하세요');
    recommendations.push('냉방비 지원 예산 우선 배정을 고려하세요');
  }
  
  if (riskData.elderlyRate > 30) {
    recommendations.push('고령자 밀집 지역으로 정기적인 안부 확인이 필요합니다');
    recommendations.push('폭염 대응 물품(생수, 쿨토시 등) 우선 배포 대상입니다');
  }
  
  if (riskData.lowIncomeRate > 20) {
    recommendations.push('저소득층 냉방비 지원 사업 홍보를 강화하세요');
    recommendations.push('에어컨 설치 지원 사업 대상 지역입니다');
  }
  
  if (riskData.thermalStress > 70) {
    recommendations.push('열쾌적도가 매우 낮은 지역으로 그늘막 설치가 시급합니다');
    recommendations.push('야외 활동 자제 안내 문자 발송이 필요합니다');
  }
  
  if (recommendations.length === 0) {
    recommendations.push('정기적인 모니터링을 유지하세요');
    recommendations.push('폭염 특보 발령 시 대응 체계를 점검하세요');
  }
  
  return recommendations;
}

export function getRiskLevelColor(level: 1 | 2 | 3 | 4 | 5): string {
  const colors = {
    1: '#10b981',
    2: '#84cc16', 
    3: '#fbbf24',
    4: '#f97316',
    5: '#dc2626'
  };
  return colors[level];
}

export function getRiskLevelLabel(level: 1 | 2 | 3 | 4 | 5): string {
  const labels = {
    1: '매우 낮음',
    2: '낮음',
    3: '보통',
    4: '높음',
    5: '매우 높음'
  };
  return labels[level];
}