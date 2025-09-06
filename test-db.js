const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://ltylytgrezfrefyhojwz.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx0eWx5dGdyZXpmcmVmeWhvand6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY5ODYxNjEsImV4cCI6MjA3MjU2MjE2MX0.8tB8So6r-PvZWJjaI3CeiX-nOU35jtP2LhMENqmKVBc'
);

async function testConnection() {
  try {
    // Test thermal comfort data
    console.log('Testing thermal comfort data...');
    const { data: thermalData, error: thermalError } = await supabase
      .from('ts_thrcf_grd_livng_ppltn')
      .select('*')
      .limit(5);
    
    if (thermalError) {
      console.error('Thermal data error:', thermalError);
    } else {
      console.log('Thermal data count:', thermalData?.length || 0);
      if (thermalData?.length > 0) {
        console.log('Sample thermal data:', thermalData[0]);
      }
    }

    // Test vulnerable population data
    console.log('\nTesting vulnerable population data...');
    const { data: vulnerableData, error: vulnerableError } = await supabase
      .from('tm_sigun_clim_weak_ppltn')
      .select('*')
      .limit(5);
    
    if (vulnerableError) {
      console.error('Vulnerable data error:', vulnerableError);
    } else {
      console.log('Vulnerable data count:', vulnerableData?.length || 0);
      if (vulnerableData?.length > 0) {
        console.log('Sample vulnerable data:', vulnerableData[0]);
      }
    }

    // Test EMD level data
    console.log('\nTesting EMD level thermal data...');
    const { data: emdThermalData, error: emdThermalError } = await supabase
      .from('ts_thrcf_grd_emd_livng_ppltn')
      .select('*')
      .limit(5);
    
    if (emdThermalError) {
      console.error('EMD thermal data error:', emdThermalError);
    } else {
      console.log('EMD thermal data count:', emdThermalData?.length || 0);
      if (emdThermalData?.length > 0) {
        console.log('Sample EMD thermal data:', emdThermalData[0]);
      }
    }

    // Test EMD vulnerable data
    console.log('\nTesting EMD level vulnerable data...');
    const { data: emdVulnerableData, error: emdVulnerableError } = await supabase
      .from('tm_emd_clim_weak_ppltn')
      .select('*')
      .limit(5);
    
    if (emdVulnerableError) {
      console.error('EMD vulnerable data error:', emdVulnerableError);
    } else {
      console.log('EMD vulnerable data count:', emdVulnerableData?.length || 0);
      if (emdVulnerableData?.length > 0) {
        console.log('Sample EMD vulnerable data:', emdVulnerableData[0]);
      }
    }

  } catch (error) {
    console.error('Connection error:', error);
  }
}

testConnection();