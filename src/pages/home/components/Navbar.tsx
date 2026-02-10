
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import AuthModal from '../../../components/AuthModal';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user, logout } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Determine active tab based on current path
  const getActiveTab = () => {
    const path = location.pathname;
    if (path === '/') return 'home';
    if (path === '/products' || path.startsWith('/product/')) return 'products';
    if (path === '/status') return 'status';
    if (path === '/support') return 'support';
    return 'home';
  };

  const activeTab = getActiveTab();

  const handleNavigation = (path: string) => {
    navigate(path);
  };

  const handleCustomerPanel = () => {
    if (isAuthenticated) {
      navigate('/customer-panel');
    } else {
      setShowAuthModal(true);
    }
  };

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
    navigate('/');
  };

  return (
    <>
      <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-5xl px-4">
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-full px-6 py-3 shadow-2xl">
          <div className="flex items-center justify-between gap-8">
            {/* Logo */}
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => handleNavigation('/')}>
              <div className="w-8 h-8 flex items-center justify-center">
                <img 
                  src="https://cdn.discordapp.com/attachments/1446338529033715725/1470592805868015768/ChatGPT_Image_Feb_9_2026_02_29_11_PM.png?ex=698bdbc7&is=698a8a47&hm=4db7dc698dad5500187ae3e9c168ca0c5c0ffd8fc90084c08541cf97c424cec3&"
                  alt="Astral Cheats Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="text-lg font-bold whitespace-nowrap">
                <span className="text-white">Astral </span>
                <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">Cheats</span>
              </span>
            </div>

            {/* Navigation Pills */}
            <div className="hidden md:flex items-center gap-2 bg-white/5 rounded-full p-1">
              <button
                onClick={() => handleNavigation('/')}
                className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300 whitespace-nowrap cursor-pointer ${
                  activeTab === 'home'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/25'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                <i className="ri-home-5-line w-4 h-4 flex items-center justify-center"></i>
                <span className="text-sm font-medium">Home</span>
              </button>
              <button
                onClick={() => handleNavigation('/products')}
                className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300 whitespace-nowrap cursor-pointer ${
                  activeTab === 'products'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/25'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                <i className="ri-shopping-bag-3-line w-4 h-4 flex items-center justify-center"></i>
                <span className="text-sm font-medium">Products</span>
              </button>
              <button
                onClick={() => handleNavigation('/status')}
                className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300 whitespace-nowrap cursor-pointer ${
                  activeTab === 'status'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/25'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                <i className="ri-pulse-line w-4 h-4 flex items-center justify-center"></i>
                <span className="text-sm font-medium">Status</span>
              </button>
              <button
                onClick={() => handleNavigation('/support')}
                className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300 whitespace-nowrap cursor-pointer ${
                  activeTab === 'support'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/25'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                <i className="ri-customer-service-2-line w-4 h-4 flex items-center justify-center"></i>
                <span className="text-sm font-medium">Support</span>
              </button>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-3">
              <button className="w-9 h-9 flex items-center justify-center text-white/60 hover:text-white transition-colors cursor-pointer">
                <i className="ri-search-line text-lg"></i>
              </button>

              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-full transition-all duration-300 shadow-lg shadow-purple-500/25 whitespace-nowrap cursor-pointer"
                  >
                    <i className="ri-user-line w-4 h-4 flex items-center justify-center"></i>
                    <span className="text-sm font-medium hidden lg:inline">{user?.name}</span>
                  </button>

                  {showUserMenu && (
                    <div className="absolute top-full right-0 mt-2 w-48 bg-[#0a0a1a] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
                      <button
                        onClick={() => {
                          handleCustomerPanel();
                          setShowUserMenu(false);
                        }}
                        className="w-full px-4 py-3 text-left text-white/80 hover:bg-white/5 transition-colors flex items-center gap-2 cursor-pointer"
                      >
                        <i className="ri-dashboard-line w-4 h-4 flex items-center justify-center"></i>
                        <span className="text-sm">My Account</span>
                      </button>
                      <button
                        onClick={handleLogout}
                        className="w-full px-4 py-3 text-left text-red-400 hover:bg-white/5 transition-colors flex items-center gap-2 cursor-pointer"
                      >
                        <i className="ri-logout-box-line w-4 h-4 flex items-center justify-center"></i>
                        <span className="text-sm">Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={handleCustomerPanel}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-full transition-all duration-300 shadow-lg shadow-purple-500/25 whitespace-nowrap cursor-pointer"
                >
                  <span className="text-sm font-medium">Customer Panel</span>
                  <i className="ri-arrow-right-line w-4 h-4 flex items-center justify-center"></i>
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)} 
        defaultMode="login"
      />
    </>
  );
}
