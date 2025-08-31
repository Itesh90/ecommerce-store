'use client';

import React, { useState, useEffect } from 'react';
import { motion, useAnimation, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Star, TrendingUp, Zap } from 'lucide-react';
import { Button } from './button';
import { Badge } from './badge';

interface Interactive3DHeroProps {
  onShopNow?: () => void;
}

export function Interactive3DHero({ onShopNow }: Interactive3DHeroProps) {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const controls = useAnimation();
  const { scrollY } = useScroll();
  
  const y = useTransform(scrollY, [0, 300], [0, -50]);
  const opacity = useTransform(scrollY, [0, 300], [1, 0.8]);

  useEffect(() => {
    controls.start({
      opacity: 1,
      y: 0,
      transition: { duration: 1, ease: "easeOut" }
    });
  }, [controls]);

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) / 20;
    const y = (e.clientY - rect.top - rect.height / 2) / 20;
    setMousePosition({ x, y });
  };

  return (
    <motion.section
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
      style={{ y, opacity }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        {/* Floating Geometric Shapes */}
        <motion.div
          className="absolute top-20 left-20 w-32 h-32 bg-white/5 rounded-full"
          animate={{
            y: [-20, 20, -20],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute top-40 right-32 w-24 h-24 bg-white/10 rounded-lg"
          animate={{
            y: [20, -20, 20],
            rotate: [0, -180, -360],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute bottom-32 left-40 w-16 h-16 bg-white/8 rounded-full"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      </div>

      <div className="container mx-auto px-4 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={controls}
            className="space-y-8"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Badge variant="secondary" className="glass-effect px-4 py-2 text-sm">
                <Star className="w-4 h-4 mr-2" />
                NEW RELEASE
              </Badge>
            </motion.div>

            {/* Main Heading */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="space-y-4"
            >
              <h1 className="text-5xl lg:text-7xl font-bold leading-tight">
                <span className="gradient-text">Metallics</span>
                <br />
                <span className="text-white italic font-light">Shine on</span>
              </h1>
              <p className="text-xl lg:text-2xl text-gray-300 max-w-lg leading-relaxed">
                Get to know our new eyeshadow palettes with a glossy finish, smooth 
                lightweight feel and 10 hour stay-on
              </p>
            </motion.div>

            {/* Features */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="flex gap-6"
            >
              <div className="flex items-center gap-2 text-gray-300">
                <TrendingUp className="w-5 h-5 text-white" />
                <span>Premium Quality</span>
              </div>
              <div className="flex items-center gap-2 text-gray-300">
                <Zap className="w-5 h-5 text-white" />
                <span>Fast Delivery</span>
              </div>
            </motion.div>

            {/* CTA Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
            >
              <Button
                size="lg"
                onClick={onShopNow}
                className="glass-effect hover-glow px-8 py-4 text-lg font-medium border border-white/20 hover:border-white/40 group"
              >
                Shop
                <motion.div
                  className="ml-2"
                  animate={{ x: isHovered ? 5 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ArrowRight className="w-5 h-5" />
                </motion.div>
              </Button>
            </motion.div>
          </motion.div>

          {/* Right Content - 3D Showcase */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={controls}
            className="relative flex justify-center items-center"
            style={{
              transform: `perspective(1000px) rotateX(${mousePosition.y}deg) rotateY(${mousePosition.x}deg)`
            }}
          >
            {/* 3D Product Display */}
            <div className="relative">
              {/* Main Product Circle */}
              <motion.div
                className="w-80 h-80 lg:w-96 lg:h-96 rounded-full relative"
                style={{
                  background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.2), rgba(139,69,19,0.8), rgba(0,0,0,0.9))',
                  transform: 'rotateX(15deg) rotateY(-15deg)',
                  transformStyle: 'preserve-3d'
                }}
                animate={{
                  rotateY: [0, 360],
                }}
                transition={{
                  duration: 20,
                  repeat: Infinity,
                  ease: "linear"
                }}
              >
                {/* Glossy overlay */}
                <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-white/30 via-transparent to-transparent" />
                
                {/* Face silhouette */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative w-64 h-64 lg:w-72 lg:h-72">
                    {/* Simplified face representation */}
                    <div className="absolute inset-0 bg-gradient-to-b from-amber-900/40 to-amber-800/60 rounded-full transform rotate-12" />
                    
                    {/* Lips area */}
                    <motion.div
                      className="absolute bottom-24 left-1/2 transform -translate-x-1/2 w-16 h-8 bg-gradient-to-r from-pink-600 to-red-600 rounded-full"
                      animate={{
                        scale: [1, 1.05, 1],
                        rotateZ: [-2, 2, -2],
                      }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                    />
                  </div>
                </div>
                
                {/* Floating particles */}
                {[...Array(8)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-2 h-2 bg-white/60 rounded-full"
                    style={{
                      left: `${20 + (i * 10)}%`,
                      top: `${30 + (i * 5)}%`,
                    }}
                    animate={{
                      y: [-10, 10, -10],
                      opacity: [0.3, 1, 0.3],
                      scale: [0.8, 1.2, 0.8],
                    }}
                    transition={{
                      duration: 2 + (i * 0.2),
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: i * 0.1,
                    }}
                  />
                ))}
              </motion.div>

              {/* Floating Elements */}
              <motion.div
                className="absolute -top-8 -right-8 w-16 h-16 glass-effect rounded-full flex items-center justify-center"
                animate={{
                  y: [-5, 5, -5],
                  rotate: [0, 180, 360],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                <Star className="w-8 h-8 text-white" />
              </motion.div>
              
              <motion.div
                className="absolute -bottom-4 -left-8 w-12 h-12 glass-effect rounded-lg flex items-center justify-center"
                animate={{
                  x: [-3, 3, -3],
                  rotate: [0, -90, 0],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                <Zap className="w-6 h-6 text-white" />
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
        animate={{
          y: [0, 10, 0],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      >
        <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center">
          <div className="w-1 h-3 bg-white/60 rounded-full mt-2" />
        </div>
      </motion.div>
    </motion.section>
  );
}