'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, useAnimation, useInView, Variants } from 'framer-motion';
import { ChevronLeft, ChevronRight, Eye, Heart, ShoppingCart } from 'lucide-react';
import { Button } from './button';
import { Card } from './card';

interface Shoe {
  id: string;
  name: string;
  price: number;
  image: string;
  color: string;
  category: string;
}

interface Shoe3DShowcaseProps {
  shoes: Shoe[];
  onShoeSelect?: (shoe: Shoe) => void;
}

export function Shoe3DShowcase({ shoes, onShoeSelect }: Shoe3DShowcaseProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRotating, setIsRotating] = useState(false);
  const [hoveredShoe, setHoveredShoe] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true });
  const controls = useAnimation();

  useEffect(() => {
    if (isInView) {
      controls.start("visible");
    }
  }, [isInView, controls]);

  const nextShoe = () => {
    setIsRotating(true);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % shoes.length);
      setIsRotating(false);
    }, 300);
  };

  const prevShoe = () => {
    setIsRotating(true);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + shoes.length) % shoes.length);
      setIsRotating(false);
    }, 300);
  };

  const containerVariants: Variants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        staggerChildren: 0.2
      }
    }
  };

  const shoeVariants: Variants = {
    hidden: { opacity: 0, rotateY: -90 },
    visible: {
      opacity: 1,
      rotateY: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut"
      }
    }
  };

  const currentShoe = shoes[currentIndex];

  return (
    <motion.div
      ref={containerRef}
      className="relative w-full max-w-4xl mx-auto"
      variants={containerVariants}
      initial="hidden"
      animate={controls}
    >
      {/* Main 3D Showcase */}
      <div className="relative h-96 lg:h-[500px] glass-effect rounded-2xl overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />
        
        {/* Central Shoe Display */}
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            key={currentShoe?.id}
            variants={shoeVariants}
            initial="hidden"
            animate="visible"
            className={`relative transform-gpu ${isRotating ? 'animate-rotate-y' : 'animate-float'}`}
            style={{
              transformStyle: 'preserve-3d',
              perspective: '1000px'
            }}
          >
            <div className="relative w-80 h-80 lg:w-96 lg:h-96">
              {/* 3D Shoe Container */}
              <div className="absolute inset-0 transform rotate-12 hover:rotate-0 transition-transform duration-700 ease-out">
                <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-300 rounded-full shadow-2xl flex items-center justify-center animate-scale-3d">
                  <div className="text-8xl lg:text-9xl opacity-20 animate-pulse">👟</div>
                </div>
              </div>
              
              {/* Shoe Info Overlay */}
              <motion.div
                className="absolute bottom-4 left-4 right-4 glass-effect rounded-lg p-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <h3 className="text-xl font-bold gradient-text">{currentShoe?.name}</h3>
                <p className="text-gray-300">${currentShoe?.price}</p>
                <p className="text-sm text-gray-400">{currentShoe?.category}</p>
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Navigation Arrows */}
        <div className="absolute inset-y-0 left-4 flex items-center">
          <Button
            variant="ghost"
            size="icon"
            onClick={prevShoe}
            className="w-12 h-12 glass-effect hover-glow rounded-full"
          >
            <ChevronLeft className="w-6 h-6" />
          </Button>
        </div>
        
        <div className="absolute inset-y-0 right-4 flex items-center">
          <Button
            variant="ghost"
            size="icon"
            onClick={nextShoe}
            className="w-12 h-12 glass-effect hover-glow rounded-full"
          >
            <ChevronRight className="w-6 h-6" />
          </Button>
        </div>

        {/* Action Buttons */}
        <div className="absolute top-4 right-4 flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="glass-effect hover-glow rounded-full"
          >
            <Eye className="w-5 h-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="glass-effect hover-glow rounded-full"
          >
            <Heart className="w-5 h-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="glass-effect hover-glow rounded-full"
          >
            <ShoppingCart className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Thumbnail Gallery */}
      <div className="mt-6 flex gap-4 justify-center overflow-x-auto pb-4">
        {shoes.map((shoe, index) => (
          <motion.div
            key={shoe.id}
            className={`relative cursor-pointer transition-all duration-300 ${
              index === currentIndex 
                ? 'scale-110 ring-2 ring-white/50' 
                : 'hover:scale-105'
            }`}
            onClick={() => setCurrentIndex(index)}
            onHoverStart={() => setHoveredShoe(shoe.id)}
            onHoverEnd={() => setHoveredShoe(null)}
            whileHover={{ y: -5 }}
            whileTap={{ scale: 0.95 }}
          >
            <Card className="w-20 h-20 lg:w-24 lg:h-24 glass-effect border-white/20 overflow-hidden">
              <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-400 flex items-center justify-center">
                <span className="text-2xl lg:text-3xl opacity-70">👟</span>
              </div>
            </Card>
            
            {hoveredShoe === shoe.id && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute -top-10 left-1/2 transform -translate-x-1/2 glass-effect px-2 py-1 rounded text-xs whitespace-nowrap"
              >
                {shoe.name}
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Progress Indicators */}
      <div className="flex justify-center mt-4 gap-2">
        {shoes.map((_, index) => (
          <div
            key={index}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${
              index === currentIndex 
                ? 'bg-white w-8' 
                : 'bg-white/30 hover:bg-white/50'
            }`}
          />
        ))}
      </div>
    </motion.div>
  );
}