import React, { useState, useEffect, useRef } from 'react';
import { MapNode } from '../types';
import { DoorOpen, Trees, Coffee, FileText, Music, FlaskConical, Palette, Archive, Shield } from 'lucide-react';

interface MiniMapProps {
  nodes: MapNode[];
  width: number;
  height: number;
  playerLocationId: string;
  dylanLocationId: string;
  onMove: (node: MapNode) => void;
  disabled: boolean;
}

type Direction = 'N' | 'S' | 'E' | 'W';

const CELL_SIZE = 75; // px
const GRID_WIDTH = 64 * CELL_SIZE; 
const GRID_HEIGHT = 48 * CELL_SIZE;

export const MiniMap: React.FC<MiniMapProps> = ({ 
  nodes, width, height, playerLocationId, dylanLocationId, onMove, disabled 
}) => {
  const playerNode = nodes.find(n => n.id === playerLocationId);
  const dylanNode = nodes.find(n => n.id === dylanLocationId);

  // Direction State
  const [playerDir, setPlayerDir] = useState<Direction>('S');
  
  const prevPlayerRef = useRef<MapNode | undefined>(playerNode);

  // Calculate proximity for glitch effect
  const dist = playerNode && dylanNode ? Math.abs(playerNode.x - dylanNode.x) + Math.abs(playerNode.y - dylanNode.y) : 100;
  const glitchIntensity = Math.max(0, 8 - dist); // 0 to 8 (8 is closest)
  const isGlitching = glitchIntensity > 3;

  useEffect(() => {
    if (playerNode && prevPlayerRef.current) {
      const dx = playerNode.x - prevPlayerRef.current.x;
      const dy = playerNode.y - prevPlayerRef.current.y;
      if (dx > 0) setPlayerDir('E');
      if (dx < 0) setPlayerDir('W');
      if (dy > 0) setPlayerDir('S');
      if (dy < 0) setPlayerDir('N');
    }
    prevPlayerRef.current = playerNode;
  }, [playerNode]);

  const isAdjacent = (targetNode: MapNode) => {
    if (!playerNode) return false;
    const dx = Math.abs(targetNode.x - playerNode.x);
    const dy = Math.abs(targetNode.y - playerNode.y);
    return (dx === 1 && dy === 0) || (dx === 0 && dy === 1);
  };

  const targetX = playerNode ? playerNode.x * CELL_SIZE + (CELL_SIZE / 2) : 0;
  const targetY = playerNode ? playerNode.y * CELL_SIZE + (CELL_SIZE / 2) : 0;

  return (
    <div className={`relative w-full h-full overflow-hidden bg-transparent ${isGlitching ? 'animate-glitch-container' : ''}`} style={{ perspective: '1200px' }}>
      <StyleInjector />
      
      {/* Map Vignette */}
      <div className="absolute inset-0 z-20 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_20%,#000000_120%)] opacity-80"></div>

      {/* Glitch Overlay Lines */}
      {isGlitching && (
         <div className="absolute inset-0 z-30 pointer-events-none opacity-20 bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,#00ff00_3px)] animate-scan"></div>
      )}

      <div className="absolute top-1/2 left-1/2 w-0 h-0" style={{ transformStyle: 'preserve-3d' }}>
        <div 
           className="absolute top-0 left-0 w-0 h-0 transition-transform duration-500 ease-out will-change-transform"
           style={{
             // Adjusted scale to 0.75 for a WIDER view (zoomed out)
             transform: `rotateX(50deg) scale(0.75) translate3d(${-targetX}px, ${-targetY}px, 0)`,
             transformStyle: 'preserve-3d'
           }}
        >
            <div 
              className="absolute top-0 left-0"
              style={{
                width: `${GRID_WIDTH}px`,
                height: `${GRID_HEIGHT}px`,
                display: 'grid',
                gridTemplateColumns: `repeat(${width}, 1fr)`,
                gridTemplateRows: `repeat(${height}, 1fr)`,
                gap: '2px',
                transformStyle: 'preserve-3d'
              }}
            >
              {nodes.map((node) => {
                const reachable = isAdjacent(node);
                const isExit = node.type === 'exit';
                const isHall = node.type === 'hall';
                const isStart = node.type === 'start';
                const isCourtyard = node.name.includes('Garden') || node.name.includes('Courtyard') || node.name.includes('Tree') || node.name.includes('Path');
                
                // Specific rooms
                const isCafeteria = node.type === 'cafeteria';
                const isOffice = node.type === 'office';
                const isLibrary = node.type === 'library';
                const isGym = node.type === 'gym';
                const isRoom = node.type === 'room';
                const isHide = node.type === 'hide';
                const isSafe = node.type === 'safe';
                
                let baseColor = 'bg-[#1c1917]/90'; 
                if (isHall || isStart) baseColor = 'bg-[#292524]/60'; 
                if (isCourtyard) baseColor = 'bg-[#0f172a]/20';
                if (isRoom) baseColor = 'bg-[#44403c]/90 border border-[#57534e]'; 
                if (isOffice) baseColor = 'bg-[#3f3c38]/90 border border-[#78716c]';
                if (isCafeteria) baseColor = 'bg-[#35312e]/90';
                if (isLibrary) baseColor = 'bg-[#3e342f]/90 border border-[#5c4a40]';
                if (isGym) baseColor = 'bg-[#2a2a2a]/90 border border-[#404040]';
                if (isExit) baseColor = 'bg-[#5c2e2e]/90 border-2 border-[#e7e5e4]';
                if (isHide) baseColor = 'bg-[#0f4c5c]/90 border border-[#5eead4] shadow-[0_0_10px_#0f4c5c]'; // Locker color
                if (isSafe) baseColor = 'bg-[#064e3b]/90 border border-[#34d399] shadow-[0_0_15px_#10b981]'; // Green Safe Zone

                const cursor = reachable && !disabled ? 'cursor-pointer hover:brightness-125' : '';
                const distanceToPlayer = playerNode ? Math.abs(playerNode.x - node.x) + Math.abs(playerNode.y - node.y) : 0;
                
                // Increased visibility distance for wider view
                const opacity = distanceToPlayer > 12 ? 'opacity-0' : distanceToPlayer > 8 ? 'opacity-40' : (!reachable && node.id !== playerNode?.id) ? 'opacity-80' : 'opacity-100';

                // Glitch Offset for individual nodes
                const glitchOffset = isGlitching && Math.random() > 0.8 ? `translate(${Math.random()*4 - 2}px, ${Math.random()*4 - 2}px)` : '';

                return (
                  <button
                    key={node.id}
                    onClick={() => reachable && !disabled && onMove(node)}
                    disabled={!reachable || disabled}
                    className={`
                      relative transition-all duration-300 rounded-sm backdrop-blur-sm
                      ${baseColor} ${cursor} ${opacity}
                    `}
                    style={{
                      gridColumnStart: node.x + 1,
                      gridRowStart: node.y + 1,
                      transform: (isRoom || isOffice || isLibrary || isGym || isCafeteria || isHide || isSafe) ? `translateZ(12px) ${glitchOffset}` : `translateZ(0) ${glitchOffset}`,
                      transformStyle: 'preserve-3d'
                    }}
                  >
                    {/* Floor Textures */}
                    {(isHall || isStart) && <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] bg-[size:4px_4px]"></div>}
                    {isCourtyard && <Trees size={16} className="absolute text-[#334155] opacity-50 bottom-0 right-0 transform -rotate-x-45 origin-bottom" />}
                    
                    {/* Icons */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none transform -rotate-x-45 opacity-60 text-[#d6d3d1]">
                         {isLibrary && <BookOpenIcon />}
                         {isCafeteria && <Coffee size={16} />}
                         {isOffice && <FileText size={16} />}
                         {isGym && <div className="w-4 h-4 border-2 border-white/20 rounded-full"></div>}
                         {isHide && <Archive size={24} className="text-[#5eead4] animate-pulse" />}
                         {isExit && <DoorOpen size={24} className="text-[#e7e5e4] drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]" />}
                         {isSafe && <Shield size={24} className="text-[#34d399] drop-shadow-[0_0_5px_rgba(52,211,153,0.8)]" />}
                         {node.name.includes('Music') && <Music size={16} />}
                         {node.name.includes('Lab') && <FlaskConical size={16} />}
                         {node.name.includes('Art') && <Palette size={16} />}
                    </div>

                    {/* 3D Walls */}
                    {(isRoom || isOffice || isLibrary || isGym || isCafeteria || isHide || isSafe) && (
                       <>
                         <div className="absolute -bottom-6 left-0 w-full h-6 bg-[#18181b]/90 origin-top transform rotate-x-90 brightness-50 border-b border-[#000]"></div>
                         <div className="absolute top-0 -right-6 w-6 h-full bg-[#18181b]/90 origin-left transform rotate-y-90 brightness-75 border-r border-[#000]"></div>
                       </>
                    )}
                    {isHide && <div className="absolute top-0 left-0 w-full h-full border border-[#5eead4]/30 pointer-events-none"></div>}
                  </button>
                );
              })}

              <div className="absolute inset-0 w-full h-full pointer-events-none" style={{ transformStyle: 'preserve-3d' }}>
                  {/* ENTITIES */}
                  {playerNode && (
                      <div 
                        className="absolute transition-all duration-300 ease-linear z-50 will-change-transform"
                        style={{
                            left: `${playerNode.x * CELL_SIZE}px`,
                            top: `${playerNode.y * CELL_SIZE}px`,
                            width: `${CELL_SIZE}px`,
                            height: `${CELL_SIZE}px`,
                            transform: 'translateZ(0px)', 
                            transformStyle: 'preserve-3d'
                        }}
                      >
                         <div className="w-full h-full relative" style={{ transformStyle: 'preserve-3d' }}>
                            <BlockCharacter type="player" direction={playerDir} />
                         </div>
                      </div>
                  )}

                  {dylanNode && (
                      <div 
                        className="absolute transition-all duration-500 ease-linear z-40 will-change-transform"
                        style={{
                            left: `${dylanNode.x * CELL_SIZE}px`,
                            top: `${dylanNode.y * CELL_SIZE}px`,
                            width: `${CELL_SIZE}px`,
                            height: `${CELL_SIZE}px`,
                            transform: 'translateZ(0px)',
                            transformStyle: 'preserve-3d'
                        }}
                      >
                         <div className="w-full h-full relative" style={{ transformStyle: 'preserve-3d' }}>
                            <BlockCharacter type="dylan" direction="S" />
                         </div>
                      </div>
                  )}
              </div>
            </div>
        </div>
      </div>
    </div>
  );
};

const BookOpenIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
  </svg>
);

const BlockCharacter: React.FC<{ type: 'player' | 'dylan', direction: Direction }> = ({ type, direction }) => {
  const isDylan = type === 'dylan';
  const color = isDylan ? 'bg-[#991b1b]' : 'bg-[#0ea5e9]'; // Red for Dylan, Blue for Player
  const sideColor = isDylan ? 'bg-[#7f1d1d]' : 'bg-[#0284c7]';
  const topColor = isDylan ? 'bg-[#ef4444]' : 'bg-[#38bdf8]';
  const label = isDylan ? 'DYLAN' : 'YOU';
  
  return (
    <div 
      className="absolute bottom-[50%] left-[50%]"
      style={{
        transform: `translateX(-50%) translateY(50%) rotateX(-90deg) translateZ(15px)`,
        transformStyle: 'preserve-3d',
      }}
    >
      {/* Name Tag */}
      <div className="absolute -top-16 left-1/2 -translate-x-1/2 whitespace-nowrap bg-black/50 text-white text-[10px] px-1 font-mono"
           style={{ transform: 'rotateX(90deg)' }}>
           {label}
      </div>

      {/* The Block (Cube) */}
      <div className={`relative w-8 h-8 ${isDylan ? 'animate-bounce-slow' : 'animate-bounce-block'}`} style={{ transformStyle: 'preserve-3d' }}>
          {/* Front */}
          <div className={`absolute inset-0 ${color} border border-black/20`} style={{ transform: 'translateZ(16px)' }}>
             {/* Face */}
             <div className="absolute top-2 left-2 w-1 h-1 bg-black/80"></div>
             <div className="absolute top-2 right-2 w-1 h-1 bg-black/80"></div>
             <div className="absolute bottom-2 left-2 right-2 h-1 bg-black/80"></div>
          </div>
          {/* Back */}
          <div className={`absolute inset-0 ${color} border border-black/20`} style={{ transform: 'rotateY(180deg) translateZ(16px)' }}></div>
          {/* Right */}
          <div className={`absolute inset-0 ${sideColor} border border-black/20`} style={{ transform: 'rotateY(90deg) translateZ(16px)' }}></div>
          {/* Left */}
          <div className={`absolute inset-0 ${sideColor} border border-black/20`} style={{ transform: 'rotateY(-90deg) translateZ(16px)' }}></div>
          {/* Top */}
          <div className={`absolute inset-0 ${topColor} border border-black/20`} style={{ transform: 'rotateX(90deg) translateZ(16px)' }}></div>
          {/* Bottom */}
          <div className={`absolute inset-0 ${sideColor} border border-black/20`} style={{ transform: 'rotateX(-90deg) translateZ(16px)' }}></div>
      </div>
      
      {/* Shadow */}
      <div className="absolute top-0 left-0 w-8 h-8 bg-black/40 blur-sm rounded-full"
           style={{ transform: 'translateZ(-10px) rotateX(0deg)' }}></div>
    </div>
  );
};

const StyleInjector = () => (
  <style>{`
    @keyframes bounce-block {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-4px); }
    }
    @keyframes bounce-slow {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-2px); }
    }
    @keyframes glitch-anim {
      0% { clip-path: inset(40% 0 61% 0); }
      20% { clip-path: inset(92% 0 1% 0); }
      40% { clip-path: inset(43% 0 1% 0); }
      60% { clip-path: inset(25% 0 58% 0); }
      80% { clip-path: inset(54% 0 7% 0); }
      100% { clip-path: inset(58% 0 43% 0); }
    }
    @keyframes scan {
      0% { transform: translateY(-100%); }
      100% { transform: translateY(100%); }
    }
    .animate-bounce-block { animation: bounce-block 0.5s ease-in-out infinite; }
    .animate-bounce-slow { animation: bounce-slow 1s ease-in-out infinite; }
    .animate-glitch-container {
      animation: glitch-anim 0.3s infinite linear alternate-reverse;
      filter: hue-rotate(90deg) saturate(200%);
    }
    .animate-scan {
      animation: scan 2s linear infinite;
    }
  `}</style>
);