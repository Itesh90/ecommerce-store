'use client';

import { motion } from 'framer-motion';
import { Interactive3DHero } from '@/components/ui/interactive-3d-hero';
import { Shoe3DShowcase } from '@/components/ui/shoe-3d-showcase';
import { Floating3DElements } from '@/components/ui/floating-3d-elements';
import { MainNav } from '@/components/navigation/main-nav';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, Heart, ShoppingCart, ArrowRight } from 'lucide-react';
import { useState, useEffect } from 'react';

// Sample shoe data - replace with actual data from your API
const sampleShoes = [
  {
    id: '1',
    name: 'Classic Air Runner',
    price: 129.99,
    image: '/shoes/air-runner.jpg',
    color: 'Black/White',
    category: 'Running'
  },
  {
    id: '2',
    name: 'Urban Street Walker',
    price: 89.99,
    image: '/shoes/street-walker.jpg',
    color: 'White/Gray',
    category: 'Lifestyle'
  },
  {
    id: '3',
    name: 'Sport Performance Pro',
    price: 159.99,
    image: '/shoes/performance-pro.jpg',
    color: 'Red/Black',
    category: 'Athletic'
  },
  {
    id: '4',
    name: 'Minimalist Comfort',
    price: 99.99,
    image: '/shoes/minimalist.jpg',
    color: 'Beige/Brown',
    category: 'Casual'
  },
  {
    id: '5',
    name: 'High-Top Elite',
    price: 179.99,
    image: '/shoes/high-top.jpg',
    color: 'Black/Gold',
    category: 'Basketball'
  },
  {
    id: '6',
    name: 'Trail Explorer',
    price: 139.99,
    image: '/shoes/trail-explorer.jpg',
    color: 'Green/Brown',
    category: 'Outdoor'
  }
];

const bestSellerProducts = [
  { id: '1', name: 'Premium Matte Lipstick', price: 24.99, category: 'Lips', rating: 4.8, isNew: false },
  { id: '2', name: 'Illuminating Foundation', price: 42.99, category: 'Face', rating: 4.9, isNew: true },
  { id: '3', name: 'Waterproof Mascara', price: 18.99, category: 'Eyes', rating: 4.7, isNew: false },
  { id: '4', name: 'Contour Palette Pro', price: 35.99, category: 'Face', rating: 4.6, isNew: false },
  { id: '5', name: 'Shimmer Eyeshadow Set', price: 29.99, category: 'Eyes', rating: 4.8, isNew: true },
  { id: '6', name: 'Lip Gloss Collection', price: 19.99, category: 'Lips', rating: 4.5, isNew: false },
];

export default function Home() {
  const [user, setUser] = useState(null);
  const [selectedShoe, setSelectedShoe] = useState(null);

  const handleShopNow = () => {
    // Scroll to products section
    document.getElementById('best-sellers')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleShoeSelect = (shoe: any) => {
    setSelectedShoe(shoe);
    // Add to cart or navigate to product page logic here
  };

  return (
    <div className="min-h-screen">
      {/* Floating Background Elements */}
      <Floating3DElements />
      
      {/* Navigation */}
      <MainNav user={user} />
      
      {/* Hero Section */}
      <Interactive3DHero onShopNow={handleShopNow} />
      
      {/* Best Sellers Section */}
      <section id="best-sellers" className="relative py-20 lg:py-32">
        <div className="container mx-auto px-4 lg:px-8">
          {/* Section Header */}
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <Badge variant="secondary" className="glass-effect px-4 py-2 mb-4">
              MUST HAVES
            </Badge>
            <h2 className="text-4xl lg:text-6xl font-bold mb-6">
              <span className="text-white">Best </span>
              <span className="gradient-text italic font-light">Sellers</span>
            </h2>
          </motion.div>
          
          {/* Products Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {bestSellerProducts.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
                viewport={{ once: true }}
                whileHover={{ y: -10 }}
                className="group cursor-pointer"
              >
                <Card className="glass-effect border-white/10 hover:border-white/30 transition-all duration-300 overflow-hidden">
                  <div className="relative">
                    {/* Product Image Area */}
                    <div className="aspect-square bg-gradient-to-br from-gray-200 to-gray-400 flex items-center justify-center relative overflow-hidden">
                      {/* Product representation */}
                      <div className="text-6xl opacity-60 group-hover:scale-110 transition-transform duration-300">
                        {product.category === 'Lips' && '💋'}
                        {product.category === 'Face' && '✨'}
                        {product.category === 'Eyes' && '👁️'}
                      </div>
                      
                      {/* New Badge */}
                      {product.isNew && (
                        <Badge className="absolute top-2 left-2 bg-white text-black text-xs">
                          New
                        </Badge>
                      )}
                      
                      {/* Action Buttons */}
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
                        <Button size="icon" variant="secondary" className="w-8 h-8">
                          <Heart className="w-4 h-4" />
                        </Button>
                        <Button size="icon" variant="secondary" className="w-8 h-8">
                          <ShoppingCart className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    
                    {/* Product Info */}
                    <div className="p-4">
                      <h3 className="font-medium text-white text-sm mb-1 line-clamp-2">
                        {product.name}
                      </h3>
                      <div className="flex items-center gap-1 mb-2">
                        <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                        <span className="text-xs text-gray-300">{product.rating}</span>
                      </div>
                      <p className="text-white font-bold text-sm">
                        ${product.price}
                      </p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
          
          {/* View All Button */}
          <motion.div
            className="text-center mt-12"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            viewport={{ once: true }}
          >
            <Button
              size="lg"
              className="glass-effect hover-glow px-8 py-4 border border-white/20 hover:border-white/40 group"
            >
              View All Products
              <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </motion.div>
        </div>
      </section>
      
      {/* 3D Shoe Showcase Section */}
      <section className="relative py-20 lg:py-32">
        <div className="container mx-auto px-4 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-6xl font-bold mb-6">
              <span className="text-white">Featured </span>
              <span className="gradient-text italic font-light">Collection</span>
            </h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Discover our premium shoe collection with interactive 3D showcase
            </p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <Shoe3DShowcase 
              shoes={sampleShoes} 
              onShoeSelect={handleShoeSelect}
            />
          </motion.div>
        </div>
      </section>
      
      {/* Newsletter Section */}
      <section className="relative py-20">
        <div className="container mx-auto px-4 lg:px-8">
          <motion.div
            className="glass-effect rounded-2xl p-8 lg:p-12 text-center max-w-4xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h3 className="text-3xl lg:text-4xl font-bold mb-4 gradient-text">
              Stay Updated
            </h3>
            <p className="text-gray-300 mb-8 text-lg">
              Subscribe to get notified about our latest releases and exclusive offers
            </p>
            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-white/40 text-white placeholder-gray-400"
              />
              <Button className="glass-effect border border-white/20 hover:border-white/40 px-6">
                Subscribe
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
