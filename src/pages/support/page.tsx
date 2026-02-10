import { useState, useEffect } from 'react';
import Navbar from '../home/components/Navbar';
import { useAuth } from '../../contexts/AuthContext';

interface FAQ {
  question: string;
  answer: string;
}

const faqs: FAQ[] = [
  {
    question: 'How do I purchase a product?',
    answer: 'Browse our products, select the one you want, choose your preferred variant, and click "Add to Cart". Then proceed to checkout to complete your purchase. You\'ll receive instant access after payment.'
  },
  {
    question: 'What payment methods do you accept?',
    answer: 'We accept all major credit cards, PayPal, and cryptocurrency payments. All transactions are secured with industry-standard encryption.'
  },
  {
    question: 'How quickly will I receive my product?',
    answer: 'All products are delivered instantly after purchase. You\'ll receive an email with your product key and download instructions within minutes of completing your order.'
  },
  {
    question: 'Do you offer refunds?',
    answer: 'We offer a 24-hour refund policy for all products. If you\'re not satisfied with your purchase, contact our support team within 24 hours for a full refund.'
  },
  {
    question: 'Is my purchase secure?',
    answer: 'Absolutely! We use bank-level encryption and secure payment processors. Your personal and payment information is never stored on our servers.'
  },
  {
    question: 'How do I get support for my product?',
    answer: 'You can reach our support team through this contact form, join our Discord community, or email us directly. We offer 24/7 support for all customers.'
  },
  {
    question: 'Can I use products on multiple devices?',
    answer: 'License terms vary by product. Most products allow use on a single device at a time. Check the specific product page for detailed licensing information.'
  },
  {
    question: 'What if a product goes offline?',
    answer: 'If a product experiences downtime, we\'ll notify all users immediately. Check our Status page for real-time updates on all products. Extended downtime may qualify for compensation.'
  }
];

export default function SupportPage() {
  const [openFAQ, setOpenFAQ] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [canSubmit, setCanSubmit] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    // Check if user has a pending support ticket
    if (user) {
      const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
      const userTicket = tickets.find((t: any) => t.userId === user.id && t.status === 'pending');
      setCanSubmit(!userTicket);
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!canSubmit) {
      setError('You already have a pending support request. Please wait for it to be resolved.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      // Send to Discord webhook
      const webhookUrl = 'https://discord.com/api/webhooks/1470594222565625918/PPzgenSztB_xWlmgubZN0LMHINH_4lKYvbvS0HTnqgQ3Dj52WlAWqlsW0UdNBFW_VZ5n';
      
      const discordPayload = {
        embeds: [{
          title: '🎫 New Support Request',
          color: 0xA855F7,
          fields: [
            {
              name: '👤 Name',
              value: formData.name,
              inline: true
            },
            {
              name: '📧 Email',
              value: formData.email,
              inline: true
            },
            {
              name: '📋 Subject',
              value: formData.subject,
              inline: false
            },
            {
              name: '💬 Message',
              value: formData.message,
              inline: false
            }
          ],
          timestamp: new Date().toISOString(),
          footer: {
            text: 'Astral Cheats Support System'
          }
        }]
      };

      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(discordPayload)
      });

      if (!response.ok) {
        throw new Error('Failed to send support request');
      }

      // Save ticket to localStorage
      const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
      const newTicket = {
        id: Date.now().toString(),
        userId: user?.id || 'guest',
        name: formData.name,
        email: formData.email,
        subject: formData.subject,
        message: formData.message,
        status: 'pending',
        createdAt: new Date().toISOString()
      };
      tickets.push(newTicket);
      localStorage.setItem('supportTickets', JSON.stringify(tickets));

      setSubmitted(true);
      setCanSubmit(false);
      setTimeout(() => {
        setSubmitted(false);
        setFormData({ name: '', email: '', subject: '', message: '' });
      }, 3000);
    } catch (err) {
      setError('Failed to send support request. Please try again.');
      console.error('Support request error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#050512] to-[#06081a]">
      <Navbar />
      
      <div className="pt-32 pb-24 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-12 text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-4">
              How Can We <span className="bg-gradient-to-r from-[#A855F7] to-[#EC4899] bg-clip-text text-transparent">Help?</span>
            </h1>
            <p className="text-gray-400 text-lg">Get answers to your questions or reach out to our support team</p>
          </div>

          {/* Quick Links */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            <a
              href="https://discord.gg/astral"
              target="_blank"
              rel="noopener noreferrer"
              className="group backdrop-blur-xl bg-white/[0.04] border border-white/10 rounded-3xl p-8 hover:border-[#A855F7] transition-all hover:-translate-y-2 cursor-pointer"
            >
              <div className="w-16 h-16 flex items-center justify-center bg-gradient-to-r from-[#A855F7]/20 to-[#EC4899]/20 border border-[#A855F7]/30 rounded-2xl mb-4 group-hover:scale-110 transition-transform">
                <i className="ri-discord-fill text-3xl text-[#A855F7]"></i>
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Join Discord</h3>
              <p className="text-gray-400 text-sm mb-4">Connect with our community and get instant help from our team</p>
              <span className="text-[#A855F7] font-semibold flex items-center gap-2">
                Join Now <i className="ri-arrow-right-line"></i>
              </span>
            </a>

            <div className="group backdrop-blur-xl bg-white/[0.04] border border-white/10 rounded-3xl p-8 hover:border-[#A855F7] transition-all hover:-translate-y-2">
              <div className="w-16 h-16 flex items-center justify-center bg-gradient-to-r from-[#A855F7]/20 to-[#EC4899]/20 border border-[#A855F7]/30 rounded-2xl mb-4 group-hover:scale-110 transition-transform">
                <i className="ri-mail-fill text-3xl text-[#A855F7]"></i>
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Email Support</h3>
              <p className="text-gray-400 text-sm mb-4">Send us an email and we'll respond within 24 hours</p>
              <span className="text-[#A855F7] font-semibold">support@astralcheats.com</span>
            </div>

            <div className="group backdrop-blur-xl bg-white/[0.04] border border-white/10 rounded-3xl p-8 hover:border-[#A855F7] transition-all hover:-translate-y-2">
              <div className="w-16 h-16 flex items-center justify-center bg-gradient-to-r from-[#A855F7]/20 to-[#EC4899]/20 border border-[#A855F7]/30 rounded-2xl mb-4 group-hover:scale-110 transition-transform">
                <i className="ri-time-fill text-3xl text-[#A855F7]"></i>
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">24/7 Support</h3>
              <p className="text-gray-400 text-sm mb-4">Our team is available around the clock to assist you</p>
              <span className="text-[#A855F7] font-semibold">Always Available</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* FAQ Section */}
            <div>
              <h2 className="text-3xl font-bold text-white mb-8">Frequently Asked Questions</h2>
              <div className="space-y-4">
                {faqs.map((faq, index) => (
                  <div
                    key={index}
                    className="backdrop-blur-xl bg-white/[0.04] border border-white/10 rounded-2xl overflow-hidden hover:border-white/20 transition-all"
                  >
                    <button
                      onClick={() => setOpenFAQ(openFAQ === index ? null : index)}
                      className="w-full p-6 flex items-center justify-between text-left cursor-pointer"
                    >
                      <span className="font-bold text-white pr-4">{faq.question}</span>
                      <i className={`ri-arrow-down-s-line text-2xl text-gray-400 transition-transform ${
                        openFAQ === index ? 'rotate-180' : ''
                      }`}></i>
                    </button>
                    {openFAQ === index && (
                      <div className="px-6 pb-6">
                        <p className="text-gray-400 leading-relaxed">{faq.answer}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Contact Form */}
            <div>
              <h2 className="text-3xl font-bold text-white mb-8">Send Us a Message</h2>
              <div className="backdrop-blur-xl bg-white/[0.04] border border-white/10 rounded-3xl p-8">
                {!canSubmit && !submitted && (
                  <div className="mb-6 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-2xl">
                    <div className="flex items-start gap-3">
                      <i className="ri-information-line text-xl text-yellow-400 mt-0.5"></i>
                      <div>
                        <p className="text-yellow-400 font-semibold mb-1">Pending Request</p>
                        <p className="text-yellow-300/80 text-sm">You already have a pending support request. Please wait for our team to resolve it before submitting a new one.</p>
                      </div>
                    </div>
                  </div>
                )}

                {submitted ? (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 mx-auto mb-6 flex items-center justify-center bg-green-500/20 border border-green-500/30 rounded-full">
                      <i className="ri-check-line text-4xl text-green-400"></i>
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">Message Sent!</h3>
                    <p className="text-gray-400">We'll get back to you as soon as possible.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {error && (
                      <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-2xl">
                        <p className="text-red-400 text-sm">{error}</p>
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-semibold text-white mb-2">Name</label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        disabled={!canSubmit}
                        className="w-full px-4 py-3 bg-white/[0.06] border border-white/10 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:border-[#A855F7] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        placeholder="Your name"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-white mb-2">Email</label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        disabled={!canSubmit}
                        className="w-full px-4 py-3 bg-white/[0.06] border border-white/10 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:border-[#A855F7] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        placeholder="your@email.com"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-white mb-2">Subject</label>
                      <input
                        type="text"
                        required
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        disabled={!canSubmit}
                        className="w-full px-4 py-3 bg-white/[0.06] border border-white/10 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:border-[#A855F7] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        placeholder="How can we help?"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-white mb-2">Message</label>
                      <textarea
                        required
                        rows={6}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        disabled={!canSubmit}
                        className="w-full px-4 py-3 bg-white/[0.06] border border-white/10 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:border-[#A855F7] transition-colors resize-none disabled:opacity-50 disabled:cursor-not-allowed"
                        placeholder="Tell us more about your question or issue..."
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={!canSubmit || submitting}
                      className="w-full px-6 py-4 bg-gradient-to-r from-[#A855F7] to-[#EC4899] rounded-full font-bold text-lg hover:shadow-lg transition-all whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      style={{ boxShadow: '0 4px 20px rgba(168,85,247,0.3)' }}
                    >
                      {submitting ? 'Sending...' : 'Send Message'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
