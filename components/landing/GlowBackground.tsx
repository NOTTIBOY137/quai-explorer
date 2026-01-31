"use client";

export default function GlowBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      {/* Base dark background */}
      <div className="absolute inset-0 bg-[#050508]" />
      
      {/* Primary glow - top center light rays */}
      <div 
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[800px] opacity-40"
        style={{
          background: `
            radial-gradient(ellipse 80% 50% at 50% 0%, rgba(120, 119, 198, 0.3) 0%, transparent 50%),
            radial-gradient(ellipse 60% 40% at 50% 0%, rgba(74, 144, 226, 0.2) 0%, transparent 40%)
          `,
        }}
      />
      
      {/* Conic gradient for light ray effect */}
      <div 
        className="absolute top-[-400px] left-1/2 -translate-x-1/2 w-[1600px] h-[1000px] opacity-20 animate-slow-drift"
        style={{
          background: `conic-gradient(from 90deg at 50% 0%, transparent 0deg, rgba(120, 119, 198, 0.1) 60deg, transparent 120deg, rgba(74, 144, 226, 0.1) 180deg, transparent 240deg, rgba(139, 92, 246, 0.1) 300deg, transparent 360deg)`,
          filter: 'blur(40px)',
        }}
      />
      
      {/* Secondary glow orb - left */}
      <div 
        className="absolute top-[20%] left-[10%] w-[500px] h-[500px] opacity-20 animate-pulse-slow"
        style={{
          background: 'radial-gradient(circle, rgba(74, 144, 226, 0.4) 0%, transparent 70%)',
          filter: 'blur(80px)',
        }}
      />
      
      {/* Secondary glow orb - right */}
      <div 
        className="absolute top-[30%] right-[5%] w-[400px] h-[400px] opacity-15 animate-pulse-slow-delayed"
        style={{
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.4) 0%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />
      
      {/* Noise overlay */}
      <div 
        className="absolute inset-0 opacity-[0.015] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'repeat',
        }}
      />
      
      {/* Vignette */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 80% 80% at 50% 50%, transparent 0%, rgba(5, 5, 8, 0.6) 100%)',
        }}
      />
      
      {/* Grid overlay - subtle */}
      <div 
        className="absolute inset-0 opacity-[0.02] pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '100px 100px',
        }}
      />
    </div>
  );
}
