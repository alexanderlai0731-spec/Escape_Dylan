import React, { useEffect, useRef, useState } from 'react';
import { getBackgroundImage } from '../utils/assets';

interface EnvironmentBackgroundProps {
  locationType: string;
  locationName: string;
  proximity: number;
}

export const EnvironmentBackground: React.FC<EnvironmentBackgroundProps> = ({ locationType, locationName, proximity }) => {
  const imageUrl = getBackgroundImage(locationType, locationName);
  const [imageLoaded, setImageLoaded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Flashlight State
  const mouseRef = useRef({ x: 0, y: 0 });
  
  // Horror State (Reduced visual impact)
  const [lightning, setLightning] = useState(0); // 0 to 1 opacity

  // 1. Image Loading
  useEffect(() => {
    setImageLoaded(false);
    const img = new Image();
    img.src = imageUrl;
    img.onload = () => setImageLoaded(true);
  }, [imageUrl]);

  // 2. Mouse Tracking for Flashlight
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
      if (containerRef.current) {
        containerRef.current.style.setProperty('--mouse-x', `${e.clientX}px`);
        containerRef.current.style.setProperty('--mouse-y', `${e.clientY}px`);
      }
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // 3. Rain & Lightning Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let drops: { x: number; y: number; speed: number; len: number }[] = [];
    let animationFrameId: number;
    let w = window.innerWidth;
    let h = window.innerHeight;

    const initRain = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
      drops = [];
      const count = locationType === 'start' || locationName.includes('Courtyard') ? 500 : 100; // Less rain indoors
      for (let i = 0; i < count; i++) {
        drops.push({
          x: Math.random() * w,
          y: Math.random() * h,
          speed: Math.random() * 15 + 10,
          len: Math.random() * 20 + 10
        });
      }
    };

    initRain();
    window.addEventListener('resize', initRain);

    const render = () => {
      ctx.clearRect(0, 0, w, h);
      
      // Rain
      ctx.strokeStyle = 'rgba(174, 194, 224, 0.3)'; // Blue-ish grey rain
      ctx.lineWidth = 1;
      ctx.lineCap = 'round';

      ctx.beginPath();
      for (const drop of drops) {
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x - 1, drop.y + drop.len); // Slight wind slant
        
        drop.y += drop.speed;
        drop.x -= 1; // Wind

        if (drop.y > h) {
          drop.y = -drop.len;
          drop.x = Math.random() * w;
        }
      }
      ctx.stroke();

      // Random Lightning Logic
      if (Math.random() > 0.995) { // Rare tick
         setLightning(0.8 + Math.random() * 0.2); // Bright flash
         setTimeout(() => setLightning(0), 100 + Math.random() * 200);
         // Double flash chance
         if (Math.random() > 0.7) {
            setTimeout(() => setLightning(0.5), 150);
            setTimeout(() => setLightning(0), 250);
         }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', initRain);
    };
  }, [locationType, locationName]);

  // Dynamic Styles
  const isIndoors = locationType !== 'start' && !locationName.includes('Garden') && !locationName.includes('Path');
  
  // REMOVED: Proximity based flicker and tunnel vision
  const flashlightOpacity = 1; 
  const flashlightSize = '300px'; 

  return (
    <div 
      ref={containerRef}
      className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none bg-black"
    >
      <StyleInjector />
      
      {/* 1. The World Image (Hidden in darkness normally) */}
      <div 
        className="absolute inset-0 bg-cover bg-center transition-transform duration-[10s] ease-in-out alternate animate-breathe"
        style={{ 
          backgroundImage: `url(${imageUrl})`,
          // REMOVED: Proximity based blur/darkening
          filter: `grayscale(80%) brightness(0.7) contrast(1.2)`,
          opacity: imageLoaded ? 1 : 0,
          transform: `scale(1.1)` 
        }}
      />

      {/* 2. Lightning Flash Layer (Illuminates everything briefly) */}
      <div 
        className="absolute inset-0 bg-white mix-blend-overlay transition-opacity duration-75"
        style={{ opacity: lightning }}
      />

      {/* 3. Flashlight Mask (The Darkness) */}
      <div 
        className="absolute inset-0 bg-black transition-opacity duration-100"
        style={{
           opacity: lightning > 0 ? 0.1 : 0.96, // When lightning strikes, darkness fades
           background: `radial-gradient(circle ${flashlightSize} at var(--mouse-x, 50%) var(--mouse-y, 50%), transparent 0%, black 100%)`
        }}
      />
      
      {/* 3b. Flashlight Beam Texture (Dust motes in the light) */}
      <div 
         className="absolute inset-0 opacity-20 pointer-events-none mix-blend-overlay"
         style={{
            background: `radial-gradient(circle ${flashlightSize} at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(255,255,200,0.3) 0%, transparent 70%)`,
            opacity: flashlightOpacity * 0.3
         }}
      />

      {/* 4. Canvas Rain */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-60" />

      {/* 5. Vignette (Always on edges) */}
      <div className="absolute inset-0 bg-[radial-gradient(circle,transparent_60%,black_100%)]"></div>

      {/* REMOVED: Red Horror Pulse overlay */}
    </div>
  );
};

const StyleInjector = () => (
  <style>{`
    @keyframes breathe {
      0% { transform: scale(1.05) translateY(0px); }
      100% { transform: scale(1.1) translateY(-10px); }
    }
    .animate-breathe {
      animation: breathe 8s ease-in-out infinite alternate;
    }
  `}</style>
);