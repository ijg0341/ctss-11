import { createClient } from '@/utils/supabase/client';
import { 
  ThermalComfortData, 
  VulnerablePopulation, 
  HeatwaveRiskData,
  RiskCalculationWeights 
} from '@/types/heatwave';
import { 
  mergeRegionData, 
  calculateRankings 
} from './heatwave-calculator';

const supabase = createClient();

export async function fetchThermalComfortData(regionType: 'sigun' | 'emd' = 'sigun') {
  const table = regionType === 'sigun' 
    ? 'ts_thrcf_grd_livng_ppltn'
    : 'ts_thrcf_grd_emd_livng_ppltn';
  
  const { data, error } = await supabase
    .from(table)
    .select('*');
  
  if (error) {
    console.error('Error fetching thermal comfort data:', error);
    throw error;
  }
  
  return data as ThermalComfortData[];
}

export async function fetchVulnerablePopulation(regionType: 'sigun' | 'emd' = 'sigun') {
  const table = regionType === 'sigun'
    ? 'tm_sigun_clim_weak_ppltn'
    : 'tm_emd_clim_weak_ppltn';
  
  const { data, error } = await supabase
    .from(table)
    .select('*');
  
  if (error) {
    console.error('Error fetching vulnerable population:', error);
    throw error;
  }
  
  return data as VulnerablePopulation[];
}

export async function fetchHeatwaveRiskData(
  regionType: 'sigun' | 'emd' | 'all' = 'all',
  weights?: RiskCalculationWeights
): Promise<HeatwaveRiskData[]> {
  try {
    const results: HeatwaveRiskData[] = [];
    
    if (regionType === 'sigun' || regionType === 'all') {
      const [thermalData, vulnerableData] = await Promise.all([
        fetchThermalComfortData('sigun'),
        fetchVulnerablePopulation('sigun')
      ]);
      
      console.log('Sigun thermal data count:', thermalData.length);
      console.log('Sigun vulnerable data count:', vulnerableData.length);
      
      // Create map by name since codes don't match directly
      const sigunMapByName = new Map<string, VulnerablePopulation>();
      vulnerableData.forEach(v => {
        const name = v.sigun_nm?.trim();
        if (name) {
          sigunMapByName.set(name, v);
        }
      });
      
      thermalData.forEach(thermal => {
        const thermalName = thermal.sigun_nm?.trim();
        if (thermalName) {
          const vulnerable = sigunMapByName.get(thermalName);
          if (vulnerable) {
            results.push(mergeRegionData(thermal, vulnerable, weights));
          }
        }
      });
    }
    
    if (regionType === 'emd' || regionType === 'all') {
      const [thermalData, vulnerableData] = await Promise.all([
        fetchThermalComfortData('emd'),
        fetchVulnerablePopulation('emd')
      ]);
      
      console.log('EMD thermal data count:', thermalData.length);
      console.log('EMD vulnerable data count:', vulnerableData.length);
      
      const emdMap = new Map<string, VulnerablePopulation>();
      vulnerableData.forEach(v => {
        if (v.emd_cd) {
          const code = v.emd_cd.trim();
          emdMap.set(code, v);
        }
      });
      
      thermalData.forEach(thermal => {
        if (thermal.emd_cd) {
          const thermalCode = thermal.emd_cd.trim();
          const vulnerable = emdMap.get(thermalCode);
          if (vulnerable) {
            results.push(mergeRegionData(thermal, vulnerable, weights));
          }
        }
      });
    }
    
    console.log('Total merged results:', results.length);
    return calculateRankings(results);
  } catch (error) {
    console.error('Error fetching heatwave risk data:', error);
    throw error;
  }
}

export async function fetchRegionDetail(
  regionCode: string,
  regionType: 'sigun' | 'emd'
): Promise<{ thermal: ThermalComfortData; vulnerable: VulnerablePopulation } | null> {
  try {
    const thermalTable = regionType === 'sigun' 
      ? 'ts_thrcf_grd_livng_ppltn'
      : 'ts_thrcf_grd_emd_livng_ppltn';
    
    const vulnerableTable = regionType === 'sigun'
      ? 'tm_sigun_clim_weak_ppltn'
      : 'tm_emd_clim_weak_ppltn';
    
    const codeColumn = regionType === 'sigun' ? 'sigun_cd' : 'emd_cd';
    
    const [thermalResult, vulnerableResult] = await Promise.all([
      supabase
        .from(thermalTable)
        .select('*')
        .eq(codeColumn, regionCode)
        .single(),
      supabase
        .from(vulnerableTable)
        .select('*')
        .eq(codeColumn, regionCode)
        .single()
    ]);
    
    if (thermalResult.error || vulnerableResult.error) {
      console.error('Error fetching region detail:', thermalResult.error || vulnerableResult.error);
      return null;
    }
    
    return {
      thermal: thermalResult.data as ThermalComfortData,
      vulnerable: vulnerableResult.data as VulnerablePopulation
    };
  } catch (error) {
    console.error('Error fetching region detail:', error);
    return null;
  }
}

export async function searchRegions(query: string): Promise<HeatwaveRiskData[]> {
  if (!query || query.length < 2) return [];
  
  try {
    const [sigunThermal, sigunVulnerable, emdThermal, emdVulnerable] = await Promise.all([
      supabase
        .from('ts_thrcf_grd_livng_ppltn')
        .select('*')
        .ilike('sigun_nm', `%${query}%`),
      supabase
        .from('tm_sigun_clim_weak_ppltn')
        .select('*')
        .ilike('sigun_nm', `%${query}%`),
      supabase
        .from('ts_thrcf_grd_emd_livng_ppltn')
        .select('*')
        .ilike('emd_nm', `%${query}%`),
      supabase
        .from('tm_emd_clim_weak_ppltn')
        .select('*')
        .ilike('emd_nm', `%${query}%`)
    ]);
    
    const results: HeatwaveRiskData[] = [];
    
    if (sigunThermal.data && sigunVulnerable.data) {
      const vulnerableMap = new Map<string, VulnerablePopulation>();
      sigunVulnerable.data.forEach(v => vulnerableMap.set(v.sigun_cd, v));
      
      sigunThermal.data.forEach(thermal => {
        const vulnerable = vulnerableMap.get(thermal.sigun_cd);
        if (vulnerable) {
          results.push(mergeRegionData(thermal, vulnerable));
        }
      });
    }
    
    if (emdThermal.data && emdVulnerable.data) {
      const vulnerableMap = new Map<string, VulnerablePopulation>();
      emdVulnerable.data.forEach(v => {
        if (v.emd_cd) vulnerableMap.set(v.emd_cd, v);
      });
      
      emdThermal.data.forEach(thermal => {
        if (thermal.emd_cd) {
          const vulnerable = vulnerableMap.get(thermal.emd_cd);
          if (vulnerable) {
            results.push(mergeRegionData(thermal, vulnerable));
          }
        }
      });
    }
    
    return calculateRankings(results);
  } catch (error) {
    console.error('Error searching regions:', error);
    return [];
  }
}