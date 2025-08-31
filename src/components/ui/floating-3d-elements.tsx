'use client';

import React from 'react';
import { motion } from 'framer-motion';

export function Floating3DElements() {
  const elements = [
    { id: 1, size: 'w-16 h-16', delay: 0, duration: 8 },
    { id: 2, size: 'w-12 h-12', delay: 1, duration: 6 },
    { id: 3, size: 'w-20 h-20', delay: 2, duration: 10 },
    { id: 4, size: 'w-8 h-8', delay: 3, duration: 7 },
    { id: 5, size: 'w-24 h-24', delay: 4, duration: 9 },
  ];

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {elements.map((element) => (
        <motion.div
          key={element.id}
          className={`absolute ${element.size} bg-white/5 rounded-full`}
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [-50, 50, -50],
            x: [-30, 30, -30],
            rotate: [0, 180, 360],
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.7, 0.3],
          }}
          transition={{
            duration: element.duration,
            delay: element.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}