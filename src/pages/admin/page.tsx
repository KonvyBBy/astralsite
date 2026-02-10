
import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ProductManagement from './components/ProductManagement';
import OrderManagement from './components/OrderManagement';
import Login from './components/Login';

type AdminView = 'dashboard' | 'products' | 'orders' | 'support';

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentView, setCurrentView] = useState<AdminView>('dashboard');

  // -------------------------------------------------------------------------
  // Authentication handling
  // -------------------------------------------------------------------------
  useEffect(() => {
    try {
      const adminAuth = localStorage.getItem('adminAuth');
      if (adminAuth === 'true') {
        setIsAuthenticated(true);
      }
    } catch (e) {
      console.error('Failed to read authentication flag from localStorage', e);
    }
  }, []);

  const handleLogin = (password: string) => {
    if (password === '123') {
      setIsAuthenticated(true);
      try {
        localStorage.setItem('adminAuth', 'true');
      } catch (e) {
        console.error('Failed to persist authentication flag', e);
      }
      return true;
    }
    return false;
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    try {
      localStorage.removeItem('adminAuth');
    } catch (e) {
      console.error('Failed to clear authentication flag', e);
    }
    setCurrentView('dashboard');
  };

  const handleViewChange = (view: AdminView) => {
    setCurrentView(view);
  };

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------
  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#050512] to-[#06081a] flex">
      <Sidebar
        currentView={currentView}
        onViewChange={handleViewChange}
        onLogout={handleLogout}
      />

      <div className="flex-1 p-8 ml-64">
        <div className="max-w-7xl mx-auto">
          {currentView === 'dashboard' && <Dashboard />}
          {currentView === 'products' && <ProductManagement />}
          {currentView === 'orders' && <OrderManagement />}
          {currentView === 'support' && <SupportManagement />}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------
   Support Management Component
   ------------------------------------------------------------------------- */
function SupportManagement() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');

  // Load tickets from localStorage (with safe JSON parsing)
  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = () => {
    try {
      const stored = localStorage.getItem('supportTickets') ?? '[]';
      const storedTickets = JSON.parse(stored);
      // Ensure we have an array before sorting
      if (Array.isArray(storedTickets)) {
        setTickets(
          storedTickets.sort(
            (a: any, b: any) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )
        );
      } else {
        setTickets([]);
      }
    } catch (e) {
      console.error('Failed to load support tickets', e);
      setTickets([]);
    }
  };

  const handleCompleteTicket = (ticketId: string) => {
    const updatedTickets = tickets.map((ticket) =>
      ticket.id === ticketId
        ? { ...ticket, status: 'completed', completedAt: new Date().toISOString() }
        : ticket
    );
    try {
      localStorage.setItem('supportTickets', JSON.stringify(updatedTickets));
    } catch (e) {
      console.error('Failed to persist updated tickets', e);
    }
    setTickets(updatedTickets);
    setSelectedTicket(null);
  };

  const filteredTickets = tickets.filter((ticket) => {
    if (statusFilter === 'all') return true;
    return ticket.status === statusFilter;
  });

  const getStatusColor = (status: string) => {
    return status === 'completed'
      ? 'bg-green-500/10 border-green-500/30 text-green-400'
      : 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400';
  };

  const getStatusIcon = (status: string) => {
    return status === 'completed' ? 'ri-checkbox-circle-line' : 'ri-time-line';
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">Support Tickets</h2>
        <p className="text-gray-400">Manage customer support requests</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <StatCard
          title="Total Tickets"
          value={tickets.length}
          icon="ri-customer-service-line"
          bg="purple"
        />
        <StatCard
          title="Pending"
          value={tickets.filter((t) => t.status === 'pending').length}
          icon="ri-time-line"
          bg="yellow"
        />
        <StatCard
          title="Completed"
          value={tickets.filter((t) => t.status === 'completed').length}
          icon="ri-checkbox-circle-line"
          bg="green"
        />
      </div>

      {/* Filters */}
      <div className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-2xl p-4 mb-6">
        <div className="flex gap-2">
          {(['all', 'pending', 'completed'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setStatusFilter(filter)}
              className={`px-4 py-2.5 rounded-xl font-medium transition-all whitespace-nowrap cursor-pointer ${
                statusFilter === filter
                  ? `bg-${
                      filter === 'all' ? 'purple' : filter
                    }-500/20 border border-${
                      filter === 'all' ? 'purple' : filter
                    }-500/50 text-${filter === 'all' ? 'purple' : filter}-400`
                  : 'bg-white/[0.05] border border-white/10 text-gray-400 hover:bg-white/[0.08]'
              }`}
            >
              {filter.charAt(0).toUpperCase() + filter.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Tickets List */}
      <div className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
        {filteredTickets.length === 0 ? (
          <div className="text-center py-12">
            <i className="ri-customer-service-line text-6xl text-gray-600 mb-4"></i>
            <p className="text-gray-400">No support tickets found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white/[0.03] border-b border-white/10">
                <tr>
                  {['Name', 'Email', 'Subject', 'Status', 'Date', 'Actions'].map((col) => (
                    <th
                      key={col}
                      className="px-6 py-4 text-left text-sm font-semibold text-gray-300"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredTickets.map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <p className="text-white text-sm">{ticket.name}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-300 text-sm">{ticket.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-white text-sm">{ticket.subject}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div
                        className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border ${getStatusColor(
                          ticket.status
                        )}`}
                      >
                        <i className={`${getStatusIcon(ticket.status)} text-sm`}></i>
                        <span className="text-xs font-semibold uppercase">{ticket.status}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-300 text-sm">
                        {new Date(ticket.createdAt).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => setSelectedTicket(ticket)}
                        className="px-4 py-2 bg-white/[0.05] hover:bg-white/[0.08] border border-white/10 text-white rounded-lg transition-all duration-300 text-sm whitespace-nowrap cursor-pointer"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Ticket Detail Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#0a0a1a] border border-white/10 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-white/10">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-white mb-1">Support Ticket</h3>
                  <p className="text-sm text-gray-400">#{selectedTicket.id}</p>
                </div>
                <button
                  onClick={() => setSelectedTicket(null)}
                  className="w-10 h-10 bg-white/[0.05] hover:bg-white/[0.08] border border-white/10 rounded-xl flex items-center justify-center text-gray-400 hover:text-white transition-all cursor-pointer"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Status</label>
                <div
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border ${getStatusColor(
                    selectedTicket.status
                  )}`}
                >
                  <i className={`${getStatusIcon(selectedTicket.status)}`}></i>
                  <span className="font-semibold uppercase">{selectedTicket.status}</span>
                </div>
              </div>

              {/* Customer Info */}
              <div className="grid grid-cols-2 gap-4">
                <InfoField label="Name" value={selectedTicket.name} />
                <InfoField label="Email" value={selectedTicket.email} />
              </div>

              {/* Subject */}
              <InfoField label="Subject" value={selectedTicket.subject} multiline />

              {/* Message */}
              <InfoField label="Message" value={selectedTicket.message} multiline />

              {/* Date */}
              <InfoField
                label="Submitted"
                value={new Date(selectedTicket.createdAt).toLocaleString()}
              />

              {/* Actions */}
              {selectedTicket.status === 'pending' && (
                <div className="pt-4">
                  <button
                    onClick={() => handleCompleteTicket(selectedTicket.id)}
                    className="w-full px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold rounded-full hover:shadow-lg hover:shadow-green-500/50 transition-all duration-300 flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    <i className="ri-checkbox-circle-line"></i>
                    Mark as Complete
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------
   Reusable helper components
   ------------------------------------------------------------------------- */
function StatCard({
  title,
  value,
  icon,
  bg,
}: {
  title: string;
  value: number;
  icon: string;
  bg: 'purple' | 'yellow' | 'green';
}) {
  const bgMap = {
    purple: 'bg-purple-500/10',
    yellow: 'bg-yellow-500/10',
    green: 'bg-green-500/10',
  };
  const borderMap = {
    purple: 'border-purple-500/50',
    yellow: 'border-yellow-500/50',
    green: 'border-green-500/50',
  };
  const textMap = {
    purple: 'text-purple-400',
    yellow: 'text-yellow-400',
    green: 'text-green-400',
  };
  const iconMap = {
    purple: 'ri-customer-service-line',
    yellow: 'ri-time-line',
    green: 'ri-checkbox-circle-line',
  };

  return (
    <div className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-2xl p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-400 mb-1">{title}</p>
          <p className="text-2xl font-bold text-white">{value}</p>
        </div>
        <div className={`w-12 h-12 ${bgMap[bg]} rounded-xl flex items-center justify-center`}>
          <i className={`${iconMap[bg]} text-2xl ${textMap[bg]}`}></i>
        </div>
      </div>
    </div>
  );
}

function InfoField({
  label,
  value,
  multiline = false,
}: {
  label: string;
  value: string;
  multiline?: boolean;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-400 mb-2">{label}</label>
      <div
        className={`bg-white/[0.03] border border-white/10 rounded-xl p-3 ${
          multiline ? 'py-4' : ''
        }`}
      >
        <p className="text-white">{value}</p>
      </div>
    </div>
  );
}
