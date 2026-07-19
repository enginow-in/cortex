import React from "react";
import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#0d0f14] text-white">
      <div className="flex flex-col items-center text-center gap-4 max-w-md px-6">
        <h1 className="text-8xl font-black text-indigo-500 tracking-wider">404</h1>
        <h2 className="text-2xl font-bold text-slate-100">Page Not Found</h2>
        <p className="text-sm text-slate-500 leading-relaxed">
          The page you are looking for doesn't exist or has been moved. Let's get you back on track.
        </p>
        <Link
          to="/"
          className="mt-4 px-6 py-3 rounded-xl text-sm font-medium text-white bg-gradient-to-br from-indigo-500 to-violet-700 hover:from-indigo-400 hover:to-violet-600 active:from-indigo-600 active:to-violet-800 border border-indigo-500/30 shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 transition-all duration-150"
        >
          Return to Home
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
