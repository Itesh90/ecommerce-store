'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingCart, Menu, Search, User, Heart } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { UserDropdown } from '../auth/user-dropdown';
import { motion } from 'framer-motion';

const mainNavItems = [
  { name: 'SHOP ALL', href: '/shop' },
  { name: 'NEW', href: '/new' },
  { name: 'BEST SELLERS', href: '/bestsellers' },
  { name: 'FACE', href: '/face' },
  { name: 'LIPS', href: '/lips' },
  { name: 'EYES', href: '/eyes' },
];

export function MainNav({ user }: { user: any }) {
  const pathname = usePathname();

  return (
    <motion.header 
      className="fixed top-0 z-50 w-full glass-effect border-b border-white/10"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <div className="container mx-auto px-4 lg:px-8">
        {/* Top Bar */}
        <div className="flex items-center justify-between py-2 text-sm border-b border-white/5">
          <div className="flex items-center gap-4">
            <span className="text-white/70">15% sitewide! use promo code LOVE15</span>
          </div>
          <div className="flex items-center gap-4 text-white/70">
            <Link href="/search" className="flex items-center gap-1 hover:text-white transition-colors">
              <Search className="w-4 h-4" />
            </Link>
            <Link href="/account" className="flex items-center gap-1 hover:text-white transition-colors">
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">Log in</span>
            </Link>
            <span>(1)</span>
          </div>
        </div>

        {/* Main Navigation */}
        <div className="flex items-center justify-between py-4">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <motion.span 
              className="text-2xl font-bold gradient-text"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.2 }}
            >
              Noelle
            </motion.span>
          </Link>

          {/* Center Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            {mainNavItems.map((item, index) => (
              <motion.div
                key={item.href}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link
                  href={item.href}
                  className={cn(
                    'text-sm font-medium transition-all duration-300 relative group',
                    pathname === item.href 
                      ? 'text-white' 
                      : 'text-white/70 hover:text-white'
                  )}
                >
                  {item.name}
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-white transition-all duration-300 group-hover:w-full" />
                </Link>
              </motion.div>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="icon" 
              className="relative hover-glow transition-all duration-300"
            >
              <Heart className="w-5 h-5" />
            </Button>
            
            <Button 
              variant="ghost" 
              size="icon" 
              className="relative hover-glow transition-all duration-300"
            >
              <ShoppingCart className="w-5 h-5" />
              <motion.span 
                className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-white text-black text-[10px] font-bold"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              >
                0
              </motion.span>
            </Button>

            {user ? (
              <UserDropdown user={user} />
            ) : (
              <div className="hidden lg:flex items-center gap-2">
                <Button variant="ghost" asChild className="hover-glow">
                  <Link href="/login">Sign in</Link>
                </Button>
                <Button asChild className="glass-effect border border-white/20 hover:border-white/40">
                  <Link href="/signup">Sign up</Link>
                </Button>
              </div>
            )}

            <Button 
              variant="ghost" 
              size="icon" 
              className="lg:hidden hover-glow"
            >
              <Menu className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </motion.header>
  );
}
