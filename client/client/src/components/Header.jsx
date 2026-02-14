    import React, { useState, useEffect } from "react";
    import { Link, useNavigate } from "react-router-dom";
    import { logout } from "../services/authService";
    import { getUnreadCount } from "../services/chatService";

    export default function Header() {
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const token = localStorage.getItem("token");

    useEffect(() => {
        if (token) {
        getUnreadCount()
            .then((data) => setUnreadCount(data.unreadCount || 0))
            .catch(() => {});
        }
    }, [token]);

    const handleLogout = () => {
        logout();
        navigate("/login");
        window.location.reload();
    };

    return (
        <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                </svg>
                </div>
                <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Sumana's Car
                </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1">
                <Link
                to="/"
                className="px-4 py-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition font-medium"
                >
                Browse Cars
                </Link>

                {token ? (
                <>
                    <Link
                    to="/messages"
                    className="px-4 py-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition font-medium relative"
                    >
                    Messages
                    {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                        {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                    )}
                    </Link>
                    <Link
                    to="/orders"
                    className="px-4 py-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition font-medium"
                    >
                    Orders
                    </Link>
                    <Link
                    to="/cars/add"
                    className="ml-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:shadow-lg hover:shadow-blue-500/25 transition font-medium"
                    >
                    Sell Your Car
                    </Link>
                    <button
                    onClick={handleLogout}
                    className="ml-2 px-4 py-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition font-medium"
                    >
                    Logout
                    </button>
                </>
                ) : (
                <>
                    <Link
                    to="/login"
                    className="px-4 py-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition font-medium"
                    >
                    Sign In
                    </Link>
                    <Link
                    to="/register"
                    className="ml-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:shadow-lg hover:shadow-blue-500/25 transition font-medium"
                    >
                    Get Started
                    </Link>
                </>
                )}
            </nav>

            {/* Mobile Menu Button */}
            <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {isMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
                </svg>
            </button>
            </div>

            {/* Mobile Menu */}
            {isMenuOpen && (
            <div className="md:hidden py-4 border-t border-slate-100">
                <div className="flex flex-col gap-2">
                <Link
                    to="/"
                    onClick={() => setIsMenuOpen(false)}
                    className="px-4 py-3 text-slate-600 hover:bg-slate-50 rounded-lg transition font-medium"
                >
                    Browse Cars
                </Link>
                {token ? (
                    <>
                    <Link
                        to="/messages"
                        onClick={() => setIsMenuOpen(false)}
                        className="px-4 py-3 text-slate-600 hover:bg-slate-50 rounded-lg transition font-medium flex items-center justify-between"
                    >
                        Messages
                        {unreadCount > 0 && (
                        <span className="w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                        )}
                    </Link>
                    <Link
                        to="/orders"
                        onClick={() => setIsMenuOpen(false)}
                        className="px-4 py-3 text-slate-600 hover:bg-slate-50 rounded-lg transition font-medium"
                    >
                        Orders
                    </Link>
                    <Link
                        to="/cars/add"
                        onClick={() => setIsMenuOpen(false)}
                        className="px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-medium text-center"
                    >
                        Sell Your Car
                    </Link>
                    <button
                        onClick={() => {
                        handleLogout();
                        setIsMenuOpen(false);
                        }}
                        className="px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition font-medium text-left"
                    >
                        Logout
                    </button>
                    </>
                ) : (
                    <>
                    <Link
                        to="/login"
                        onClick={() => setIsMenuOpen(false)}
                        className="px-4 py-3 text-slate-600 hover:bg-slate-50 rounded-lg transition font-medium"
                    >
                        Sign In
                    </Link>
                    <Link
                        to="/register"
                        onClick={() => setIsMenuOpen(false)}
                        className="px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-medium text-center"
                    >
                        Get Started
                    </Link>
                    </>
                )}
                </div>
            </div>
            )}
        </div>
        </header>
    );
    }
