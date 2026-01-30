import * as React from 'react';
import type { User } from '../types';
import { BriefcaseIcon, UserIcon } from './icons';
import { ConnectButton } from '@rainbow-me/rainbowkit';

interface HeaderProps {
  user: User | null;
  onLogout: () => void;
  isGuest?: boolean;
}

const Header: React.FC<HeaderProps> = ({
  user,
  onLogout,
  isGuest,
}) => {
  // Helper to determine the text in the center of the header
  const getStatusText = () => {
    if (isGuest && !user) return "Public Marketplace";
    if (!user) return "MICROIN Protocol";
    
    switch (user.role) {
      case 'student': return "Student Workspace";
      case 'employer': return "Employer Console";
      case 'admin': return "Administrator Portal";
      default: return "MICROIN";
    }
  };

  // Helper for status dot color
  const getStatusColor = () => {
    if (isGuest && !user) return 'bg-yellow-500';
    if (user?.role === 'admin') return 'bg-red-500';
    if (user) return 'bg-green-500';
    return 'bg-base-300'; 
  };

  return (
    <header className="bg-base-200 border-b border-base-300 shadow-xl sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo Section */}
          <div 
            className="flex items-center space-x-3 group cursor-pointer" 
            onClick={() => window.location.href = '/'}
          >
            <div className="bg-brand-primary p-2 rounded-lg group-hover:bg-brand-secondary transition-colors shadow-lg shadow-brand-primary/20">
              <BriefcaseIcon className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-xl font-black text-content-100 tracking-tighter hidden sm:block">
              MICROIN
            </h1>
          </div>

          {/* Dynamic Role Indicator (Center) */}
          {(user || isGuest) && (
            <div className="hidden md:flex items-center px-4 py-1.5 bg-base-300 rounded-full border border-base-100 shadow-inner">
              <div className={`h-2 w-2 rounded-full mr-3 animate-pulse ${getStatusColor()}`} />
              <span className="text-[10px] font-black uppercase tracking-widest text-content-200">
                {getStatusText()}
              </span>
            </div>
          )}

          {/* Right Side Actions */}
          <div className="flex items-center space-x-2 sm:space-x-4">
            
            {/* Wallet Connector - HIDDEN IN GUEST MODE per requirement */}
            {!isGuest && (
              <div className="scale-90 sm:scale-100">
                <ConnectButton
                  showBalance={false}
                  chainStatus="icon"
                  accountStatus={{
                    smallScreen: 'avatar',
                    largeScreen: 'full',
                  }}
                />
              </div>
            )}

            {/* User Profile & Logout */}
            {(user || isGuest) && (
              <div className="flex items-center pl-2 sm:pl-4 border-l border-base-300 ml-1 sm:ml-2 space-x-3">
                <div className="hidden lg:block text-right">
                  <p className="text-sm font-bold text-content-100 leading-none">
                    {user?.name || "Guest User"}
                  </p>
                  <button 
                    onClick={onLogout}
                    className="text-[10px] uppercase font-black text-red-400 hover:text-red-300 transition-colors tracking-tighter"
                  >
                    Logout Session
                  </button>
                </div>
                
                {/* Profile Picture / Avatar */}
                <div className="h-10 w-10 bg-base-300 rounded-full overflow-hidden border border-base-100 shadow-lg flex items-center justify-center">
                  {user?.profilePic ? (
                    <img src={user.profilePic} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <UserIcon className="h-6 w-6 text-brand-primary" />
                  )}
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
};

export default Header;