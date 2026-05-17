'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { isAuthenticated } from '@/lib/auth';

export default function HomePage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    setIsLoggedIn(isAuthenticated());
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      {/* Hero Section */}
      <div className="relative h-screen flex items-center justify-center bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=2070')" }}>
        <div className="absolute inset-0 bg-black/60"></div>
        <div className="relative text-center px-4">
          <h1 className="text-5xl md:text-7xl font-bold mb-4">Welcome to Hotel Royal</h1>
          <p className="text-xl md:text-2xl mb-8 text-slate-200">Experience Luxury & Comfort</p>
          <div className="flex gap-4 justify-center flex-wrap">
            {isLoggedIn ? (
              <Link href="/admin/dashboard" className="bg-indigo-600 px-8 py-3 rounded-lg font-bold hover:bg-indigo-700 transition">
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link href="/admin/login" className="bg-indigo-600 px-8 py-3 rounded-lg font-bold hover:bg-indigo-700 transition">
                  Admin Login
                </Link>
                
              </>
            )}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 px-4 max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-12">Why Choose Us</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-slate-800 p-6 rounded-xl">
            <div className="text-4xl mb-4">🏨</div>
            <h3 className="text-xl font-bold mb-2">Luxury Rooms</h3>
            <p className="text-slate-400">Elegantly designed rooms with premium amenities.</p>
          </div>
          <div className="bg-slate-800 p-6 rounded-xl">
            <div className="text-4xl mb-4">🍽️</div>
            <h3 className="text-xl font-bold mb-2">Fine Dining</h3>
            <p className="text-slate-400">Exquisite cuisine from world-class chefs.</p>
          </div>
          <div className="bg-slate-800 p-6 rounded-xl">
            <div className="text-4xl mb-4">💆</div>
            <h3 className="text-xl font-bold mb-2">Spa & Wellness</h3>
            <p className="text-slate-400">Relax and rejuvenate at our luxury spa.</p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-slate-950 py-8 text-center text-slate-500">
        <p>&copy; 2025 Hotel Royal. All rights reserved.</p>
      </footer>
    </div>
  );
}