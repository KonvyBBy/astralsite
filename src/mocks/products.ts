
export const trendingProducts = [
  {
    id: '1',
    name: 'Fortnite Premium',
    description: 'Advanced enhancement suite for Fortnite with aimbot, ESP, and radar features',
    price: 29.99,
    image: 'https://readdy.ai/api/search-image?query=futuristic%20neon%20purple%20and%20pink%20gradient%20abstract%20gaming%20interface%20holographic%20display%20with%20geometric%20shapes%20and%20glowing%20elements%20dark%20space%20background%20premium%20digital%20product%20visualization%20modern%20tech%20aesthetic&width=800&height=600&seq=fort1&orientation=landscape',
    category: 'Fortnite',
    status: 'online' as const,
    popular: true,
    inStock: true,
    tags: ['Aimbot', 'ESP', 'Radar'],
    variants: [
      { name: 'Basic', price: 29.99, features: ['Aimbot', 'ESP', '24h Access'] },
      { name: 'Premium', price: 49.99, features: ['Aimbot', 'ESP', 'Radar', '30 Days Access'] },
      { name: 'Ultimate', price: 99.99, features: ['All Features', 'Lifetime Access', 'VIP Support'] }
    ]
  },
  {
    id: '2',
    name: 'Call of Duty Elite',
    description: 'Professional-grade enhancement tools for Call of Duty with advanced features',
    price: 39.99,
    image: 'https://readdy.ai/api/search-image?query=abstract%20neon%20purple%20magenta%20gradient%20holographic%20gaming%20interface%20with%20futuristic%20HUD%20elements%20glowing%20geometric%20patterns%20dark%20space%20background%20premium%20digital%20technology%20visualization%20cyberpunk%20aesthetic&width=800&height=600&seq=cod1&orientation=landscape',
    category: 'Call of Duty',
    status: 'online' as const,
    popular: true,
    inStock: true,
    tags: ['Aimbot', 'Wallhack', 'No Recoil'],
    variants: [
      { name: 'Standard', price: 39.99, features: ['Aimbot', 'Wallhack', '7 Days'] },
      { name: 'Pro', price: 69.99, features: ['All Standard', 'No Recoil', '30 Days'] }
    ]
  },
  {
    id: '3',
    name: 'HWID Spoofer Pro',
    description: 'Advanced hardware ID spoofing solution for maximum security and ban protection',
    price: 24.99,
    image: 'https://readdy.ai/api/search-image?query=futuristic%20neon%20purple%20pink%20gradient%20abstract%20security%20shield%20holographic%20interface%20with%20glowing%20circuit%20patterns%20dark%20space%20background%20premium%20cybersecurity%20visualization%20modern%20tech%20design&width=800&height=600&seq=hwid1&orientation=landscape',
    category: 'HWID Spoofer',
    status: 'online' as const,
    popular: false,
    inStock: true,
    tags: ['HWID', 'Security', 'Ban Protection'],
    variants: [
      { name: 'Single Use', price: 24.99, features: ['One-time Spoof', 'Instant Delivery'] },
      { name: 'Monthly', price: 49.99, features: ['Unlimited Spoofs', '30 Days', 'Auto Updates'] }
    ]
  }
];
