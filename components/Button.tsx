import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  fullWidth = false, 
  className = '', 
  ...props 
}) => {
  const baseStyles = "px-6 py-3 font-serif uppercase tracking-widest transition-all duration-200 border transform active:scale-95 focus:outline-none focus:ring-1 focus:ring-offset-1 focus:ring-offset-[#1c1917] focus:ring-[#a8a29e]";
  
  const variants = {
    primary: "bg-[#292524] hover:bg-[#1c1917] text-[#e7e5e4] border-[#57534e] shadow-[2px_2px_0px_rgba(87,83,78,0.5)]",
    secondary: "bg-transparent hover:bg-[#292524] text-[#a8a29e] hover:text-[#e7e5e4] border-[#44403c]",
    danger: "bg-[#7f1d1d] hover:bg-[#991b1b] text-white border-[#b91c1c]",
    ghost: "bg-transparent hover:text-white text-[#57534e] border-transparent",
  };

  const widthClass = fullWidth ? "w-full" : "";

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${widthClass} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};