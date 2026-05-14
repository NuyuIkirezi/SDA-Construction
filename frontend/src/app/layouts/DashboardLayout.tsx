import { useEffect } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, FolderKanban, DollarSign, Receipt, Package, FileText, LogOut, Menu } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useState } from 'react';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Projects', href: '/projects', icon: FolderKanban },
  { name: 'Budget', href: '/budget', icon: DollarSign },
  { name: 'Expenses', href: '/expenses', icon: Receipt },
  { name: 'Materials', href: '/materials', icon: Package },
  { name: 'Reports', href: '/reports', icon: FileText },
];

export default function DashboardLayout() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  if (!isAuthenticated) {
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const NavLinks = ({ onClick }: { onClick?: () => void }) => (
    <nav className="flex-1 px-2 pb-4 space-y-1">
      {navigation.map((item) => {
        const isActive = location.pathname === item.href;
        return (
          <Link
            key={item.name}
            to={item.href}
            onClick={onClick}
            className={`group flex items-center px-3 py-3 rounded-md transition-colors ${
              isActive ? 'text-white bg-black/20' : 'text-white/80 hover:text-white'
            }`}
          >
            <item.icon className="mr-3 h-5 w-5" />
            {item.name}
          </Link>
        );
      })}
    </nav>
  );

  const UserFooter = () => (
    <div className="flex-shrink-0 flex p-4 border-t border-white/10">
      <div className="flex-1">
        <p className="text-sm font-medium text-white">{user?.name}</p>
        <p className="text-xs text-white/70 capitalize">{user?.role}</p>
      </div>
      <Button
        variant="ghost"
        size="icon"
        onClick={handleLogout}
        className="text-white/80 hover:text-white hover:bg-black/10"
      >
        <LogOut className="h-5 w-5" />
      </Button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar for desktop */}
      <div className="hidden md:fixed md:inset-y-0 md:flex md:w-64 md:flex-col">
        <div className="flex flex-col flex-grow overflow-y-auto bg-brand">
          <div className="flex items-center flex-shrink-0 px-4 py-6">
            <h1 className="text-white text-xl font-bold">SDA Construction</h1>
          </div>
          <NavLinks />
          <UserFooter />
        </div>
      </div>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-brand">
            <div className="flex items-center justify-between flex-shrink-0 px-4 py-6">
              <h1 className="text-white text-xl font-bold">SDA Construction</h1>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(false)}
                className="text-white/80 hover:text-white"
              >
                ×
              </Button>
            </div>
            <NavLinks onClick={() => setSidebarOpen(false)} />
            <UserFooter />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="md:pl-64 flex flex-col flex-1">
        <div className="sticky top-0 z-10 md:hidden bg-white shadow">
          <div className="flex items-center justify-between px-4 py-3">
            <h1 className="text-lg font-bold text-gray-900">SDA Construction</h1>
            <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(true)}>
              <Menu className="h-6 w-6" />
            </Button>
          </div>
        </div>
        <main className="flex-1">
          <div className="py-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
