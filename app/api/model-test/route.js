import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

export async function GET() {
  try {
    // Check if the model file exists
    const modelPath = path.join(process.cwd(), 'public', 'models', 'heritage_building.glb');
    const duckPath = path.join(process.cwd(), 'public', 'models', 'duck.glb');
    
    const heritageExists = await fs.access(modelPath).then(() => true).catch(() => false);
    const duckExists = await fs.access(duckPath).then(() => true).catch(() => false);
    
    let heritageStats = null;
    let duckStats = null;
    
    if (heritageExists) {
      heritageStats = await fs.stat(modelPath);
    }
    
    if (duckExists) {
      duckStats = await fs.stat(duckPath);
    }
    
    return NextResponse.json({
      heritageBuilding: {
        exists: heritageExists,
        size: heritageStats ? heritageStats.size : null,
        readable: heritageStats ? heritageStats.mode : null
      },
      duck: {
        exists: duckExists,
        size: duckStats ? duckStats.size : null,
        readable: duckStats ? duckStats.mode : null
      }
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}