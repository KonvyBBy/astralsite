import { features } from '../../../mocks/features';

export default function WhyChoose() {
  return (
    <section className="relative py-24 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Section header */}
        <h2 className="text-4xl md:text-5xl font-bold mb-12">Why Choose Astral?</h2>

        {/* Feature cards - now full width */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="backdrop-blur-xl bg-white/[0.04] border border-white/10 rounded-3xl p-8 hover:border-white/20 transition-all"
              style={{
                boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
              }}
            >
              {index === 0 ? (
                // Trusted Service - centered icon
                <div className="text-center">
                  <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-[#A855F7] to-[#EC4899] rounded-2xl flex items-center justify-center"
                       style={{
                         boxShadow: '0 8px 32px rgba(168,85,247,0.4)'
                       }}>
                    <i className={`${feature.icon} text-4xl text-white`}></i>
                  </div>
                  <h3 className="text-2xl font-bold mb-3">{feature.title}</h3>
                  <p className="text-gray-400">{feature.description}</p>
                </div>
              ) : index === 1 ? (
                // Instant Delivery - icon row
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-[#A855F7] to-[#EC4899] rounded-xl flex items-center justify-center"
                         style={{
                           boxShadow: '0 4px 16px rgba(168,85,247,0.3)'
                         }}>
                      <i className={`${feature.icon} text-xl text-white`}></i>
                    </div>
                    <h3 className="text-xl font-bold">{feature.title}</h3>
                  </div>
                  <p className="text-gray-400 text-sm">{feature.description}</p>
                </div>
              ) : (
                // Secure Payments - wide with payment icons
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-[#A855F7] to-[#EC4899] rounded-xl flex items-center justify-center"
                         style={{
                           boxShadow: '0 4px 16px rgba(168,85,247,0.3)'
                         }}>
                      <i className={`${feature.icon} text-xl text-white`}></i>
                    </div>
                    <h3 className="text-xl font-bold">{feature.title}</h3>
                  </div>
                  <p className="text-gray-400 text-sm mb-6">{feature.description}</p>
                  
                  {/* Payment icons */}
                  <div className="flex items-center gap-4 flex-wrap">
                    <div className="px-4 py-2 bg-white/[0.06] border border-white/10 rounded-lg">
                      <i className="ri-visa-line text-2xl text-blue-400"></i>
                    </div>
                    <div className="px-4 py-2 bg-white/[0.06] border border-white/10 rounded-lg">
                      <i className="ri-mastercard-line text-2xl text-orange-400"></i>
                    </div>
                    <div className="px-4 py-2 bg-white/[0.06] border border-white/10 rounded-lg">
                      <i className="ri-paypal-line text-2xl text-blue-500"></i>
                    </div>
                    <div className="px-4 py-2 bg-white/[0.06] border border-white/10 rounded-lg">
                      <i className="ri-bank-card-line text-2xl text-green-400"></i>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
