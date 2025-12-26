import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Bot, Shield, Menu, X, MessageCircle, Hospital, Home, HelpCircle, User, BookOpen, History } from 'lucide-react';

const Navigation = ({ isLoggedIn, setIsLoggedIn }) => {
  const location = useLocation();
  const currentPath = location.pathname;
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navigate = useNavigate();


  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const navLinks = [
    { path: "/chat", label: "Chat" },
    { path: "/faq", label: "FAQ" },
    { path: "/resources", label: "Resources" },
    { path: "/history", label: " History" },
    { path: "/hospital", label: "Nearest Health Care" },
    // { path: '/voice', label: 'send a voice' },
  ];
  
  // Icon mapping for nav links
  const getNavIcon = (path) => {
    const iconMap = {
      '/': <Home className="h-4 w-4" />,
      '/chat': <MessageCircle className="h-4 w-4" />,
      '/faq': <HelpCircle className="h-4 w-4" />,
      '/resources': <BookOpen className="h-4 w-4" />,
      '/history': <History className="h-4 w-4" />,
      '/hospital': <Hospital className="h-4 w-4" />,
    };
    return iconMap[path] || <MessageCircle className="h-4 w-4" />;
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    navigate("/login");
  };

  return (
    <nav className="bg-gradient-to-r from-green-600 to-blue-600 text-white shadow-lg relative">
      <div className="container mx-auto px-4 py-3">
        <div className="flex justify-between items-center relative">
          {/* Logo - Far Left */}
          <div className="flex items-center space-x-3">
            <div className="bg-white/10 p-2 rounded-lg backdrop-blur-sm">
              <Bot className="h-6 w-6 md:h-7 md:w-7 text-white" />
            </div>
            <Link to="/" className="font-bold text-xl md:text-2xl hover:text-blue-200 transition-colors">
              MALA-BOT
            </Link>
          </div>

          {/* Desktop Navigation - Center */}
          <div className="hidden lg:flex items-center space-x-1 absolute left-1/2 transform -translate-x-1/2">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center space-x-2 py-2 px-4 rounded-lg text-sm font-medium transition-all duration-200 ${
                  currentPath === link.path
                    ? "bg-white/20 text-white shadow-md"
                    : "hover:bg-white/10 text-blue-100 hover:text-white"
                }`}
              >
                {getNavIcon(link.path)}
                <span>{link.label}</span>
              </Link>
            ))}
          </div>

          {/* Desktop Logout - Far Right */}
          {isLoggedIn && (
            <div className="hidden lg:block">
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 py-2 px-4 rounded-lg text-sm font-medium bg-red-500 hover:bg-red-600 transition-colors duration-200"
              >
                <User className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          )}

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-white/10 focus:outline-none transition-colors"
            onClick={toggleMenu}
          >
            {isMenuOpen ? (
              <X className="h-6 w-6 text-white" />
            ) : (
              <Menu className="h-6 w-6 text-white" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="lg:hidden fixed inset-0 bg-black/20z-[9998]"
            onClick={() => setIsMenuOpen(false)}
          />
          
          {/* Mobile Menu */}
          <div className="lg:hidden absolute top-full left-0 right-0 bg-white shadow-xl z-[9999] border-t">
            <div className="container mx-auto">
              <div className="py-2">
                {navLinks.map((link, index) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`flex items-center space-x-3 py-3 px-6 text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors border-b border-gray-100 last:border-b-0 ${
                      currentPath === link.path
                        ? "bg-blue-50 text-blue-600 border-l-4 border-l-blue-600"
                        : ""
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {getNavIcon(link.path)}
                    <span className="font-medium text-sm">{link.label}</span>
                  </Link>
                ))}
                
                {isLoggedIn && (
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      handleLogout();
                    }}
                    className="flex items-center space-x-3 w-full py-3 px-6 text-red-600 hover:bg-red-50 transition-colors border-t border-gray-200 mt-2"
                  >
                    <User className="h-4 w-4" />
                    <span className="font-medium text-sm">Logout</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </nav>
  );
};

export default Navigation;
