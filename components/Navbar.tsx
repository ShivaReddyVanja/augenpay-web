'use client';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Github, Twitter, Menu, X } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { href: '/', label: 'Home' },
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/mandates', label: 'Mandates' },
    { href: '/allotments', label: 'Allotments' },
    { href: '/transactions', label: 'Transactions' },
  ];

  const toggleMenu = () => setIsOpen(!isOpen);
  const closeMenu = () => setIsOpen(false);

  return (
    <nav className="relative z-50 border-b border-cyan-500/20 backdrop-blur-xl bg-slate-950/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <Link href="/" onClick={closeMenu} className="flex items-center gap-3">
              <div className="w-10 h-10 relative rounded-lg overflow-hidden shadow-lg shadow-cyan-500/50">
                <Image
                  src="/augenpay.png"
                  alt="AugenPay Logo"
                  width={40}
                  height={40}
                  className="object-contain"
                />
              </div>
              <span className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                AugenPay
              </span>
            </Link>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-6">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2 rounded-lg transition-all ${
                  pathname === item.href
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                    : 'text-gray-300 hover:text-cyan-300 hover:bg-cyan-500/10'
                }`}
              >
                {item.label}
              </Link>
            ))}
            
            <div className="flex gap-4 ml-4">
              <a href="https://github.com/ShivaReddyVanja/augenpay-sdk" target="_blank" rel="noopener noreferrer" 
                 className="p-2 hover:bg-cyan-500/10 rounded-lg transition-all hover:shadow-lg hover:shadow-cyan-500/20">
                <Github className="w-5 h-5" />
              </a>
              <a href="https://x.com/augenpay" target="_blank" rel="noopener noreferrer"
                 className="p-2 hover:bg-cyan-500/10 rounded-lg transition-all hover:shadow-lg hover:shadow-cyan-500/20">
                <Twitter className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={toggleMenu}
            className="lg:hidden p-2 hover:bg-cyan-500/10 rounded-lg transition-all text-gray-300 hover:text-cyan-300"
            aria-label="Toggle menu"
          >
            {isOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="lg:hidden mt-4 pb-4 border-t border-cyan-500/20 pt-4">
            <div className="flex flex-col gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  className={`px-4 py-3 rounded-lg transition-all ${
                    pathname === item.href
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                      : 'text-gray-300 hover:text-cyan-300 hover:bg-cyan-500/10'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              
              <div className="flex gap-4 pt-2 px-4">
                <a href="https://github.com/ShivaReddyVanja/augenpay-sdk" target="_blank" rel="noopener noreferrer" 
                   className="p-2 hover:bg-cyan-500/10 rounded-lg transition-all hover:shadow-lg hover:shadow-cyan-500/20">
                  <Github className="w-5 h-5" />
                </a>
                <a href="https://x.com/augenpay" target="_blank" rel="noopener noreferrer"
                   className="p-2 hover:bg-cyan-500/10 rounded-lg transition-all hover:shadow-lg hover:shadow-cyan-500/20">
                  <Twitter className="w-5 h-5" />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

