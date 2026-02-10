import { testimonials } from '../../../mocks/testimonials';

export default function Testimonials() {
  return (
    <section className="relative py-24 px-4 pb-32">
      <div className="max-w-7xl mx-auto">
        {/* Section header */}
        <h2 className="text-4xl md:text-5xl font-bold mb-12">What Our Users Say</h2>

        {/* Testimonials grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((testimonial) => (
            <div
              key={testimonial.id}
              className="backdrop-blur-xl bg-white/[0.04] border border-white/10 rounded-3xl p-6 hover:border-white/20 transition-all hover:-translate-y-1 cursor-pointer"
              style={{
                boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
              }}
            >
              {/* Header */}
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-[#A855F7] to-[#EC4899] rounded-full flex items-center justify-center text-white font-bold text-lg"
                     style={{
                       boxShadow: '0 4px 16px rgba(168,85,247,0.3)'
                     }}>
                  {testimonial.avatar}
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-white">{testimonial.name}</div>
                  <div className="text-xs text-gray-500">{testimonial.date}</div>
                </div>
              </div>

              {/* Rating */}
              <div className="flex items-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <i
                    key={i}
                    className={`ri-star-fill text-sm ${
                      i < testimonial.rating ? 'text-yellow-400' : 'text-gray-600'
                    }`}
                  ></i>
                ))}
              </div>

              {/* Review text */}
              <p className="text-gray-300 text-sm leading-relaxed">{testimonial.review}</p>

              {/* Product tag */}
              {testimonial.product && (
                <div className="mt-4 pt-4 border-t border-white/10">
                  <span className="text-xs text-gray-500">Purchased: </span>
                  <span className="text-xs text-[#A855F7] font-semibold">{testimonial.product}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
