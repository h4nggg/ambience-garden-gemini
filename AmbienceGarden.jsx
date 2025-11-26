import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { ShoppingBag, X, Menu, Search, ArrowRight, Minus, Plus, Filter } from 'lucide-react';

/* --- 1. DESIGN SYSTEM & MOCK DATA --- */

// Custom hook for checking scroll position (Glassmorphism trigger)
const useScrolled = () => {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  return scrolled;
};

// Data: High-end curated floral selection
const PRODUCTS = [
  { id: 1, name: "Velvet Rose Grandeur", price: 125, category: "Flowers", image: "https://images.unsplash.com/photo-1562690868-60bbe7293e94?q=80&w=2187&auto=format&fit=crop" },
  { id: 2, name: "Ethereal White Peony", price: 145, category: "Flowers", image: "https://images.unsplash.com/photo-1561181286-d3fee7d55364?q=80&w=1974&auto=format&fit=crop" },
  { id: 3, name: "Midnight Tulip Vase", price: 210, category: "Vases", image: "https://images.unsplash.com/photo-1582794543139-8ac92a9ab4d9?q=80&w=1974&auto=format&fit=crop" },
  { id: 4, name: "Dried Pampas Grass", price: 85, category: "Dried", image: "https://images.unsplash.com/photo-1596345907955-e7cb0076a035?q=80&w=1974&auto=format&fit=crop" },
  { id: 5, name: "Ceramic Minimalist", price: 180, category: "Vases", image: "https://images.unsplash.com/photo-1612196808214-b7e239e5f6b7?q=80&w=1974&auto=format&fit=crop" },
  { id: 6, name: "Autumnal Hydrangea", price: 110, category: "Flowers", image: "https://images.unsplash.com/photo-1508264165352-258db2ebd59b?q=80&w=1976&auto=format&fit=crop" },
];

const CATEGORIES = ["All", "Flowers", "Vases", "Dried"];

/* --- 2. SUB-COMPONENTS --- */

// The refined Notification Bar for Wholesale
const WholesaleBanner = ({ count }) => (
  <AnimatePresence>
    {count >= 10 && (
      <motion.div
        initial={{ height: 0, opacity: 0 }}
        animate={{ height: 'auto', opacity: 1 }}
        exit={{ height: 0, opacity: 0 }}
        className="bg-[#d278af]/20 border-b border-[#923468]/20 overflow-hidden"
      >
        <div className="py-3 px-6 text-center text-[#573f4c] text-sm font-['Lato'] tracking-wide">
          <span className="font-semibold text-[#923468]">Congratulations.</span> Wholesale discount (20%) applied to your curation.
        </div>
      </motion.div>
    )}
  </AnimatePresence>
);

// High-End Product Card
const ProductCard = ({ product, onAdd }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="group flex flex-col cursor-pointer"
    >
      {/* Image Container - No borders, just pure imagery */}
      <div className="relative w-full aspect-[3/4] overflow-hidden bg-[#e3c3d0]/10">
        <img 
          src={product.image} 
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
        />
        
        {/* Quick Add Overlay */}
        <div className="absolute inset-x-0 bottom-0 p-6 flex justify-center items-end opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 ease-out">
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onAdd(product);
            }}
            className="bg-white/90 backdrop-blur-sm text-[#573f4c] px-8 py-3 rounded-full font-['Lato'] text-xs uppercase tracking-widest hover:bg-[#923468] hover:text-white transition-colors duration-300 shadow-lg"
          >
            Add to Collection
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="pt-6 flex justify-between items-start">
        <div>
          <h3 className="font-['Playfair_Display'] text-xl text-[#573f4c] leading-tight group-hover:text-[#923468] transition-colors duration-300">
            {product.name}
          </h3>
          <p className="text-[#573f4c]/60 text-xs mt-1 font-['Lato'] tracking-wider uppercase">
            {product.category}
          </p>
        </div>
        <span className="font-['Lato'] font-light text-[#573f4c] text-lg">
          ${product.price}
        </span>
      </div>
    </motion.div>
  );
};

// Cart Drawer
const CartDrawer = ({ isOpen, onClose, cart, updateQuantity }) => {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const isWholesale = totalItems >= 10;
  const finalTotal = isWholesale ? subtotal * 0.8 : subtotal;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#573f4c]/40 backdrop-blur-sm z-50"
          />
          
          {/* Drawer */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full md:w-[450px] bg-[#f7f4fb] shadow-2xl z-50 flex flex-col"
          >
            <div className="p-8 flex justify-between items-center bg-white border-b border-[#e3c3d0]">
              <h2 className="font-['Playfair_Display'] text-2xl text-[#573f4c]">Your Selection</h2>
              <button onClick={onClose} className="p-2 hover:bg-[#573f4c]/5 rounded-full transition">
                <X size={24} className="text-[#573f4c]" />
              </button>
            </div>

            <WholesaleBanner count={totalItems} />

            <div className="flex-1 overflow-y-auto p-8 space-y-8">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-[#573f4c]/50">
                  <span className="font-['Playfair_Display'] text-xl italic mb-2">The garden is empty</span>
                  <p className="font-['Lato'] text-sm">Start curating your ambience.</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="flex gap-6">
                    <img src={item.image} alt={item.name} className="w-24 h-32 object-cover" />
                    <div className="flex-1 flex flex-col justify-between py-1">
                      <div>
                        <h4 className="font-['Playfair_Display'] text-lg text-[#573f4c]">{item.name}</h4>
                        <p className="font-['Lato'] text-xs text-[#573f4c]/60 uppercase tracking-wide mt-1">${item.price}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <button onClick={() => updateQuantity(item.id, -1)} className="p-1 hover:text-[#923468] transition"><Minus size={14} /></button>
                        <span className="font-['Lato'] text-[#573f4c] w-4 text-center">{item.qty}</span>
                        <button onClick={() => updateQuantity(item.id, 1)} className="p-1 hover:text-[#923468] transition"><Plus size={14} /></button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-8 bg-white border-t border-[#e3c3d0]">
                <div className="flex justify-between mb-2 font-['Lato'] text-[#573f4c]/80 text-sm">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                {isWholesale && (
                  <div className="flex justify-between mb-2 font-['Lato'] text-[#923468] text-sm">
                    <span>Wholesale Discount (20%)</span>
                    <span>-${(subtotal * 0.2).toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between mt-4 mb-8 font-['Playfair_Display'] text-2xl text-[#573f4c]">
                  <span>Total</span>
                  <span>${finalTotal.toFixed(2)}</span>
                </div>
                <button className="w-full bg-[#923468] hover:bg-[#d278af] text-white font-['Lato'] uppercase tracking-widest text-xs py-4 rounded-full transition-colors duration-300">
                  Proceed to Checkout
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

/* --- 3. MAIN APP --- */

export default function AmbienceGarden() {
  const [view, setView] = useState('home'); // 'home' | 'shop'
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const isScrolled = useScrolled();

  // Scroll Parallax for Hero
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 500], [0, 200]);

  // Cart Logic
  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(p => p.id === product.id);
      if (existing) {
        return prev.map(p => p.id === product.id ? { ...p, qty: p.qty + 1 } : p);
      }
      return [...prev, { ...product, qty: 1 }];
    });
    setCartOpen(true);
  };

  const updateQuantity = (id, delta) => {
    setCart(prev => prev.map(p => {
      if (p.id === id) return { ...p, qty: Math.max(0, p.qty + delta) };
      return p;
    }).filter(p => p.qty > 0));
  };

  const filteredProducts = activeCategory === "All" 
    ? PRODUCTS 
    : PRODUCTS.filter(p => p.category === activeCategory);

  return (
    <div className="min-h-screen font-sans bg-[#f7f4fb] selection:bg-[#923468] selection:text-white">
      {/* Font Injection */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500&family=Lato:wght@300;400;700&family=Playfair+Display:ital,wght@0,400;0,600;1,400&display=swap');
        
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
      `}</style>

      {/* --- NAVBAR --- */}
      <nav className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ease-in-out ${
        isScrolled || view === 'shop' ? 'bg-white/80 backdrop-blur-md py-4 shadow-sm' : 'bg-transparent py-8'
      }`}>
        <div className="max-w-[1600px] mx-auto px-6 md:px-12 flex justify-between items-center">
          <div className="flex gap-8 items-center">
            <Menu className={`cursor-pointer transition-colors hover:text-[#923468] ${isScrolled || view === 'shop' ? 'text-[#573f4c]' : 'text-white'}`} />
            <div className="hidden md:flex gap-8">
              <button onClick={() => setView('home')} className={`text-xs uppercase tracking-widest hover:text-[#923468] transition-colors ${isScrolled || view === 'shop' ? 'text-[#573f4c]' : 'text-white'}`}>Gallery</button>
              <button onClick={() => setView('shop')} className={`text-xs uppercase tracking-widest hover:text-[#923468] transition-colors ${isScrolled || view === 'shop' ? 'text-[#573f4c]' : 'text-white'}`}>Shop</button>
            </div>
          </div>

          <h1 
            onClick={() => setView('home')}
            className={`font-['Playfair_Display'] text-2xl md:text-3xl tracking-wide cursor-pointer transition-colors duration-500 ${isScrolled || view === 'shop' ? 'text-[#573f4c]' : 'text-white'}`}
          >
            Ambience Garden
          </h1>

          <div className="flex gap-6 items-center">
            <Search className={`w-5 h-5 cursor-pointer hover:text-[#923468] transition-colors ${isScrolled || view === 'shop' ? 'text-[#573f4c]' : 'text-white'}`} />
            <div className="relative cursor-pointer" onClick={() => setCartOpen(true)}>
              <ShoppingBag className={`w-5 h-5 hover:text-[#923468] transition-colors ${isScrolled || view === 'shop' ? 'text-[#573f4c]' : 'text-white'}`} />
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-[#923468] text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                  {cart.reduce((a,b) => a+b.qty, 0)}
                </span>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* --- PAGE CONTENT --- */}
      
      {view === 'home' && (
        <main className="relative">
          {/* HERO SECTION */}
          <div className="relative h-screen w-full overflow-hidden bg-[#573f4c]">
            {/* Parallax Background */}
            <motion.div style={{ y: y1 }} className="absolute inset-0">
              <img 
                src="https://images.unsplash.com/photo-1596525737525-4b1154371459?q=80&w=2664&auto=format&fit=crop" 
                className="w-full h-full object-cover opacity-60"
                alt="Atmospheric Garden"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-[#573f4c]/20" />
            </motion.div>

            {/* Hero Content */}
            <div className="relative z-10 h-full flex flex-col justify-center items-center text-center px-4">
              <motion.span 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.2 }}
                className="text-white/80 text-xs md:text-sm uppercase tracking-[0.3em] mb-6 font-['Lato']"
              >
                Est. 2024
              </motion.span>
              <motion.h2 
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut", delay: 0.4 }}
                className="font-['Playfair_Display'] text-5xl md:text-7xl lg:text-9xl text-white font-thin tracking-wide mb-8 leading-tight"
              >
                Cultivate <br/><span className="italic">Serenity</span>
              </motion.h2>
              <motion.button 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1, delay: 0.8 }}
                onClick={() => setView('shop')}
                className="group flex items-center gap-4 text-white hover:text-[#d278af] transition-all duration-300"
              >
                <span className="uppercase tracking-widest text-sm font-['Lato']">Enter The Garden</span>
                <ArrowRight className="group-hover:translate-x-2 transition-transform duration-300" />
              </motion.button>
            </div>
          </div>

          {/* EDITORIAL / MASONRY PREVIEW */}
          <section className="py-32 px-6 md:px-12 max-w-[1600px] mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-32">
              <div className="max-w-xl">
                <h3 className="font-['Playfair_Display'] text-4xl text-[#573f4c] mb-6">Design is not just what it looks like. It's how it feels.</h3>
                <p className="font-['Lato'] text-[#573f4c]/70 leading-relaxed font-light">
                  Our collection serves as a bridge between nature and interior architecture. We curate species that breathe life into minimal spaces, offering textures that invite touch and colors that soothe the mind.
                </p>
              </div>
              <div className="h-[400px] bg-[#e3c3d0]/20 flex items-center justify-center overflow-hidden">
                 <img src="https://images.unsplash.com/photo-1490750967868-69c2f016758d?q=80&w=2070&auto=format&fit=crop" className="w-full h-full object-cover grayscale hover:grayscale-0 transition duration-700" alt="Detail" />
              </div>
            </div>
          </section>
        </main>
      )}

      {view === 'shop' && (
        <motion.main 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="pt-32 pb-24 px-6 md:px-12 max-w-[1800px] mx-auto min-h-screen"
        >
          {/* SHOP HEADER */}
          <div className="mb-16 text-center">
            <h2 className="font-['Playfair_Display'] text-4xl md:text-5xl text-[#573f4c] mb-4">The Collection</h2>
            <div className="w-24 h-[1px] bg-[#923468] mx-auto" />
          </div>

          <div className="flex flex-col md:flex-row gap-12">
            {/* SIDEBAR FILTER */}
            <aside className="w-full md:w-64 flex-shrink-0 sticky top-32 self-start">
              <div className="flex items-center gap-2 mb-8 text-[#573f4c]/40 uppercase tracking-widest text-xs font-bold">
                <Filter size={14} /> Filter
              </div>
              <ul className="space-y-4">
                {CATEGORIES.map(cat => (
                  <li key={cat}>
                    <button 
                      onClick={() => setActiveCategory(cat)}
                      className={`text-lg transition-all duration-300 ${
                        activeCategory === cat 
                          ? "font-['Playfair_Display'] italic text-[#923468] translate-x-2 text-2xl" 
                          : "font-['Lato'] font-light text-[#573f4c]/60 hover:text-[#573f4c]"
                      }`}
                    >
                      {cat}
                    </button>
                  </li>
                ))}
              </ul>
              
              {/* Search Input Stylization */}
              <div className="mt-16 group">
                <label className="text-xs uppercase tracking-widest text-[#573f4c]/40 mb-2 block">Search</label>
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="Type to search..." 
                    className="w-full bg-transparent border-b border-[#e3c3d0] py-2 text-[#573f4c] font-['Playfair_Display'] focus:outline-none focus:border-[#923468] transition-colors placeholder:text-[#573f4c]/20"
                  />
                  <Search className="absolute right-0 top-2 text-[#573f4c]/40 w-4 h-4" />
                </div>
              </div>
            </aside>

            {/* PRODUCT GRID */}
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
              {filteredProducts.map(product => (
                <ProductCard key={product.id} product={product} onAdd={addToCart} />
              ))}
            </div>
          </div>
        </motion.main>
      )}

      {/* --- FOOTER --- */}
      <footer className="bg-[#573f4c] text-white py-24 px-6 md:px-12 border-t border-white/5">
        <div className="max-w-[1600px] mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-1">
            <h4 className="font-['Playfair_Display'] text-2xl mb-6">Ambience Garden</h4>
            <p className="font-['Lato'] text-white/50 font-light leading-relaxed">
              Curating silence and beauty through botanical design. 
            </p>
          </div>
          <div>
            <h5 className="font-['Lato'] text-xs uppercase tracking-widest text-white/40 mb-6">Shop</h5>
            <ul className="space-y-4 font-['Lato'] font-light text-white/80">
              <li className="hover:text-[#d278af] cursor-pointer transition">Fresh Flowers</li>
              <li className="hover:text-[#d278af] cursor-pointer transition">Dried Bundles</li>
              <li className="hover:text-[#d278af] cursor-pointer transition">Ceramics</li>
              <li className="hover:text-[#d278af] cursor-pointer transition">Wholesale</li>
            </ul>
          </div>
          <div>
            <h5 className="font-['Lato'] text-xs uppercase tracking-widest text-white/40 mb-6">Studio</h5>
            <ul className="space-y-4 font-['Lato'] font-light text-white/80">
              <li className="hover:text-[#d278af] cursor-pointer transition">About Us</li>
              <li className="hover:text-[#d278af] cursor-pointer transition">Journal</li>
              <li className="hover:text-[#d278af] cursor-pointer transition">Contact</li>
            </ul>
          </div>
          <div>
            <h5 className="font-['Lato'] text-xs uppercase tracking-widest text-white/40 mb-6">Newsletter</h5>
            <div className="flex border-b border-white/20 pb-2">
              <input 
                type="email" 
                placeholder="Email Address" 
                className="bg-transparent border-none outline-none text-white w-full font-['Lato'] font-light placeholder:text-white/20"
              />
              <button className="text-white/60 hover:text-white uppercase text-xs tracking-widest">Join</button>
            </div>
          </div>
        </div>
        <div className="max-w-[1600px] mx-auto mt-24 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between text-white/30 text-xs font-['Lato'] uppercase tracking-widest">
          <span>© 2024 Ambience Garden.</span>
          <div className="flex gap-6 mt-4 md:mt-0">
            <span>Privacy</span>
            <span>Terms</span>
          </div>
        </div>
      </footer>

      <CartDrawer 
        isOpen={cartOpen} 
        onClose={() => setCartOpen(false)} 
        cart={cart} 
        updateQuantity={updateQuantity}
      />
    </div>
  );
}
