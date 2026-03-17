import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, FilePlus, Receipt } from 'lucide-react';

const Layout = () => {
    const location = useLocation();

    return (
        <div className="flex h-screen bg-gray-50 font-sans">
            {/* Sidebar */}
            <div className="w-64 bg-dark text-gray-900 flex flex-col">
                <div className="p-6 border-b border-white/50">
                    <h1 className="text-2xl font-bold text-primary">THE JAISRI PRINT PACK</h1>
                </div>
                <nav className="flex-1 p-4 space-y-2">
                    <Link
                        to="/"
                        className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${location.pathname === '/' ? 'bg-primary text-white' : 'text-gray-700 hover:bg-white hover:shadow-sm'}`}
                    >
                        <LayoutDashboard size={20} />
                        <span>Dashboard</span>
                    </Link>
                    <Link
                        to="/create"
                        className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${location.pathname === '/create' ? 'bg-primary text-white' : 'text-gray-700 hover:bg-white hover:shadow-sm'}`}
                    >
                        <FilePlus size={20} />
                        <span>New Invoice</span>
                    </Link>
                </nav>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-auto">
                <header className="bg-white shadow-sm p-4 flex justify-between items-center">
                    <h2 className="text-xl font-semibold text-gray-800">
                        {location.pathname === '/' ? 'Dashboard' : location.pathname === '/create' ? 'Create Invoice' : 'Invoice Preview'}
                    </h2>
                    <div className="flex items-center space-x-4">
                        <span className="text-sm text-gray-500">Welcome, Admin</span>
                    </div>
                </header>
                <main className="p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;
