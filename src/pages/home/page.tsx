import { Suspense } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import TrendingProducts from './components/TrendingProducts';
import WhyChoose from './components/WhyChoose';
import Testimonials from './components/Testimonials';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#050512] to-[#06081a] text-white">
      <Suspense fallback={<div>Loading...</div>}>
        <Navbar />
        <Hero />
        <TrendingProducts />
        <WhyChoose />
        <Testimonials />
      </Suspense>
    </div>
  );
}
