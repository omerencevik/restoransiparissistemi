/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, FormEvent } from 'react';
import { INITIAL_MENU } from './data';
import { Table, CartItem, MenuItem, OrderHistoryItem } from './types';
import { 
  Utensils, 
  Coffee, 
  Receipt, 
  Check, 
  Trash2, 
  Plus, 
  Minus, 
  Search, 
  DollarSign, 
  ArrowRightLeft,
  ChevronRight, 
  Sparkles,
  RefreshCw,
  Clock,
  Briefcase,
  Layers,
  CheckCircle2,
  UtensilsCrossed,
  X,
  CreditCard,
  Banknote,
  Percent,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  User 
} from 'firebase/auth';
import { auth } from './firebase';

export default function App() {
  // Firebase Auth states
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authActionLoading, setAuthActionLoading] = useState(false);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Auth handlers
  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      setAuthError('Lütfen e-posta ve şifre alanlarını doldurun.');
      return;
    }
    setAuthActionLoading(true);
    setAuthError(null);
    try {
      await signInWithEmailAndPassword(auth, loginEmail, loginPassword);
      showToast('Başarıyla giriş yapıldı!');
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setAuthError('Hatalı e-posta veya şifre.');
      } else if (err.code === 'auth/invalid-email') {
        setAuthError('Geçersiz bir e-posta adresi girdiniz.');
      } else {
        setAuthError('Giriş başarısız: ' + (err.message || 'Bilinmeyen hata'));
      }
    } finally {
      setAuthActionLoading(false);
    }
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      setAuthError('Lütfen e-posta ve şifre alanlarını doldurun.');
      return;
    }
    if (loginPassword.length < 6) {
      setAuthError('Şifre en az 6 karakter olmalıdır.');
      return;
    }
    setAuthActionLoading(true);
    setAuthError(null);
    try {
      await createUserWithEmailAndPassword(auth, loginEmail, loginPassword);
      showToast('Kullanıcı hesabı başarıyla oluşturuldu!');
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/email-already-in-use') {
        setAuthError('Bu e-posta adresi zaten kullanılıyor.');
      } else if (err.code === 'auth/invalid-email') {
        setAuthError('Geçersiz bir e-posta adresi girdiniz.');
      } else if (err.code === 'auth/weak-password') {
        setAuthError('Şifre en az 6 karakter olmalıdır.');
      } else {
        setAuthError('Kayıt başarısız: ' + (err.message || 'Bilinmeyen hata'));
      }
    } finally {
      setAuthActionLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      showToast('Oturum kapatıldı.');
    } catch (err) {
      console.error(err);
      showToast('Çıkış yapılırken bir hata oluştu.');
    }
  };

  // 1. Core state
  const [tables, setTables] = useState<Table[]>(() => {
    const saved = localStorage.getItem('restoran_masalar');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback to initial
      }
    }
    return Array.from({ length: 20 }, (_, i) => ({
      id: i + 1,
      orders: [],
      status: 'bos',
    }));
  });

  const [selectedTableId, setSelectedTableId] = useState<number | null>(1); // Default to table 1 to make it intuitive
  const [history, setHistory] = useState<OrderHistoryItem[]>(() => {
    const saved = localStorage.getItem('restoran_gecmis');
    return saved ? JSON.parse(saved) : [];
  });

  // UI Filter States
  const [tableFilter, setTableFilter] = useState<'hepsi' | 'dolu' | 'bos'>('hepsi');
  const [tableSearch, setTableSearch] = useState('');
  
  const [menuSearch, setMenuSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'hepsi' | 'yiyecek' | 'icecek'>('hepsi');
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('Hepsi');

  // Order adjustments
  const [discountPercent, setDiscountPercent] = useState<number>(0); // 0%, 10%, 20%, 100% (ikram)
  const [transferTargetId, setTransferTargetId] = useState<number | ''>('');
  const [isTransferring, setIsTransferring] = useState(false);

  // Modals state
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [lastReceipt, setLastReceipt] = useState<OrderHistoryItem | null>(null);
  
  // Quick notice messages
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // 2. Persistance Sync
  useEffect(() => {
    localStorage.setItem('restoran_masalar', JSON.stringify(tables));
  }, [tables]);

  useEffect(() => {
    localStorage.setItem('restoran_gecmis', JSON.stringify(history));
  }, [history]);

  // Toast auto-hide
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const showToast = (message: string) => {
    setToastMessage(message);
  };

  // 3. Helper calculations
  const selectedTable = useMemo(() => {
    return tables.find(t => t.id === selectedTableId) || null;
  }, [tables, selectedTableId]);

  // Cart total for selected table
  const selectedTableTotal = useMemo(() => {
    if (!selectedTable) return 0;
    return selectedTable.orders.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0);
  }, [selectedTable]);

  // Dynamic KDV (VAT %10)
  const selectedTableKDV = useMemo(() => {
    return selectedTableTotal * 0.10;
  }, [selectedTableTotal]);

  const selectedTableSubtotal = useMemo(() => {
    return selectedTableTotal - selectedTableKDV;
  }, [selectedTableTotal, selectedTableKDV]);

  const selectedTableDiscountAmount = useMemo(() => {
    return (selectedTableTotal * discountPercent) / 100;
  }, [selectedTableTotal, discountPercent]);

  const selectedTableGrandTotal = useMemo(() => {
    return Math.max(0, selectedTableTotal - selectedTableDiscountAmount);
  }, [selectedTableTotal, selectedTableDiscountAmount]);

  // Total earnings (historical totals)
  const totalEarnings = useMemo(() => {
    return history.reduce((sum, item) => sum + item.total, 0);
  }, [history]);

  // Active credit balance sitting on active tables currently
  const totalOnTables = useMemo(() => {
    return tables.reduce((sum, table) => {
      const tableTotal = table.orders.reduce((tSum, item) => tSum + (item.menuItem.price * item.quantity), 0);
      return sum + tableTotal;
    }, 0);
  }, [tables]);

  // Count occupied tables
  const occupiedTablesCount = useMemo(() => {
    return tables.filter(t => t.status === 'dolu').length;
  }, [tables]);

  // List of subcategories based on current category selection
  const subCategories = useMemo(() => {
    const list = new Set<string>();
    INITIAL_MENU.forEach(item => {
      if (selectedCategory === 'hepsi' || item.category === selectedCategory) {
        list.add(item.subCategory);
      }
    });
    return ['Hepsi', ...Array.from(list)];
  }, [selectedCategory]);

  // Handle category changes to reset subcategory
  const handleCategoryChange = (cat: 'hepsi' | 'yiyecek' | 'icecek') => {
    setSelectedCategory(cat);
    setSelectedSubCategory('Hepsi');
  };

  // Filtered menu items
  const filteredMenuItems = useMemo(() => {
    return INITIAL_MENU.filter(item => {
      // Category filter
      if (selectedCategory !== 'hepsi' && item.category !== selectedCategory) return false;
      // Subcategory filter
      if (selectedSubCategory !== 'Hepsi' && item.subCategory !== selectedSubCategory) return false;
      // Search query
      if (menuSearch && !item.name.toLowerCase().includes(menuSearch.toLowerCase()) && !item.subCategory.toLowerCase().includes(menuSearch.toLowerCase())) return false;
      return true;
    });
  }, [selectedCategory, selectedSubCategory, menuSearch]);

  // Filtered tables list
  const filteredTables = useMemo(() => {
    return tables.filter(table => {
      // Filter status
      if (tableFilter === 'dolu' && table.status !== 'dolu') return false;
      if (tableFilter === 'bos' && table.status !== 'bos') return false;
      // Search term
      if (tableSearch) {
        const term = tableSearch.toLowerCase();
        const matchesMasa = `masa ${table.id}`.includes(term) || `${table.id}` === term;
        const matchesFood = table.orders.some(o => o.menuItem.name.toLowerCase().includes(term));
        return matchesMasa || matchesFood;
      }
      return true;
    });
  }, [tables, tableFilter, tableSearch]);

  // 4. Cart Core Actions
  const addToTable = (tableId: number, menuItem: MenuItem) => {
    setTables(prevTables => prevTables.map(table => {
      if (table.id !== tableId) return table;

      const existingIndex = table.orders.findIndex(item => item.menuItem.id === menuItem.id);
      let updatedOrders = [...table.orders];

      if (existingIndex > -1) {
        updatedOrders[existingIndex] = {
          ...updatedOrders[existingIndex],
          quantity: updatedOrders[existingIndex].quantity + 1
        };
      } else {
        updatedOrders.push({ menuItem, quantity: 1 });
      }

      return {
        ...table,
        orders: updatedOrders,
        status: 'dolu',
        lastUpdated: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
      };
    }));

    showToast(`"${menuItem.name}" Masa ${tableId}'ye eklendi.`);
  };

  const updateQuantity = (tableId: number, itemId: string, amount: number) => {
    setTables(prevTables => prevTables.map(table => {
      if (table.id !== tableId) return table;

      const updatedOrders = table.orders.map(item => {
        if (item.menuItem.id === itemId) {
          const newQty = item.quantity + amount;
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        }
        return item;
      }).filter(Boolean) as CartItem[];

      return {
        ...table,
        orders: updatedOrders,
        status: updatedOrders.length > 0 ? 'dolu' : 'bos',
        lastUpdated: updatedOrders.length > 0
          ? new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
          : undefined
      };
    }));
  };

  const removeItem = (tableId: number, itemId: string, itemName: string) => {
    setTables(prevTables => prevTables.map(table => {
      if (table.id !== tableId) return table;

      const updatedOrders = table.orders.filter(item => item.menuItem.id !== itemId);
      return {
        ...table,
        orders: updatedOrders,
        status: updatedOrders.length > 0 ? 'dolu' : 'bos',
        lastUpdated: updatedOrders.length > 0
          ? new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
          : undefined
      };
    }));
    showToast(`"${itemName}" kaldırıldı.`);
  };

  // Clear selections
  const clearCurrentOrders = (tableId: number) => {
    if (window.confirm(`Masa ${tableId} siparişlerini sıfırlamak (iptal etmek) istediğinize emin misiniz?`)) {
      setTables(prevTables => prevTables.map(t => {
        if (t.id !== tableId) return t;
        return {
          ...t,
          orders: [],
          status: 'bos',
          lastUpdated: undefined
        };
      }));
      setDiscountPercent(0);
      showToast(`Masa ${tableId} siparişleri iptal edildi.`);
    }
  };

  // Table transfer
  const handleTransfer = () => {
    if (!selectedTableId || transferTargetId === '') return;
    const targetId = Number(transferTargetId);
    
    if (targetId === selectedTableId) {
      alert('Aynı masaya aktarım yapılamaz.');
      return;
    }

    const sourceTable = tables.find(t => t.id === selectedTableId);
    if (!sourceTable || sourceTable.orders.length === 0) {
      alert('Aktarılacak sipariş bulunamadı.');
      return;
    }

    setTables(prevTables => {
      const srcOrders = prevTables.find(t => t.id === selectedTableId)?.orders || [];
      
      return prevTables.map(table => {
        // Clear source table
        if (table.id === selectedTableId) {
          return {
            ...table,
            orders: [],
            status: 'bos',
            lastUpdated: undefined
          };
        }
        
        // Merge into target table
        if (table.id === targetId) {
          let mergedOrders = [...table.orders];
          srcOrders.forEach(srcItem => {
            const existIdx = mergedOrders.findIndex(item => item.menuItem.id === srcItem.menuItem.id);
            if (existIdx > -1) {
              mergedOrders[existIdx] = {
                ...mergedOrders[existIdx],
                quantity: mergedOrders[existIdx].quantity + srcItem.quantity
              };
            } else {
              mergedOrders.push({ ...srcItem });
            }
          });
          
          return {
            ...table,
            orders: mergedOrders,
            status: 'dolu',
            lastUpdated: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
          };
        }
        
        return table;
      });
    });

    showToast(`Masa ${selectedTableId} siparişleri Masa ${targetId}'ye aktarıldı.`);
    setSelectedTableId(targetId);
    setTransferTargetId('');
    setIsTransferring(false);
  };

  // Checkout and checkout popup
  const handleCheckout = (paymentMethod: 'Nakit' | 'Kredi Kartı') => {
    if (!selectedTable || selectedTable.orders.length === 0) return;

    const subTotal = selectedTable.orders.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0);
    const discountAmt = (subTotal * discountPercent) / 100;
    const total = subTotal - discountAmt;

    const historyItem: OrderHistoryItem = {
      id: `REC-${Date.now().toString().slice(-6)}`,
      tableId: selectedTable.id,
      items: selectedTable.orders.map(item => ({
        name: item.menuItem.name,
        quantity: item.quantity,
        price: item.menuItem.price
      })),
      total: total,
      timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) + ' ' + new Date().toLocaleDateString('tr-TR'),
      paymentMethod
    };

    // Save historically
    setHistory(prev => [historyItem, ...prev]);
    setLastReceipt(historyItem);
    setShowReceiptModal(true);

    // Reset table order state
    setTables(prevTables => prevTables.map(t => {
      if (t.id !== selectedTable.id) return t;
      return {
        ...t,
        orders: [],
        status: 'bos',
        lastUpdated: undefined
      };
    }));

    setDiscountPercent(0);
    showToast(`Masa ${selectedTable.id} hesabı kapatıldı (${paymentMethod}).`);
  };

  // Reset entire workflow for demo
  const resetAllData = () => {
    if (window.confirm('Tüm masaları ve günlük satış geçmişini sıfırlamak istiyor musunuz? Bu işlem geri alınamaz.')) {
      setTables(Array.from({ length: 20 }, (_, i) => ({
        id: i + 1,
        orders: [],
        status: 'bos',
      })));
      setHistory([]);
      setSelectedTableId(1);
      setDiscountPercent(0);
      showToast('Sistem başarıyla sıfırlandı.');
    }
  };

  // Quick helper to fill some tables with mock starting demo data easily
  const generateDemoClients = () => {
    setTables(prev => {
      return prev.map(t => {
        if (t.id === 3) {
          return {
            id: 3,
            status: 'dolu',
            lastUpdated: '12:45',
            orders: [
              { menuItem: INITIAL_MENU[2], quantity: 2 }, // Adana Kebap
              { menuItem: INITIAL_MENU[12], quantity: 2 }, // Süzme Ayran
              { menuItem: INITIAL_MENU[0], quantity: 1 } // Mercimek
            ]
          };
        }
        if (t.id === 8) {
          return {
            id: 8,
            status: 'dolu',
            lastUpdated: '13:10',
            orders: [
              { menuItem: INITIAL_MENU[8], quantity: 1 }, // Special Burger
              { menuItem: INITIAL_MENU[13], quantity: 1 } // Ice Cola
            ]
          };
        }
        if (t.id === 15) {
          return {
            id: 15,
            status: 'dolu',
            lastUpdated: '13:05',
            orders: [
              { menuItem: INITIAL_MENU[7], quantity: 2 }, // Karışık Pide
              { menuItem: INITIAL_MENU[17], quantity: 4 } // Taze demleme çay
            ]
          };
        }
        return t;
      });
    });
    showToast('Örnek masalar oluşturuldu!');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#f5f5f0] text-[#2c2c24] flex flex-col items-center justify-center p-6">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
          className="w-12 h-12 border-4 border-[#e5e5dc] border-t-[#5a5a40] rounded-full mb-4" 
        />
        <h2 className="font-serif italic text-lg text-[#5a5a40] font-bold">ASLAN SARAY MUTFAĞI</h2>
        <p className="text-xs text-[#8a8a78] font-semibold tracking-widest uppercase mt-1">Oturum kontrol ediliyor...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#f5f5f0] text-[#2c2c24] font-sans flex flex-col items-center justify-center p-4 selection:bg-[#e5e5dc] selection:text-[#5a5a40]">
        
        {/* Toast Notice Inside Login */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div 
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-[#2c2c24] text-[#f5f5f0] px-5 py-3 rounded-full text-sm font-medium shadow-xl flex items-center gap-2 border border-[#e5e5dc]/20"
            >
              <div className="w-2 h-2 rounded-full bg-[#d6d6c2] animate-pulse" />
              <span>{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-white rounded-3xl border border-[#e5e5dc] shadow-xl p-8 flex flex-col"
        >
          {/* Logo Brand */}
          <div className="flex flex-col items-center gap-3 text-center mb-8">
            <div className="w-14 h-14 bg-[#5a5a40] rounded-2xl flex items-center justify-center text-white shadow-lg shadow-[#5a5a40]/10">
              <UtensilsCrossed className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-serif italic text-[#5a5a40] font-bold tracking-tight">
                ASLAN SARAY MUTFAĞI
              </h1>
              <p className="text-xs text-[#8a8a78] font-bold uppercase tracking-widest mt-1">
                Sipariş & Kasa Otomasyon Sistemi
              </p>
            </div>
          </div>

          {/* Tab Selection */}
          <div className="grid grid-cols-2 bg-[#f5f5f0] p-1 rounded-2xl mb-6 border border-[#e5e5dc]/40">
            <button
              onClick={() => {
                setIsRegistering(false);
                setAuthError(null);
              }}
              className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                !isRegistering 
                  ? 'bg-white text-[#2c2c24] shadow-xs' 
                  : 'text-[#8a8a78] hover:text-[#2c2c24]'
              }`}
            >
              Giriş Yap
            </button>
            <button
              onClick={() => {
                setIsRegistering(true);
                setAuthError(null);
              }}
              className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                isRegistering 
                  ? 'bg-white text-[#2c2c24] shadow-xs' 
                  : 'text-[#8a8a78] hover:text-[#2c2c24]'
              }`}
            >
              Kayıt Ol
            </button>
          </div>

          {/* Form */}
          <form onSubmit={isRegistering ? handleRegister : handleLogin} className="space-y-4">
            
            {authError && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-rose-50 text-rose-700 p-3.5 rounded-xl text-xs font-medium flex items-start gap-2.5 border border-rose-100"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{authError}</span>
              </motion.div>
            )}

            <div>
              <label className="block text-[10px] font-bold text-[#8a8a78] tracking-widest uppercase mb-1.5 pl-1">
                E-POSTA ADRESİ
              </label>
              <input
                type="email"
                required
                placeholder="Örn: personel@aslansaraymutfagi.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full px-4 py-2.5 text-sm bg-white border border-[#e5e5dc] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#5a5a40]/20 focus:border-[#5a5a40] transition-colors font-medium placeholder-[#8a8a78] text-[#2c2c24]"
                id="input_auth_email"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#8a8a78] tracking-widest uppercase mb-1.5 pl-1">
                ŞİFRE
              </label>
              <input
                type="password"
                required
                placeholder="••••••"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full px-4 py-2.5 text-sm bg-white border border-[#e5e5dc] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#5a5a40]/20 focus:border-[#5a5a40] transition-colors font-medium placeholder-[#8a8a78] text-[#2c2c24]"
                id="input_auth_password"
              />
            </div>

            <button
              type="submit"
              disabled={authActionLoading}
              className="w-full bg-[#5a5a40] hover:bg-[#5a5a40]/90 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-xs cursor-pointer flex items-center justify-center gap-2 text-sm disabled:opacity-75 mt-6"
              id="btn_auth_submit"
            >
              {authActionLoading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : null}
              <span>{isRegistering ? 'Hesap Oluştur' : 'Oturum Aç'}</span>
            </button>
          </form>

          {/* Quick Info footer inside card */}
          <div className="mt-8 pt-6 border-t border-[#e5e5dc]/60 text-center">
            <p className="text-[10px] text-[#8a8a78] font-bold uppercase tracking-wider">
              Anında Erişim • Kurumsal POS Otomasyonu
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f5f0] text-[#2c2c24] font-sans flex flex-col selection:bg-[#e5e5dc] selection:text-[#5a5a40]">
      
      {/* Dynamic Toast Notice */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-[#2c2c24] text-[#f5f5f0] px-5 py-3 rounded-full text-sm font-medium shadow-xl flex items-center gap-2 border border-[#e5e5dc]/20"
          >
            <div className="w-2 h-2 rounded-full bg-[#d6d6c2] animate-pulse" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* POS Topbar Header */}
      <header className="bg-white border-b border-[#e5e5dc] sticky top-0 z-40 shadow-xs" id="pos_header">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Brand Identity */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#5a5a40] rounded-xl flex items-center justify-center text-white shadow-md shadow-[#5a5a40]/20">
              <UtensilsCrossed className="w-5.5 h-5.5" />
            </div>
            <div>
              <h1 className="text-xl font-serif italic text-[#5a5a40] font-bold flex items-center gap-2 tracking-tight">
                ASLAN SARAY MUTFAĞI
                <span className="text-[10px] bg-[#d6d6c2] text-[#5a5a40] font-sans font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">POS</span>
              </h1>
              <p className="text-xs text-[#8a8a78] font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#5a5a40]" />
                Masalar Sipariş & Kasa Otomasyonu
              </p>
            </div>
          </div>

          {/* Real-time Counter Stats */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-4 text-xs">
            
            {/* Occupancy Indicator Badge */}
            <div className="bg-[#fcfbf9] hover:bg-[#f5f5f0] transition-colors border border-[#e5e5dc] rounded-xl px-3.5 py-2 flex items-center gap-3">
              <div className="flex -space-x-1 items-center">
                <span className="w-2.5 h-2.5 rounded-full bg-[#5a5a40] border border-white" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#d6d6c2] border border-white" />
              </div>
              <div>
                <div className="font-bold text-[#2c2c24]">
                  {occupiedTablesCount} / 20 Masa Dolu
                </div>
                <div className="text-[10px] text-[#8a8a78] font-semibold">
                  Doluluk Oranı: %{Math.round((occupiedTablesCount / 20) * 100)}
                </div>
              </div>
            </div>

            {/* Total Balance Inside Tables */}
            <div className="bg-white border border-[#e5e5dc] rounded-xl px-3.5 py-2 flex items-center gap-2.5">
              <div className="p-1 bg-[#f5f5f0] text-[#5a5a40] rounded-lg border border-[#e5e5dc]/30">
                <Receipt className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold tracking-widest text-[#8a8a78]">Açık Masalar</p>
                <p className="font-mono font-bold text-sm text-[#5a5a40]">{totalOnTables.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} TL</p>
              </div>
            </div>

            {/* Total Cleared Earnings Counter */}
            <div className="bg-[#fcfbf9] border border-[#d6d6c2] rounded-xl px-3.5 py-2 flex items-center gap-2.5">
              <div className="p-1 bg-[#d6d6c2]/40 text-[#5a5a40] rounded-lg">
                <DollarSign className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold tracking-widest text-[#8a8a78]">Toplam Ciro (Kasa)</p>
                <p className="font-mono font-bold text-sm text-[#2c2c24]">{totalEarnings.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} TL</p>
              </div>
            </div>

            {/* Actions for demo management */}
            <div className="flex items-center gap-1">
              {history.length === 0 && occupiedTablesCount === 0 && (
                <button 
                  onClick={generateDemoClients}
                  className="bg-white text-[#5a5a40] hover:bg-[#f5f5f0] active:bg-[#e5e5dc] px-3.5 py-2 rounded-xl border border-[#e5e5dc] font-bold tracking-tight transition-all flex items-center gap-1.5 cursor-pointer text-xs"
                  title="Test veya demo için hazır dolu masalar oluşturur."
                  id="btn_demo_masalar"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#5a5a40]" />
                  Örnek Ekle
                </button>
              )}
              <button 
                onClick={resetAllData}
                className="bg-white text-[#8a8a78] hover:text-rose-700 hover:bg-rose-50 active:bg-rose-100 p-2.5 rounded-xl border border-[#e5e5dc] transition-all cursor-pointer"
                title="Tüm verileri silip günü sıfırlar."
                id="btn_system_reset"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              
              <div className="h-6 w-[1px] bg-[#e5e5dc] mx-1" />
              <div className="flex items-center gap-2 pl-2.5 bg-[#fcfbf9] border border-[#e5e5dc] rounded-xl pr-1.5 py-1.5 shadow-2xs">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[11px] font-bold text-[#5a5a40] max-w-[130px] truncate font-sans" title={user?.email || ''}>
                  {user?.email}
                </span>
                <button
                  onClick={handleLogout}
                  className="bg-[#2c2c24] hover:bg-rose-700 text-white font-extrabold px-2.5 py-1.5 rounded-lg text-[10px] uppercase tracking-wider transition-all cursor-pointer shadow-xs font-sans"
                  id="btn_logout"
                >
                  Çıkış
                </button>
              </div>
            </div>

          </div>
        </div>
      </header>

      {/* Main Multi-Column Content Workspace */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col lg:flex-row gap-5 overflow-hidden">
        
        {/* ========================================================
            COLUMN 1: Table Grid Tracker Panel (Left)
            ======================================================== */}
        <section className="w-full lg:w-[30%] flex flex-col gap-4" id="section_tables_column">
          <div className="bg-white rounded-3xl border border-[#e5e5dc] p-5 shadow-sm flex flex-col gap-4 flex-1">
            
            {/* Header & stats */}
            <div className="flex items-center justify-between border-b border-[#e5e5dc]/60 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#f5f5f0] text-[#5a5a40] flex items-center justify-center border border-[#e5e5dc]/40">
                  <Layers className="w-4.5 h-4.5" />
                </div>
                <h2 className="font-serif italic text-lg text-[#5a5a40] font-bold">SALON MASALARI</h2>
              </div>
              <span className="text-xs bg-[#d6d6c2] text-[#5a5a40] font-extrabold font-mono px-2 py-0.5 rounded-md">
                20 MASA
              </span>
            </div>

            {/* Table status search */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#8a8a78]" />
              <input
                type="text"
                placeholder="Masa veya sipariş ara..."
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-sm bg-[#fbfbfa] border border-[#e5e5dc] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#5a5a40]/20 focus:border-[#5a5a40] transition-all font-medium placeholder-[#8a8a78] text-[#2c2c24]"
                id="input_search_table"
              />
            </div>

            {/* Quick Filters */}
            <div className="grid grid-cols-3 gap-1 p-1 bg-[#f5f5f0] rounded-xl">
              <button
                onClick={() => setTableFilter('hepsi')}
                className={`text-xs py-1.5 font-bold rounded-lg transition-all cursor-pointer ${
                  tableFilter === 'hepsi'
                    ? 'bg-white text-[#2c2c24] shadow-xs'
                    : 'text-[#8a8a78] hover:text-[#2c2c24]'
                }`}
                id="btn_table_filter_hepsi"
              >
                Hepsi
              </button>
              <button
                onClick={() => setTableFilter('dolu')}
                className={`text-xs py-1.5 font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  tableFilter === 'dolu'
                    ? 'bg-[#5a5a40] text-white shadow-xs'
                    : 'text-[#5a5a40] hover:bg-[#5a5a40]/5 font-semibold'
                }`}
                id="btn_table_filter_dolu"
              >
                <span className={`w-1.5 h-1.5 rounded-full ${tableFilter === 'dolu' ? 'bg-white' : 'bg-[#5a5a40]'} animate-pulse`} />
                Dolu
              </button>
              <button
                onClick={() => setTableFilter('bos')}
                className={`text-xs py-1.5 font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  tableFilter === 'bos'
                    ? 'bg-[#d6d6c2] text-[#5a5a40] shadow-xs'
                    : 'text-[#8a8a78] hover:bg-[#d6d6c2]/40 font-semibold'
                }`}
                id="btn_table_filter_bos"
              >
                <span className={`w-1.5 h-1.5 rounded-full ${tableFilter === 'bos' ? 'bg-white' : 'bg-[#d6d6c2]'}`} />
                Boş
              </button>
            </div>

            {/* Real Grid of 20 Tables */}
            <div className="flex-1 overflow-y-auto pr-0.5" style={{ maxHeight: 'calc(100vh - 350px)' }}>
              {filteredTables.length === 0 ? (
                <div className="py-12 text-center text-[#8a8a78]">
                  <AlertCircle className="w-8 h-8 mx-auto text-[#d6d6c2] mb-2" />
                  <p className="text-xs font-semibold">Aranan kriterde masa bulunamadı.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-2 gap-2.5">
                  {filteredTables.map((table) => {
                    const isSelected = selectedTableId === table.id;
                    const hasItems = table.orders.length > 0;
                    const tableTotal = table.orders.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0);

                    return (
                      <motion.button
                        key={table.id}
                        onClick={() => {
                          setSelectedTableId(table.id);
                          // reset isTransferring
                          setIsTransferring(false);
                        }}
                        whileActive={{ scale: 0.96 }}
                        className={`p-3.5 rounded-2xl border text-left relative flex flex-col justify-between transition-all duration-200 cursor-pointer h-[105px] overflow-hidden ${
                          isSelected
                            ? hasItems
                              ? 'bg-[#5a5a40] text-white border-2 border-[#5a5a40] ring-4 ring-[#5a5a40]/20 shadow-md shadow-[#5a5a40]/5'
                              : 'bg-[#fcfbf9] text-[#2c2c24] border-2 border-[#5a5a40] ring-4 ring-[#5a5a40]/10 shadow-md'
                            : hasItems
                              ? 'bg-[#5a5a40]/90 text-white/95 border-[#5a5a40]/20 hover:bg-[#5a5a40] shadow-sm'
                              : 'bg-white border-[#e5e5dc] hover:border-[#d6d6c2] hover:bg-[#fcfbf9]/50 text-[#8a8a78]'
                        }`}
                        id={`btn_table_card_${table.id}`}
                      >
                        {/* Upper line: number & indicator */}
                        <div className="flex items-start justify-between w-full">
                          <div>
                            <span className={`text-[10px] font-bold tracking-wider uppercase font-mono ${hasItems || (isSelected && hasItems) ? 'text-white/60' : 'text-[#8a8a78]'}`}>MASA</span>
                            <h3 className={`text-lg font-bold font-mono tracking-tight -mt-1 ${hasItems || (isSelected && hasItems) ? 'text-white' : 'text-[#2c2c24]'}`}>
                              {table.id < 10 ? `0${table.id}` : table.id}
                            </h3>
                          </div>
                          
                          {/* Pulsing indicator of occupied vs spare */}
                          {hasItems ? (
                            <span className="flex h-2.5 w-2.5 relative">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white/20 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white"></span>
                            </span>
                          ) : (
                            <span className="h-2.5 w-2.5 rounded-full bg-[#d6d6c2]"></span>
                          )}
                        </div>

                        {/* Lower line: Cart Total showing directly on top of table */}
                        <div className="w-full mt-2 self-end">
                          {hasItems ? (
                            <div>
                              <p className={`text-[10px] font-medium tracking-tight truncate ${hasItems ? 'text-white/70' : 'text-[#8a8a78]'}`}>
                                {table.orders.length} çeşit • {table.lastUpdated}
                              </p>
                              {/* Sepet tutarı gösterim alanı */}
                              <p className="font-mono text-xs font-black text-white bg-black/15 px-2 py-0.5 rounded-md inline-block mt-0.5">
                                {tableTotal.toLocaleString('tr-TR')} TL
                              </p>
                            </div>
                          ) : (
                            <span className="text-xs text-[#8a8a78] font-medium italic block pb-0.5">
                              {isSelected ? 'Seçili' : 'Boş Masa'}
                            </span>
                          )}
                        </div>

                        {/* Subtle decorative background ring for active table */}
                        {isSelected && (
                          <div className="absolute -right-3 -bottom-3 w-10 h-10 rounded-full border-4 border-[#5a5a40]/10" />
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Quick Helper Tip */}
            <div className="bg-[#fcfbf9] border border-[#e5e5dc] rounded-xl p-3 flex gap-2">
              <Clock className="w-4.5 h-4.5 text-[#5a5a40] shrink-0 mt-0.5" />
              <div className="text-[11px] text-[#8a8a78] leading-relaxed">
                Herhangi masayı seçtikten sonra, ortadaki leziz menüden yiyecek ve içecekleri saniyeler içinde ekleyebilirsiniz.
              </div>
            </div>

          </div>
        </section>

        {/* ========================================================
            COLUMN 2: Restaurant Menu Grid Component (Middle)
            ======================================================== */}
        <section className="w-full lg:w-[45%] flex flex-col gap-4" id="section_menu_column">
          <div className="bg-white rounded-3xl border border-[#e5e5dc] p-5 shadow-sm flex flex-col gap-4 flex-1">
            
            {/* Title & Search bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#e5e5dc]/60 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#f5f5f0] text-[#5a5a40] flex items-center justify-center border border-[#e5e5dc]/40">
                  <Utensils className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h2 className="font-serif italic text-lg text-[#5a5a40] font-bold leading-none">RESTORAN MENÜSÜ</h2>
                  <span className="text-[10px] text-[#8a8a78] font-semibold tracking-wide">Yiyecek ve içecek listesi</span>
                </div>
              </div>
              
              {/* Menu Search */}
              <div className="relative w-full sm:w-48">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#8a8a78]" />
                <input
                  type="text"
                  placeholder="Yemek veya kategori ara..."
                  value={menuSearch}
                  onChange={(e) => setMenuSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#fbfbfa] border border-[#e5e5dc] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#5a5a40]/20 focus:border-[#5a5a40] transition-all font-medium placeholder-[#8a8a78] text-[#2c2c24]"
                  id="input_search_menu"
                />
              </div>
            </div>

            {/* Main Category Filter Selectors */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleCategoryChange('hepsi')}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
                  selectedCategory === 'hepsi'
                    ? 'bg-[#5a5a40] text-white shadow-md'
                    : 'bg-[#f5f5f0] text-[#5a5a40] hover:bg-[#e5e5dc]'
                }`}
                id="btn_menu_category_hepsi"
              >
                Tümü
              </button>
              <button
                onClick={() => handleCategoryChange('yiyecek')}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
                  selectedCategory === 'yiyecek'
                    ? 'bg-[#5a5a40] text-white shadow-md'
                    : 'bg-[#f5f5f0] text-[#5a5a40] hover:bg-[#e5e5dc]'
                }`}
                id="btn_menu_category_yiyecek"
              >
                <Utensils className="w-3.5 h-3.5" />
                Yiyecekler
              </button>
              <button
                onClick={() => handleCategoryChange('icecek')}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
                  selectedCategory === 'icecek'
                    ? 'bg-[#5a5a40] text-white shadow-md'
                    : 'bg-[#f5f5f0] text-[#5a5a40] hover:bg-[#e5e5dc]'
                }`}
                id="btn_menu_category_icecek"
              >
                <Coffee className="w-3.5 h-3.5" />
                İçecekler
              </button>
            </div>

            {/* Sub-Category Pill Selector Column */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mt-1 shrink-0 scrollbar-thin">
              {subCategories.map((sub, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedSubCategory(sub)}
                  className={`text-[11px] font-bold px-3 py-1.5 rounded-full whitespace-nowrap transition-all cursor-pointer border ${
                    selectedSubCategory === sub
                      ? 'bg-[#21211b] text-white border-[#21211b] shadow-xs'
                      : 'bg-white text-[#8a8a78] border-[#e5e5dc] hover:border-[#d6d6c2] hover:text-[#2c2c24]'
                  }`}
                  id={`btn_subcategory_pill_${i}`}
                >
                  {sub}
                </button>
              ))}
            </div>

            {/* Dishes and drinks display grid */}
            <div className="flex-1 overflow-y-auto pr-0.5" style={{ maxHeight: 'calc(100vh - 350px)' }}>
              {filteredMenuItems.length === 0 ? (
                <div className="py-20 text-center text-[#8a8a78]">
                  <UtensilsCrossed className="w-10 h-10 mx-auto text-[#d6d6c2] mb-2" />
                  <p className="text-sm font-semibold">Aradığınız kriterde lezzet bulunamadı.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-3">
                  {filteredMenuItems.map((item) => (
                    <motion.button
                      key={item.id}
                      onClick={() => {
                        if (!selectedTableId) {
                          alert('Lütfen sipariş eklemek için önce sol taraftan bir masa seçiniz.');
                          return;
                        }
                        addToTable(selectedTableId, item);
                      }}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      className="text-left bg-[#fcfbf9]/60 hover:bg-white p-3.5 rounded-2xl border border-[#e5e5dc] hover:shadow-md hover:border-[#d6d6c2] transition-all duration-200 flex items-start gap-3.5 relative overflow-hidden group cursor-pointer"
                      id={`btn_menu_item_add_${item.id}`}
                    >
                      {/* Big emoji emblem */}
                      <span className="w-12 h-12 bg-white rounded-xl border border-[#e5e5dc] flex items-center justify-center text-2xl shadow-sm tracking-normal shrink-0 group-hover:scale-110 transition-transform">
                        {item.emoji}
                      </span>

                      {/* Text descriptions */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1.5">
                          <h4 className="text-sm font-bold text-[#2c2c24] truncate tracking-tight">{item.name}</h4>
                          <span className="text-xs font-bold font-mono text-[#5a5a40] bg-white border border-[#e5e5dc] py-0.5 px-2 rounded-lg shrink-0">
                            {item.price} TL
                          </span>
                        </div>
                        <p className="text-[11px] text-[#8a8a78] font-medium line-clamp-2 leading-relaxed mt-1">
                          {item.description}
                        </p>
                        <span className="text-[9px] bg-[#f5f5f0] text-[#5a5a40] border border-[#e5e5dc]/30 font-extrabold px-1.5 py-0.5 rounded-md mt-1.5 inline-block uppercase font-mono tracking-wider">
                          {item.subCategory}
                        </span>
                      </div>

                      {/* Small hover quick add plus badge */}
                      <div className="absolute right-0.5 bottom-0.5 opacity-0 group-hover:opacity-100 transition-opacity bg-[#5a5a40] text-white rounded-tl-xl p-1.5 shadow-sm">
                        <Plus className="w-3.5 h-3.5" />
                      </div>
                    </motion.button>
                  ))}
                </div>
              )}
            </div>

          </div>
        </section>

        {/* ========================================================
            COLUMN 3: Table Cart Order Detail Summary (Right)
            ======================================================== */}
        <section className="w-full lg:w-[25%] flex flex-col gap-4" id="section_cart_column">
          <div className="bg-white rounded-3xl border border-[#e5e5dc] shadow-sm flex flex-col flex-1 h-full min-h-[500px]">
            
            {/* Active Table Title */}
            <div className="p-4 border-b border-[#e5e5dc] flex items-center justify-between bg-[#fcfbf9] rounded-t-3xl">
              <div className="flex items-center gap-2">
                <Receipt className="w-4.5 h-4.5 text-[#5a5a40]" />
                <div>
                  <h2 className="font-serif italic text-lg text-[#5a5a40] font-bold leading-none">
                    {selectedTableId ? `Masa ${selectedTableId < 10 ? `0${selectedTableId}` : selectedTableId}` : 'Masa Seçilmedi'}
                  </h2>
                  <span className="text-[10px] text-[#8a8a78] font-bold tracking-widest uppercase">Aktif Sipariş Fişi</span>
                </div>
              </div>
              
              {selectedTable && selectedTable.orders.length > 0 && (
                <button
                  onClick={() => clearCurrentOrders(selectedTable.id)}
                  className="text-[11px] font-bold text-rose-600 bg-rose-50 hover:bg-rose-100/80 px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer font-sans block shadow-xs"
                  id="btn_table_clear"
                >
                  Yenile
                </button>
              )}
            </div>

            {/* Content view toggle based on selection state */}
            {!selectedTableId ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-[#8a8a78]">
                <div className="w-12 h-12 rounded-full bg-[#f5f5f0] flex items-center justify-center mb-3">
                  <Coffee className="w-6 h-6 text-[#5a5a40]" />
                </div>
                <h3 className="font-serif italic text-sm text-[#2c2c24] font-bold mb-1">Masa Seçilmedi</h3>
                <p className="text-xs leading-relaxed max-w-xs text-[#8a8a78]">
                  Lütfen sipariş listesini düzenlemek ve ya ödeme almak için soldaki oturma planından bir masa seçiniz.
                </p>
              </div>
            ) : selectedTable && selectedTable.orders.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-[#8a8a78] bg-[#fcfbf9]/30">
                <div className="w-12 h-12 rounded-full bg-[#f5f5f0] flex items-center justify-center mb-3">
                  <UtensilsCrossed className="w-6 h-6 text-[#5a5a40] animate-pulse-soft" />
                </div>
                <h3 className="font-serif italic text-sm text-[#2c2c24] font-bold mb-1">Masa Boş</h3>
                <p className="text-xs leading-relaxed max-w-xs text-[#8a8a78]">
                  Şu an bu masada kayıtlı ürün yok. Ortadaki menüden yiyecek ve içeceklere tıklayarak ekleme yapabilirsiniz.
                </p>
                
                {/* Visual table state badge */}
                <span className="mt-4 text-[10px] font-extrabold tracking-wider text-[#5a5a40] bg-[#e5e5dc] px-3.5 py-1.5 rounded-full uppercase">
                  Masa Servise Hazır
                </span>
              </div>
            ) : (
              // Selected table has loaded valid items
              <div className="flex-1 flex flex-col justify-between overflow-hidden">
                
                {/* Active Items Stepper List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ maxHeight: 'calc(100vh - 480px)' }}>
                  {selectedTable?.orders.map((item) => (
                    <div 
                      key={item.menuItem.id}
                      className="bg-[#fcfbf9] p-3 rounded-xl border border-[#e5e5dc] flex items-center justify-between gap-2.5 shadow-2xs hover:bg-[#f5f5f0]/30 transition-all"
                      id={`order_item_row_${item.menuItem.id}`}
                    >
                      {/* Name & price metadata */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-base tracking-normal select-none">{item.menuItem.emoji}</span>
                          <span className="font-bold text-xs text-[#2c2c24] truncate block tracking-tight">
                            {item.menuItem.name}
                          </span>
                        </div>
                        <span className="text-[10px] text-[#8a8a78] font-bold block ml-6 font-mono">
                          {item.menuItem.price} TL x {item.quantity}
                        </span>
                      </div>

                      {/* Stepper buttons */}
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => updateQuantity(selectedTable.id, item.menuItem.id, -1)}
                          className="w-6.5 h-6.5 bg-white border border-[#e5e5dc] text-[#5a5a40] rounded-lg flex items-center justify-center hover:bg-[#f5f5f0] hover:border-[#d6d6c2] transition-colors active:scale-95 cursor-pointer"
                          id={`btn_stepper_minus_${item.menuItem.id}`}
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center text-xs font-extrabold font-mono text-[#2c2c24]">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(selectedTable.id, item.menuItem.id, 1)}
                          className="w-6.5 h-6.5 bg-white border border-[#e5e5dc] text-[#5a5a40] rounded-lg flex items-center justify-center hover:bg-[#f5f5f0] hover:border-[#d6d6c2] transition-colors active:scale-95 cursor-pointer"
                          id={`btn_stepper_plus_${item.menuItem.id}`}
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => removeItem(selectedTable.id, item.menuItem.id, item.menuItem.name)}
                          className="w-6.5 h-6.5 bg-rose-50 text-rose-500 rounded-lg flex items-center justify-center hover:bg-rose-100 transition-colors active:scale-95 ml-1.5 cursor-pointer"
                          title="Ürünü sil"
                          id={`btn_order_item_remove_${item.menuItem.id}`}
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Subfooter calculation & payment controls */}
                <div className="p-4 bg-[#fcfbf9] border-t border-[#e5e5dc] space-y-3.5">
                  
                  {/* Table Transfer Utilities */}
                  <div className="border-b border-dashed border-[#e5e5dc] pb-2.5">
                    {isTransferring ? (
                      <div className="flex flex-col gap-2 p-2.5 bg-[#f5f5f0] rounded-xl border border-[#e5e5dc]">
                        <div className="flex items-center justify-between">
                          <label className="text-[10px] font-bold text-[#5a5a40] uppercase flex items-center gap-1">
                            <ArrowRightLeft className="w-3 h-3" />
                            Hedef Masa Seçin
                          </label>
                          <button 
                            onClick={() => setIsTransferring(false)}
                            className="text-[10px] bg-[#d6d6c2] hover:bg-[#8a8a78] hover:text-white text-[#5a5a40] font-extrabold px-1.5 py-0.5 rounded-md cursor-pointer"
                          >
                            X
                          </button>
                        </div>
                        <div className="flex gap-1.5">
                          <select
                            value={transferTargetId}
                            onChange={(e) => setTransferTargetId(e.target.value === '' ? '' : Number(e.target.value))}
                            className="bg-white border border-[#e5e5dc] rounded-lg px-2 py-1 text-xs font-bold font-mono outline-hidden flex-1 text-[#2c2c24]"
                            id="select_transfer_target"
                          >
                            <option value="">Seç...</option>
                            {Array.from({ length: 20 }, (_, i) => i + 1)
                              .filter(id => id !== selectedTable.id)
                              .map(id => {
                                const targetTable = tables.find(t => t.id === id);
                                const hasTargetItems = targetTable && targetTable.orders.length > 0;
                                return (
                                  <option key={id} value={id}>
                                    Masa {id} {hasTargetItems ? `(Üzerine ekle - ${targetTable.orders.reduce((s,o)=>s+(o.menuItem.price*o.quantity),0)} TL)` : '(Boş)'}
                                  </option>
                                );
                              })
                            }
                          </select>
                          <button
                            onClick={handleTransfer}
                            disabled={transferTargetId === ''}
                            className="bg-[#5a5a40] hover:bg-[#5a5a40]/90 text-white font-extrabold px-3 py-1 rounded-lg text-xs transition-colors disabled:opacity-50 cursor-pointer shadow-xs"
                            id="btn_transfer_confirm"
                          >
                            Aktar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setIsTransferring(true)}
                        className="text-[11px] font-bold text-[#5a5a40] hover:text-[#2c2c24] flex items-center gap-1.5 bg-white border border-[#e5e5dc] px-2.5 py-2 rounded-xl block w-full text-center justify-center shadow-xs/60 transition-colors cursor-pointer"
                        id="btn_transfer_initiate"
                      >
                        <ArrowRightLeft className="w-3.5 h-3.5" />
                        Masayı Başka Masaya Aktar
                      </button>
                    )}
                  </div>

                  {/* Discount Buttons */}
                  <div>
                    <label className="text-[10px] font-bold text-[#8a8a78] tracking-widest uppercase block mb-1.5">
                      İNDİRİM / İKRAM SEÇENEĞİ
                    </label>
                    <div className="grid grid-cols-4 gap-1">
                      {[0, 10, 20, 100].map((percent) => (
                        <button
                          key={percent}
                          onClick={() => setDiscountPercent(percent)}
                          className={`py-1 text-xs font-bold rounded-lg transition-all border cursor-pointer ${
                            discountPercent === percent
                              ? 'bg-[#5a5a40] text-white border-[#5a5a40] shadow-xs font-bold'
                              : 'bg-white text-[#5a5a40] border-[#e5e5dc] hover:border-[#d6d6c2] font-semibold'
                          }`}
                          id={`btn_discount_option_${percent}`}
                        >
                          {percent === 100 ? 'İkram' : `%${percent}`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Receipts sums calculation list */}
                  <div className="space-y-1.5 text-xs">
                    
                    <div className="flex items-center justify-between text-[#8a8a78]">
                      <span>Ara Toplam</span>
                      <span className="font-mono font-bold text-[#2c2c24]">{selectedTableSubtotal.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} TL</span>
                    </div>

                    <div className="flex items-center justify-between text-[#8a8a78]">
                      <span>KDV ( %10 )</span>
                      <span className="font-mono font-bold text-[#2c2c24]">{selectedTableKDV.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} TL</span>
                    </div>

                    {discountPercent > 0 && (
                      <div className="flex items-center justify-between text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md font-semibold">
                        <span>İndirim ( %{discountPercent} )</span>
                        <span className="font-mono font-bold">- {selectedTableDiscountAmount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} TL</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between border-t border-[#e5e5dc] pt-2 text-[#2c2c24] font-extrabold text-sm">
                      <span className="text-[#2c2c24] font-serif italic text-sm">GENEL TOPLAM</span>
                      <span className="font-mono text-base text-[#5a5a40] font-black">
                        {selectedTableGrandTotal.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} TL
                      </span>
                    </div>

                  </div>

                  {/* Payment checkout actionable triggers */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    
                    <button
                      onClick={() => handleCheckout('Nakit')}
                      className="bg-[#5a5a40] hover:bg-[#5a5a40]/90 text-white font-bold py-2.5 px-3 rounded-xl shadow-xs transition-all hover:shadow-md flex items-center justify-center gap-1.5 cursor-pointer text-xs"
                      title="Nakit ödeme alarak masayı boşaltır."
                      id="btn_checkout_cash"
                    >
                      <Banknote className="w-4 h-4" />
                      Nakit Ödeme
                    </button>

                    <button
                      onClick={() => handleCheckout('Kredi Kartı')}
                      className="bg-[#21211b] hover:bg-[#2c2c24] text-white font-bold py-2.5 px-3 rounded-xl shadow-xs transition-all hover:shadow-md flex items-center justify-center gap-1.5 cursor-pointer text-xs"
                      title="Kredi kartından tahsilat yapar."
                      id="btn_checkout_card"
                    >
                      <CreditCard className="w-4 h-4" />
                      Kart Ödeme
                    </button>

                  </div>

                </div>

              </div>
            )}

          </div>
        </section>

      </main>

      {/* ========================================================
          BOTTOM EXPANSION: Finished completed Receipts Logs
          ======================================================== */}
      <footer className="bg-white border-t border-[#e5e5dc] py-6 mt-auto">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between border-b border-[#e5e5dc]/60 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4.5 h-4.5 text-[#5a5a40]" />
              <h3 className="font-serif italic text-lg text-[#5a5a40] font-bold">GÜNLÜK İŞLEM HAREKETLERİ</h3>
              <span className="text-xs font-mono font-bold bg-[#d6d6c2] text-[#5a5a40] px-2 py-0.5 rounded-full ml-1">
                {history.length} Tahsilat
              </span>
            </div>
            {history.length > 0 && (
              <button 
                onClick={() => {
                  if (confirm('Satış geçmişini temizlemek istediğinizden emin misiniz?')) {
                    setHistory([]);
                  }
                }}
                className="text-xs text-rose-600 hover:text-rose-700 font-extrabold cursor-pointer"
                id="btn_clear_history"
              >
                Geçmişi Temizle
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <div className="text-center py-6 text-[#8a8a78] text-xs">
              <p className="font-semibold text-sm font-serif italic text-[#2c2c24]">Henüz tamamlanmış bir ödeme hareketi bulunmuyor.</p>
              <p className="mt-0.5 text-xs text-[#8a8a78]">Masaların hesabını kapatarak kasa tutarlarını buraya işleyebilirsiniz.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 overflow-x-auto max-h-[220px] scrollbar-thin">
              {history.map((item, idx) => (
                <div 
                  key={item.id}
                  className="bg-[#fcfbf9]/60 border border-[#e5e5dc] p-3.5 rounded-xl flex flex-col justify-between hover:bg-white transition-all shadow-2xs"
                  id={`history_item_${item.id}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono font-bold text-xs text-[#8a8a78]">#{item.id}</span>
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                      item.paymentMethod === 'Nakit' ? 'bg-[#f5f5f0] text-[#5a5a40] border border-[#d6d6c2]/40' : 'bg-slate-100 text-slate-800'
                    }`}>
                      {item.paymentMethod}
                    </span>
                  </div>

                  <div className="text-xs font-bold text-[#2c2c24] mb-2">
                    Masa {item.tableId}'den ödeme alındı.
                    <div className="text-[10px] font-medium text-[#8a8a78] font-mono mt-0.5">
                      {item.timestamp}
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#e5e5dc]/60 pt-2 mt-auto">
                    <span className="text-[10px] text-[#8a8a78] font-bold uppercase">Tahsil Edilen</span>
                    <span className="font-mono font-extrabold text-[#5a5a40] text-sm">
                      {item.total.toLocaleString('tr-TR')} TL
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </footer>

      {/* ========================================================
          POPUP MODAL: Thermal Receipt ticket rendering (Print / Success)
          ======================================================== */}
      {showReceiptModal && lastReceipt && (
        <div className="fixed inset-0 bg-[#2c2c24]/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl max-w-sm w-full shadow-2xl overflow-hidden border border-[#e5e5dc] flex flex-col"
          >
            {/* Modal Heading Header */}
            <div className="bg-[#2c2c24] text-[#f5f5f0] p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#d6d6c2]" />
                <h3 className="font-serif italic font-bold text-sm">Hesap Başarıyla Kapatıldı</h3>
              </div>
              <button 
                onClick={() => setShowReceiptModal(false)}
                className="text-[#8a8a78] hover:text-[#f5f5f0] p-1 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Simulated thermal receipt paper layout */}
            <div className="p-6 bg-[#f5f5f0]/55 select-none">
              <div className="bg-white border border-[#e5e5dc] rounded-2xl p-5 shadow-sm font-mono text-xs text-[#2c2c24] space-y-4 relative">
                
                {/* Thermal paper header teeth style decoration */}
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#e5e5dc] bg-linear-to-b from-[#e5e5dc] to-transparent flex" />

                {/* Company Name */}
                <div className="text-center pt-2">
                  <h4 className="font-serif text-[#5a5a40] italic font-bold text-center text-sm tracking-wide">ASLAN SARAY MUTFAĞI</h4>
                  <p className="text-[10px] text-[#8a8a78] tracking-widest font-sans font-bold">GELENEKSEL LEZZET NOKTASI</p>
                  <p className="text-[9px] text-[#8a8a78] font-sans">TEL: 0212 555 5555</p>
                </div>

                {/* Receipt Details metadata */}
                <div className="border-t border-b border-dashed border-[#e5e5dc] py-2 space-y-1 text-[10px]">
                  <div className="flex justify-between">
                    <span>Tarih/Saat:</span>
                    <span className="font-bold">{lastReceipt.timestamp}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Adisyon Fiş No:</span>
                    <span className="font-bold">{lastReceipt.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Masa No:</span>
                    <span className="font-bold">MASA {lastReceipt.tableId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Ödeme Türü:</span>
                    <span className="font-bold uppercase">{lastReceipt.paymentMethod}</span>
                  </div>
                </div>

                {/* Itemized row list */}
                <div className="space-y-1.5 text-[11px]">
                  <div className="flex justify-between font-bold text-[#8a8a78] text-[10px] uppercase pb-1 border-b border-slate-150">
                    <span>Açıklama / Miktar</span>
                    <span>Tutar</span>
                  </div>
                  {lastReceipt.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span className="truncate pr-4">
                        {item.name} <span className="text-[#8a8a78]">x{item.quantity}</span>
                      </span>
                      <span className="font-bold">{(item.price * item.quantity).toLocaleString('tr-TR')} TL</span>
                    </div>
                  ))}
                </div>

                {/* Math calculations */}
                <div className="border-t border-dashed border-[#e5e5dc] pt-3 space-y-1.5 text-xs">
                  
                  <div className="flex justify-between text-[#8a8a78]">
                    <span>Toplam KDV (%10):</span>
                    <span>{(lastReceipt.total * 0.0909).toLocaleString('tr-TR', { maximumFractionDigits: 2 })} TL</span>
                  </div>

                  <div className="flex justify-between font-bold text-[#2c2c24] text-sm border-t border-[#e5e5dc] pt-2">
                    <span className="font-serif italic text-sm">ÖDENEN TUTAR:</span>
                    <span className="text-[#5a5a40] font-mono font-black">{lastReceipt.total.toLocaleString('tr-TR')} TL</span>
                  </div>

                </div>

                {/* Footer notes */}
                <div className="text-center pt-3 border-t border-slate-100 mt-2 text-[9px] text-[#8a8a78] space-y-0.5">
                  <p>Bizi Tercih Ettiğiniz İçin Teşekkür Ederiz!</p>
                  <p className="font-bold tracking-wider">YİNE BEKLERİZ</p>
                  <div className="w-full h-8 flex items-center justify-center pt-2">
                    {/* Simulated barcode blocks */}
                    <div className="w-3/4 h-4 bg-[#2c2c24] flex justify-between">
                      <div className="w-1 bg-white h-full" />
                      <div className="w-1.5 bg-white h-full" />
                      <div className="w-1 bg-white h-full" />
                      <div className="w-2.5 bg-white h-full" />
                      <div className="w-1 bg-white h-full" />
                    </div>
                  </div>
                </div>

              </div>
            </div>

            {/* Modal actions close / share */}
            <div className="p-4 bg-[#fcfbf9] border-t border-[#e5e5dc] flex items-center justify-end gap-2 text-xs">
              <button
                onClick={() => {
                  window.print();
                }}
                className="bg-[#f5f5f0] hover:bg-[#e5e5dc] text-[#5a5a40] border border-[#e5e5dc]/30 font-bold py-2 px-4 rounded-xl transition-colors cursor-pointer"
              >
                Yazdır
              </button>
              <button
                onClick={() => setShowReceiptModal(false)}
                className="bg-[#5a5a40] hover:bg-[#5a5a40]/90 text-white font-bold py-2 px-6 rounded-xl transition-colors shadow-xs cursor-pointer"
              >
                Tamamlandı
              </button>
            </div>

          </motion.div>
        </div>
      )}

    </div>
  );
}
