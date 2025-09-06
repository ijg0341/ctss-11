import { NextResponse } from 'next/server';
import { fetchHeatwaveRiskData } from '@/lib/heatwave-api';

export async function GET() {
  try {
    const data = await fetchHeatwaveRiskData('sigun');
    console.log('Fetched data:', data.slice(0, 3));
    return NextResponse.json({ 
      success: true, 
      count: data.length,
      sample: data.slice(0, 3) 
    });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
}