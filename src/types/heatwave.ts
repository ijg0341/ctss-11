export interface ThermalComfortData {
  sigun_cd: string;
  sigun_nm: string;
  emd_cd?: string;
  emd_nm?: string;
  thrcf_grd1_livng_ppltn_cnt?: number;
  thrcf_grd2_livng_ppltn_cnt?: number;
  thrcf_grd3_livng_ppltn_cnt?: number;
  thrcf_grd4_livng_ppltn_cnt?: number;
  thrcf_grd5_livng_ppltn_cnt?: number;
  thrcf_grd6_livng_ppltn_cnt?: number;
  thrcf_grd7_livng_ppltn_cnt?: number;
  thrcf_grd8_livng_ppltn_cnt?: number;
  thrcf_grd9_livng_ppltn_cnt?: number;
  thrcf_grd10_livng_ppltn_cnt?: number;
  whol_livng_ppltn_cnt?: number;
  [key: string]: string | number | undefined;
}

export interface VulnerablePopulation {
  sigun_cd: string;
  sigun_nm: string;
  emd_cd?: string;
  emd_nm?: string;
  sigun_ppltn_cnt?: string;
  emd_ppltn_cnt?: string;
  age5udr_ppltn_cnt?: string;
  age5udr_ppltn_rt?: string;
  snctz_ppltn_cnt?: string;
  snctz_ppltn_rt?: string;
  pwdbs_ppltn_cnt?: string;
  pwdbs_ppltn_rt?: string;
  hril_ppltn_cnt?: string;
  hril_ppltn_rt?: string;
  chds_ppltn_cnt?: string;
  chds_ppltn_rt?: string;
  mm_avg_earn_amt?: string;
  aninc20mw_orls_ppltn_cnt?: string;
  aninc20mw_orls_ppltn_rt?: string;
  [key: string]: string | number | undefined;
}

export interface HeatwaveRiskData {
  regionCode: string;
  regionName: string;
  regionType: 'sigun' | 'emd';
  riskScore: number;
  riskLevel: 1 | 2 | 3 | 4 | 5;
  riskRank?: number;
  thermalStress: number;
  elderlyPopulation: number;
  elderlyRate: number;
  lowIncomePopulation: number;
  lowIncomeRate: number;
  vulnerablePopulation: number;
  vulnerableRate: number;
  totalPopulation: number;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface HeatwaveMapData {
  type: 'FeatureCollection';
  features: Array<{
    type: 'Feature';
    properties: HeatwaveRiskData;
    geometry: {
      type: 'Polygon' | 'MultiPolygon';
      coordinates: number[][][] | number[][][][];
    };
  }>;
}

export interface RegionDetail extends HeatwaveRiskData {
  thermalComfortDistribution: {
    grade: number;
    population: number;
    percentage: number;
  }[];
  vulnerableGroups: {
    under5: { count: number; rate: number };
    over65: { count: number; rate: number };
    disabled: { count: number; rate: number };
    chronicDisease: { count: number; rate: number };
    lowIncome: { count: number; rate: number };
  };
  recommendations: string[];
  nearbyFacilities?: {
    name: string;
    type: 'coolingCenter' | 'hospital' | 'welfare';
    distance: number;
    address: string;
  }[];
}

export interface DashboardStats {
  totalRegions: number;
  highRiskRegions: number;
  totalVulnerablePopulation: number;
  averageRiskScore: number;
  lastUpdated: string;
  regionTypeBreakdown: {
    sigun: number;
    emd: number;
  };
  riskLevelDistribution: {
    level: number;
    count: number;
    percentage: number;
  }[];
}

export interface FilterOptions {
  regionType: 'all' | 'sigun' | 'emd';
  riskLevel: 'all' | 1 | 2 | 3 | 4 | 5;
  sortBy: 'risk' | 'elderly' | 'lowIncome' | 'vulnerable' | 'name';
  sortOrder: 'asc' | 'desc';
  searchQuery?: string;
}

export interface RiskCalculationWeights {
  thermalStress: number;
  elderlyRate: number;
  lowIncomeRate: number;
  disabledRate: number;
  chronicDiseaseRate: number;
}