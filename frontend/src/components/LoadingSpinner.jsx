import React from "react";
import { Loader2 } from "lucide-react";

export default function LoadingSpinner({ size = 24, className = "", color = "text-indigo-500" }) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <Loader2 
        size={size} 
        className={`animate-spin ${color}`} 
      />
    </div>
  );
}
