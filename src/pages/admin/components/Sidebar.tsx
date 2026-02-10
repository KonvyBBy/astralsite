interface SidebarProps {
  currentView: string;
  onViewChange: (view: 'dashboard' | 'products' | 'orders' | 'support') => void;
  onLogout: () => void;
}

export default function Sidebar({ currentView, onViewChange, onLogout }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'ri-dashboard-line' },
    { id: 'products', label: 'Products', icon: 'ri-shopping-bag-line' },
    { id: 'orders', label: 'Orders', icon: 'ri-file-list-line' },
    { id: 'support', label: 'Support', icon: 'ri-customer-service-line' },
  ];

  return (
    <div className="fixed left-0 top-0 h-screen w-64 bg-[#0a0a1a] border-r border-white/10 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-r from-[#A855F7] to-[#EC4899] rounded-xl flex items-center justify-center">
            <span className="text-white font-bold text-xl">A</span>
          </div>
          <div>
            <h1 className="text-white font-bold text-lg">Astral Cheats</h1>
            <p className="text-gray-400 text-xs">Admin Panel</p>
          </div>
        </div>
      </div>

      {/* Menu */}
      <nav className="flex-1 p-4">
        <div className="space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id as any)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer ${
                currentView === item.id
                  ? 'bg-gradient-to-r from-[#A855F7]/20 to-[#EC4899]/20 border border-[#A855F7]/30 text-white'
                  : 'text-gray-400 hover:bg-white/[0.05] hover:text-white'
              }`}
            >
              <i className={`${item.icon} text-xl`}></i>
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-white/10">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-all cursor-pointer"
        >
          <i className="ri-logout-box-line text-xl"></i>
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
}
