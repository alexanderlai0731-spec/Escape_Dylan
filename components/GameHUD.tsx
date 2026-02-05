import React from 'react';
import { MapPin, Backpack, AlertTriangle, EyeOff } from 'lucide-react';
import { PlayerStats } from '../types';

interface GameHUDProps {
  locationName: string;
  proximity: number;
  stats: PlayerStats;
  objective: string;
}

export const GameHUD: React.FC<GameHUDProps> = ({ locationName, proximity, stats, objective }) => {
  // Proximity Logic - Red scale for horror
  const proximityColor = proximity < 40 ? 'text-[#a8a29e]' : proximity < 80 ? 'text-[#b91c1c]' : 'text-[#ef4444] animate-pulse drop-shadow-[0_0_10px_rgba(239,68,68,0.8)]';
  
  return (
    <div className="mb-6 p-4 bg-[#1c1917]/80 backdrop-blur-md border border-[#44403c]/50 rounded-sm shadow-2xl">
      <div className="mb-3 text-[10px] uppercase tracking-widest font-bold text-[#a8a29e]">
        Objective: <span className="text-[#e7e5e4] font-serif normal-case tracking-normal">{objective}</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Location */}
      <div className="flex items-center gap-3 border-r border-[#44403c]/50 pr-4">
        <div className="text-[#d6d3d1]">
          {stats.isHidden ? <EyeOff size={20} className="text-[#5eead4] animate-pulse" /> : <MapPin size={20} />}
        </div>
        <div>
          <p className="text-[10px] text-[#a8a29e] uppercase tracking-widest font-bold">Location</p>
          <p className={`text-lg font-horror truncate tracking-wide drop-shadow-md ${stats.isHidden ? 'text-[#5eead4]' : 'text-[#e7e5e4]'}`}>
             {stats.isHidden ? 'HIDDEN' : locationName}
          </p>
        </div>
      </div>

      {/* Dylan Proximity */}
      <div className="flex items-center gap-3 border-r border-[#44403c]/50 pr-4">
        <div className={proximityColor}>
          <AlertTriangle size={20} />
        </div>
        <div className="flex-1">
          <div className="flex justify-between items-center mb-1">
            <p className="text-[10px] text-[#a8a29e] uppercase tracking-widest font-bold">Threat Level</p>
          </div>
          <div className="h-2 bg-[#000]/50 border border-[#44403c]/50 overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-[#7f1d1d] to-[#ef4444] transition-all duration-700 ease-out shadow-[0_0_10px_#991b1b]" 
              style={{ width: `${proximity}%` }}
            />
          </div>
        </div>
      </div>

      {/* Inventory */}
      <div className="flex items-center gap-3">
        <div className="text-[#d6d3d1]">
          <Backpack size={20} />
        </div>
        <div className="overflow-hidden">
          <p className="text-[10px] text-[#a8a29e] uppercase tracking-widest font-bold">Belongings</p>
          <div className="flex gap-2 mt-1 flex-wrap">
            {stats.inventory.length === 0 ? (
              <span className="text-[#78716c] text-xs font-serif italic">Nothing...</span>
            ) : (
              stats.inventory.map((item, idx) => (
                <span key={idx} className="text-xs bg-[#000]/60 text-[#d6d3d1] border border-[#57534e] px-2 py-0.5 font-serif shadow-sm">
                  {item}
                </span>
              ))
            )}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};
