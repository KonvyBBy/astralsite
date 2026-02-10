
import { useNavigate } from 'react-router-dom';

export default function Hero() {
  const navigate = useNavigate();

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img 
          src="https://readdy.ai/api/search-image?query=dark%20abstract%20gaming%20environment%20with%20subtle%20purple%20and%20magenta%20neon%20glow%20particles%20floating%20in%20space%20mysterious%20atmosphere%20with%20geometric%20shapes%20and%20soft%20light%20rays%20on%20deep%20black%20background%20minimalist%20futuristic%20aesthetic&width=1920&height=1080&seq=hero-bg-astral&orientation=landscape"
          alt="Background"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#050512]/80 via-[#050512]/60 to-[#050512]"></div>
      </div>

      {/* Animated orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#A855F7]/20 rounded-full blur-[120px] animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-[#EC4899]/20 rounded-full blur-[100px] animate-pulse delay-1000"></div>

      <div className="relative z-10 max-w-6xl mx-auto text-center px-4 pt-32 pb-20">
        {/* Badge */}
        <a 
          href="https://copilot.microsoft.com" 
          target="_blank" 
          rel="noopener noreferrer"
          className="inline-flex items-center gap-3 px-5 py-2.5 bg-white/[0.06] backdrop-blur-xl border border-white/10 rounded-full mb-10 hover:border-white/20 transition-all cursor-pointer"
        >
          <div className="w-5 h-5 flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
              <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="url(#copilot-gradient-1)" />
              <path d="M2 17L12 22L22 17V12L12 17L2 12V17Z" fill="url(#copilot-gradient-2)" />
              <defs>
                <linearGradient id="copilot-gradient-1" x1="2" y1="2" x2="22" y2="12" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#00D4FF" />
                  <stop offset="1" stopColor="#0078D4" />
                </linearGradient>
                <linearGradient id="copilot-gradient-2" x1="2" y1="12" x2="22" y2="22" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#0078D4" />
                  <stop offset="1" stopColor="#00D4FF" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <span className="text-sm text-gray-300 font-medium whitespace-nowrap">Trusted on Copilot</span>
        </a>

        {/* Main headline */}
        <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight mb-8">
          <span className="text-white">Dominate Every</span>
          <br />
          <span className="bg-gradient-to-r from-[#A855F7] via-[#C084FC] to-[#EC4899] bg-clip-text text-transparent">
            Game You Play
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-lg md:text-xl text-gray-400 mb-12 max-w-2xl mx-auto leading-relaxed">
          Premium gaming tools designed to give you the competitive edge. 
          Undetected, reliable, and backed by 24/7 support.
        </p>

        {/* CTAs */}
        <div className="flex items-center justify-center gap-4 flex-wrap mb-16">
          <button 
            onClick={() => navigate('/products')}
            className="group px-8 py-4 bg-gradient-to-r from-[#A855F7] to-[#EC4899] rounded-full font-semibold text-lg hover:shadow-2xl transition-all transform hover:scale-105 whitespace-nowrap cursor-pointer flex items-center gap-2"
            style={{
              boxShadow: '0 8px 32px rgba(168,85,247,0.4)'
            }}
          >
            Browse Products
            <i className="ri-arrow-right-line group-hover:translate-x-1 transition-transform"></i>
          </button>
          
          <a 
            href="https://discord.gg/astralcheats"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-8 py-4 bg-[#5865F2]/20 backdrop-blur-sm border border-[#5865F2]/30 rounded-full font-semibold text-lg hover:bg-[#5865F2]/30 hover:border-[#5865F2]/50 transition-all whitespace-nowrap cursor-pointer text-white"
          >
            <i className="ri-discord-fill text-xl text-[#5865F2]"></i>
            Join Our Discord
          </a>
        </div>

        {/* Feature pills */}
        <div className="flex items-center justify-center gap-6 flex-wrap mb-16">
          <div className="flex items-center gap-2 px-4 py-2 bg-white/[0.04] border border-white/10 rounded-full">
            <i className="ri-shield-check-line text-green-400"></i>
            <span className="text-sm text-gray-300">Undetected</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-white/[0.04] border border-white/10 rounded-full">
            <i className="ri-flashlight-line text-yellow-400"></i>
            <span className="text-sm text-gray-300">Instant Delivery</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-white/[0.04] border border-white/10 rounded-full">
            <i className="ri-customer-service-2-line text-purple-400"></i>
            <span className="text-sm text-gray-300">24/7 Support</span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-8 max-w-3xl mx-auto">
          <div className="text-center p-6 bg-white/[0.02] backdrop-blur-sm border border-white/[0.06] rounded-2xl">
            <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-[#A855F7] to-[#EC4899] bg-clip-text text-transparent mb-2">1K+</div>
            <div className="text-sm text-gray-500">Happy Customers</div>
          </div>
          <div className="text-center p-6 bg-white/[0.02] backdrop-blur-sm border border-white/[0.06] rounded-2xl">
            <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-[#A855F7] to-[#EC4899] bg-clip-text text-transparent mb-2">99.9%</div>
            <div className="text-sm text-gray-500">Uptime</div>
          </div>
          <div className="text-center p-6 bg-white/[0.02] backdrop-blur-sm border border-white/[0.06] rounded-2xl">
            <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-[#A855F7] to-[#EC4899] bg-clip-text text-transparent mb-2">24/7</div>
            <div className="text-sm text-gray-500">Support</div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 border-2 border-white/20 rounded-full flex items-start justify-center p-2">
          <div className="w-1 h-2 bg-white/40 rounded-full animate-pulse"></div>
        </div>
      </div>
    </section>
  );
}
