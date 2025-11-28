import React, { useState, useEffect, useMemo } from 'react';
import { Coffee, Settings, ChevronLeft, Clock, Flame, BookOpen, Heart, Check, Search, User, Plus, LogOut, Trash2, Star, Share2, Users, Sparkles, Droplets, ChefHat, Beaker, ThermometerSun, Snowflake, GlassWater, Cherry, Medal, Trophy, Calendar, ShoppingCart, Minus, PlusCircle, WifiOff, Moon, Sun, MessageCircle, Send, ThumbsUp, Timer, Play, Pause, RotateCcw, Flag, X } from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, updateProfile } from 'firebase/auth';
import { getFirestore, collection, addDoc, onSnapshot, query, orderBy, deleteDoc, doc, serverTimestamp, setDoc, updateDoc, increment, getDoc, where } from 'firebase/firestore';

// ------------------------------------------------------------------
// 1. FIREBASE AYARLARI
// ------------------------------------------------------------------
const firebaseConfig = {
  apiKey: "AIzaSyB9tRCSjjO2BZ2OELKBPVa9SC6BmrJI6bw",
  authDomain: "brewlab-e23ef.firebaseapp.com",
  projectId: "brewlab-e23ef",
  storageBucket: "brewlab-e23ef.firebasestorage.app",
  messagingSenderId: "652293342350",
  appId: "1:652293342350:web:8b2afc837e331118e3f5df",
  measurementId: "G-PNJWSGL9SF"
};

let app, auth, db;
try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
} catch (error) {
  console.error("Firebase hatası:", error);
}

// ------------------------------------------------------------------
// 2. SABİT VERİ SETLERİ (ANSİKLOPEDİ)
// ------------------------------------------------------------------
const STATIC_COFFEE_DATA = [
  // --- SICAK ---
  { id: "st_espresso", title: "Espresso", description: "Kahvenin kalbi. 9 bar basınçla demlenen, yoğun gövdeli klasik.", difficulty: "Ustalık İster", time: "25 sn", ingredients: ["7g İnce Kahve", "30ml Su"], steps: ["Portafiltreyi ısıt.", "Kahveyi tamp ile sıkıştır.", "25-30 saniyede 30ml akış al."], image: "https://images.unsplash.com/photo-1610889556528-9a770e32642f?q=60&w=400&auto=format&fit=crop", category: "Espresso Bar", temp: "hot", isStatic: true, likes: 120 },
  { id: "st_americano", title: "Americano", description: "Espresso'nun sıcak su ile inceltilmiş hali.", difficulty: "Kolay", time: "2 dk", ingredients: ["2 Shot Espresso", "200ml Sıcak Su"], steps: ["Sıcak suyu bardağa al.", "Üzerine espressoyu ekle."], image: "/americano.jpg", category: "Espresso Bar", temp: "hot", isStatic: true, likes: 85 },
  { id: "st_red_eye", title: "Red Eye", description: "Filtre kahve içine espresso shot. Kafein bombası.", difficulty: "Kolay", time: "1 dk", ingredients: ["1 Fincan Filtre Kahve", "1 Shot Espresso"], steps: ["Filtre kahveyi koy.", "Üzerine espresso ekle."], image: "/redeye.jpg", category: "Espresso Bar", temp: "hot", isStatic: true, likes: 45 },
  { id: "st_latte", title: "Caffè Latte", description: "Espresso ve buharla ısıtılmış ipeksi süt.", difficulty: "Orta", time: "3 dk", ingredients: ["1 Shot Espresso", "200ml Süt"], steps: ["Sütü ısıt ve az köpürt.", "Espresso üzerine ekle."], image: "https://images.unsplash.com/photo-1588555012128-7b1765f4f845?q=60&w=400&auto=format&fit=crop", category: "Sütlü", temp: "hot", isStatic: true, likes: 210 },
  { id: "st_cappuccino", title: "Cappuccino", description: "Eşit oranda espresso, süt ve yoğun köpük.", difficulty: "Orta", time: "4 dk", ingredients: ["1 Shot Espresso", "100ml Süt", "Bol Köpük"], steps: ["Sütü iyice köpürt.", "Espresso üzerine ekle."], image: "https://images.unsplash.com/photo-1572442331630-4e2610f08e91?q=60&w=400&auto=format&fit=crop", category: "Sütlü", temp: "hot", isStatic: true, likes: 190 },
  { id: "st_mocha", title: "Caffè Mocha", description: "Espresso, bitter çikolata sosu ve sıcak süt.", difficulty: "Kolay", time: "4 dk", ingredients: ["1 Shot Espresso", "30ml Çikolata Sosu", "Süt", "Krema"], steps: ["Sosu espressoyla karıştır.", "Sütü ekle.", "Krema ile süsle."], image: "https://images.unsplash.com/photo-1607453998774-d533f65fa2c8?q=60&w=400&auto=format&fit=crop", category: "Şuruplu", temp: "hot", isStatic: true, likes: 150 },
  { id: "st_white_mocha", title: "White Choco Mocha", description: "Beyaz çikolata sosunun tatlılığı espresso ile buluşuyor.", difficulty: "Kolay", time: "4 dk", ingredients: ["1 Shot Espresso", "30ml Beyaz Çikolata Sosu", "Süt", "Krema"], steps: ["Beyaz çikolatayı espressoyla karıştır.", "Sütü ekle.", "Krema ile süsle."], image: "https://images.unsplash.com/photo-1542601146-405807373014?q=60&w=400&auto=format&fit=crop", category: "Şuruplu", temp: "hot", isStatic: true, likes: 175 },
  { id: "st_caramel_macchiato", title: "Caramel Macchiato", description: "Vanilya şurubu, süt ve üzerine espresso ile karamel sos.", difficulty: "Orta", time: "4 dk", ingredients: ["1 Shot Espresso", "Süt", "Vanilya Şurubu", "Karamel Sosu"], steps: ["Vanilya ve sütü koy.", "Espressoyu üstten dök.", "Karamel gezdir."], image: "https://images.unsplash.com/photo-1485808191679-5f86510681a2?q=60&w=400&auto=format&fit=crop", category: "Şuruplu", temp: "hot", isStatic: true, likes: 160 },
  { id: "st_pumpkin", title: "Pumpkin Spice Latte", description: "Sonbahar klasiği. Balkabağı ve baharatlar.", difficulty: "Orta", time: "5 dk", ingredients: ["1 Shot Espresso", "Süt", "Balkabağı Şurubu", "Tarçın"], steps: ["Şurubu karıştır.", "Sütü ekle.", "Krema ve baharatla süsle."], image: "https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?q=60&w=400&auto=format&fit=crop", category: "Şuruplu", temp: "hot", isStatic: true, likes: 140 },
  
  // --- SOĞUK ---
  { id: "st_iced_americano", title: "Iced Americano", description: "Buzlu espresso ferahlığı.", difficulty: "Çok Kolay", time: "2 dk", ingredients: ["2 Shot Espresso", "150ml Soğuk Su", "Bol Buz"], steps: ["Bardağa buz ve su koy.", "Espressoyu dök."], image: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?q=60&w=400&auto=format&fit=crop", category: "Espresso Bar", temp: "cold", isStatic: true, likes: 95 },
  { id: "st_iced_latte", title: "Iced Latte", description: "Soğuk süt ve espresso dengesi.", difficulty: "Kolay", time: "2 dk", ingredients: ["1 Shot Espresso", "200ml Soğuk Süt", "Buz"], steps: ["Buz ve sütü koy.", "Espressoyu ekle."], image: "https://images.unsplash.com/photo-1517701604599-bb29b5dd73ad?q=60&w=400&auto=format&fit=crop", category: "Sütlü", temp: "cold", isStatic: true, likes: 180 },
  { id: "st_cold_brew", title: "Cold Brew", description: "20 saat soğuk suda demlenmiş kahve.", difficulty: "Sabır İster", time: "20 Saat", ingredients: ["Kalın Kahve", "Soğuk Su"], steps: ["Kahveyi suda beklet.", "Süz ve servis et."], image: "https://images.unsplash.com/photo-1517957455379-29e7269042ad?q=60&w=400&auto=format&fit=crop", category: "Espresso Bar", temp: "cold", isStatic: true, likes: 130 },
  { id: "st_frappe_mocha", title: "Mocha Frappe", description: "Buz, süt ve çikolatanın blender şöleni.", difficulty: "Orta", time: "4 dk", ingredients: ["Buz", "Süt", "Espresso", "Çikolata Sosu", "Krema"], steps: ["Blenderda çek.", "Krema ile süsle."], image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?q=60&w=400&auto=format&fit=crop", category: "Frappe", temp: "cold", isStatic: true, likes: 110 },
  { id: "st_cool_lime", title: "Cool Lime Refresher", description: "Misket limonu ve nane ferahlığı.", difficulty: "Orta", time: "10 dk", ingredients: ["Su", "Şeker", "Misket Limonu", "Nane"], steps: ["Şurup yap.", "Buzla çalkala."], image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?q=60&w=400&auto=format&fit=crop", category: "Botanical", temp: "cold", isStatic: true, likes: 100 },
  { id: "st_smth_straw", title: "Çilekli Smoothie", description: "Taze çilek rüyası.", difficulty: "Kolay", time: "3 dk", ingredients: ["Çilek", "Yoğurt", "Bal", "Buz"], steps: ["Blenderda pürüzsüz olana kadar çek."], image: "https://images.unsplash.com/photo-1623065422902-30a2d299bbe4?q=60&w=400&auto=format&fit=crop", category: "Smoothie", temp: "cold", isStatic: true, likes: 90 }
];

const HOMEMADE_SYRUPS = [
  {id: "syr_vanilla", title: "Vanilya Şurubu", description: "Latte için ideal.", time: "10 dk", ingredients: ["1 Bardak Su", "1 Bardak Şeker", "Vanilya"], steps: ["Kaynat", "Demle"], color: "bg-yellow-50 text-yellow-900"},
  {id: "syr_caramel", title: "Karamel Şurubu", description: "Akışkan karamel.", time: "15 dk", ingredients: ["1 Bardak Şeker", "1 Bardak Su"], steps: ["Şekeri erit", "Suyu ekle"], color: "bg-orange-100 text-orange-900"},
  {id: "syr_hazelnut", title: "Fındık Şurubu", description: "Kavrulmuş fındık aroması.", time: "20 dk", ingredients: ["Su", "Şeker", "Kavrulmuş Fındık"], steps: ["Kaynat", "Süz"], color: "bg-stone-200 text-stone-800"},
  {id: "syr_irish", title: "Irish Cream Şurubu", description: "Kremamsı, vanilyalı.", time: "10 dk", ingredients: ["Su", "Şeker", "Kakao", "Vanilya"], steps: ["Kaynat", "Karıştır"], color: "bg-amber-100 text-amber-900"},
  {id: "syr_berry", title: "Orman Meyvesi Sosu", description: "Smoothie için.", time: "15 dk", ingredients: ["Meyve", "Şeker", "Limon"], steps: ["Pişir", "Ez"], color: "bg-pink-100 text-pink-900"},
];

const BADGES = [
  { id: 'newbie', title: 'Çırak', desc: 'İlk tarif tamamlandı.', icon: Coffee, color: 'text-amber-600', bg: 'bg-amber-100', condition: (s) => s.completed >= 1 },
  { id: 'barista', title: 'Barista', desc: 'Tarif paylaşıldı.', icon: ChefHat, color: 'text-emerald-600', bg: 'bg-emerald-100', condition: (s) => s.created >= 1 },
  { id: 'pro', title: 'Usta', desc: '10 Tarif Tamamlandı', icon: Trophy, color: 'text-purple-600', bg: 'bg-purple-100', condition: (s) => s.completed >= 10 },
];

const THEMES = [
  { id: 'classic', name: 'Gold', primary: 'bg-neutral-900', accent: 'text-amber-400', gradient: 'from-neutral-900 to-neutral-800', bg: 'bg-neutral-50' },
  { id: 'earth', name: 'Earth', primary: 'bg-[#3C2A21]', accent: 'text-[#D5CEA3]', gradient: 'from-[#3C2A21] to-[#1A120B]', bg: 'bg-[#E5E5CB]' },
];

export default function CoffeeApp() {
  const [user, setUser] = useState(null);
  const [userStats, setUserStats] = useState({ completed: 0, created: 0 });
  const [activeTab, setActiveTab] = useState('home'); 
  const [selectedCoffee, setSelectedCoffee] = useState(null);
  const [selectedUserProfile, setSelectedUserProfile] = useState(null);
  const [currentTheme, setCurrentTheme] = useState(THEMES[0]);
  const [dynamicRecipes, setDynamicRecipes] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [shoppingList, setShoppingList] = useState([]);
  const [coffeeLog, setCoffeeLog] = useState([]);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [loading, setLoading] = useState(true);
  
  const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem('isDarkMode') === 'true');

  const toggleDarkMode = () => {
    const newVal = !isOffline && !isDarkMode;
    setIsDarkMode(prev => {
      const next = !prev;
      localStorage.setItem('isDarkMode', next);
      return next;
    });
  };

  const themeStyles = useMemo(() => {
    if (isDarkMode) {
      return {
        bg: 'bg-slate-950',
        card: 'bg-slate-900 border-slate-800',
        text: 'text-slate-200',
        textSec: 'text-slate-400',
        headerText: 'text-white',
        border: 'border-slate-800',
        input: 'bg-slate-800 text-white border-slate-700'
      };
    }
    return {
      bg: currentTheme.bg,
      card: 'bg-white border-gray-100',
      text: 'text-gray-800',
      textSec: 'text-gray-500',
      headerText: 'text-white',
      border: 'border-gray-100',
      input: 'bg-white text-gray-700 border-none'
    };
  }, [isDarkMode, currentTheme]);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    const savedFavs = localStorage.getItem('favorites');
    if (savedFavs) setFavorites(JSON.parse(savedFavs));
    const savedList = localStorage.getItem('shoppingList');
    if (savedList) setShoppingList(JSON.parse(savedList));
    const savedLog = localStorage.getItem('coffeeLog');
    if (savedLog) setCoffeeLog(JSON.parse(savedLog));

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser && db) {
        const statsRef = doc(db, 'user_stats', currentUser.uid);
        const unsubStats = onSnapshot(statsRef, (docSnap) => {
          if (docSnap.exists()) setUserStats(docSnap.data());
          else setDoc(statsRef, { completed: 0, created: 0 });
        });
        return () => unsubStats();
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!db) return;
    const q = query(collection(db, "recipes"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setDynamicRecipes(data);
      localStorage.setItem('cachedRecipes', JSON.stringify(data));
      setLoading(false);
    }, () => {
      const cached = localStorage.getItem('cachedRecipes');
      if (cached) setDynamicRecipes(JSON.parse(cached));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const allRecipes = useMemo(() => [...dynamicRecipes, ...STATIC_COFFEE_DATA].map(r => ({...r, likes: r.likes || 0})), [dynamicRecipes]);

  const coffeeOfDay = useMemo(() => {
    if (allRecipes.length === 0) return null;
    const today = new Date().getDate();
    return allRecipes[today % allRecipes.length];
  }, [allRecipes]);

  const handleLogCoffee = (coffee) => {
    const newLog = { id: Date.now(), coffeeId: coffee.id, title: coffee.title, date: new Date().toISOString() };
    const updatedLog = [newLog, ...coffeeLog];
    setCoffeeLog(updatedLog);
    localStorage.setItem('coffeeLog', JSON.stringify(updatedLog));
    alert("Günlüğe kaydedildi! 📅");
  };

  const handleAddToShoppingList = (ingredients) => {
    const newItems = ingredients.map(i => ({ id: Date.now() + Math.random(), text: i, checked: false }));
    const updatedList = [...shoppingList, ...newItems];
    setShoppingList(updatedList);
    localStorage.setItem('shoppingList', JSON.stringify(updatedList));
    alert("Malzemeler listeye eklendi! 🛒");
  };

  const toggleShoppingItem = (id) => {
    const updated = shoppingList.map(item => item.id === id ? { ...item, checked: !item.checked } : item);
    setShoppingList(updated);
    localStorage.setItem('shoppingList', JSON.stringify(updated));
  };

  const removeShoppingItem = (id) => {
    const updated = shoppingList.filter(item => item.id !== id);
    setShoppingList(updated);
    localStorage.setItem('shoppingList', JSON.stringify(updated));
  };

  const handleCompleteRecipe = async () => {
    if (!user) return alert("Giriş yapmalısın.");
    try { 
      await updateDoc(doc(db, 'user_stats', user.uid), { completed: increment(1) }); 
      handleLogCoffee(selectedCoffee); 
      alert("🎉 Tebrikler! İstatistiklerine işlendi."); 
      setActiveTab('home'); 
    } catch (e) { console.error(e); }
  };

  const toggleFavorite = (id) => {
    const newFavs = favorites.includes(id) ? favorites.filter(fid => fid !== id) : [...favorites, id];
    setFavorites(newFavs);
    localStorage.setItem('favorites', JSON.stringify(newFavs));
  };

  // --- EKRAN YÖNETİMİ ---
  const renderContent = () => {
    if (activeTab === 'auth') return <AuthScreen theme={currentTheme} styles={themeStyles} onSuccess={() => setActiveTab('home')} onBack={() => setActiveTab('home')} />;
    if (activeTab === 'add') return <AddRecipeScreen theme={currentTheme} styles={themeStyles} user={user} onCancel={() => setActiveTab('home')} onSuccess={() => { if(user) updateDoc(doc(db, 'user_stats', user.uid), { created: increment(1) }); setActiveTab('home'); }} />;
    if (activeTab === 'settings') return <SettingsScreen theme={currentTheme} styles={themeStyles} setTheme={setCurrentTheme} user={user} stats={userStats} log={coffeeLog} isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />;
    if (activeTab === 'favorites') return <FavoritesScreen recipes={allRecipes} favorites={favorites} onSelect={(c) => { setSelectedCoffee(c); setActiveTab('detail'); }} styles={themeStyles} theme={currentTheme} />;
    if (activeTab === 'syrups') return <SyrupsScreen theme={currentTheme} styles={themeStyles} />;
    if (activeTab === 'shopping') return <ShoppingListScreen list={shoppingList} onToggle={toggleShoppingItem} onRemove={removeShoppingItem} styles={themeStyles} />;
    if (activeTab === 'profile_view' && selectedUserProfile) return <PublicProfileScreen userProfile={selectedUserProfile} styles={themeStyles} theme={currentTheme} onBack={() => setActiveTab('home')} />;
    
    if (activeTab === 'detail' && selectedCoffee) {
      return (
        <DetailScreen 
          coffee={selectedCoffee} 
          theme={currentTheme} 
          styles={themeStyles}
          onBack={() => setActiveTab('home')}
          user={user}
          isFav={favorites.includes(selectedCoffee.id)}
          onToggleFav={() => toggleFavorite(selectedCoffee.id)}
          onComplete={handleCompleteRecipe}
          onAddToList={handleAddToShoppingList}
        />
      );
    }

    return (
      <HomeScreen 
        recipes={allRecipes} 
        coffeeOfDay={coffeeOfDay}
        onSelect={(c) => { setSelectedCoffee(c); setActiveTab('detail'); }} 
        theme={currentTheme} 
        styles={themeStyles}
        user={user}
        onAddClick={() => setActiveTab(user ? 'add' : 'auth')}
        onUserClick={(u) => { setSelectedUserProfile(u); setActiveTab('profile_view'); }}
        loading={loading}
      />
    );
  };

  return (
    <div className={`flex justify-center ${themeStyles.bg} min-h-screen font-sans transition-colors duration-300`}>
      <div className={`w-full max-w-md h-screen shadow-2xl flex flex-col overflow-hidden relative ${isDarkMode ? 'bg-slate-950' : 'bg-white/95'} backdrop-blur-sm`}>
        {/* Header */}
        <header className={`bg-gradient-to-r ${currentTheme.gradient} text-white px-6 pt-14 pb-6 shadow-lg z-10 rounded-b-[2rem]`}>
          <div className="flex justify-between items-center">
            <div>
              <div className="flex items-center gap-2 mb-1"><div className="bg-white/10 p-2 rounded-lg backdrop-blur-md border border-white/10"><Coffee size={22} className="text-white"/></div><span className="text-xs font-medium tracking-[0.2em] text-white/60 uppercase">The Art of</span></div>
              <h1 className="text-3xl font-bold font-serif italic">BrewLab</h1>
            </div>
            <div className="flex gap-2">
               {isOffline && <WifiOff className="text-white/50" size={20} />}
               {user ? (
                 <button onClick={() => setActiveTab('settings')} className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-sm font-bold border border-white/20">{user.email[0].toUpperCase()}</button>
               ) : (
                 <button onClick={() => setActiveTab('auth')} className="bg-white text-black px-4 py-2 rounded-full text-xs font-bold shadow-lg">Giriş</button>
               )}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto pb-24 scrollbar-hide px-4 pt-6">{renderContent()}</main>

        {/* Bottom Nav */}
        {activeTab !== 'detail' && activeTab !== 'auth' && activeTab !== 'add' && (
          <div className="absolute bottom-6 w-full px-6 z-20">
            <nav className={`${isDarkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white/90 border-white/40'} backdrop-blur-xl border rounded-2xl shadow-2xl flex justify-around py-3 items-center transition-all duration-300`}>
              <NavButton icon={BookOpen} active={activeTab === 'home'} onClick={() => setActiveTab('home')} label="Keşfet" dark={isDarkMode} />
              <NavButton icon={ShoppingCart} active={activeTab === 'shopping'} onClick={() => setActiveTab('shopping')} label="Liste" dark={isDarkMode} />
              <button onClick={() => setActiveTab(user ? 'add' : 'auth')} className="-mt-8"><div className={`bg-gradient-to-tr ${currentTheme.gradient} p-4 rounded-2xl shadow-xl text-white border-4 ${isDarkMode ? 'border-slate-900' : 'border-white/50'} active:scale-95 transition-transform`}><Plus size={24} /></div></button>
              <NavButton icon={Heart} active={activeTab === 'favorites'} onClick={() => setActiveTab('favorites')} label="Favoriler" dark={isDarkMode} />
              <NavButton icon={User} active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} label="Profil" dark={isDarkMode} />
            </nav>
          </div>
        )}
      </div>
    </div>
  );
}

const NavButton = ({ icon: Icon, active, onClick, label, dark }) => (
  <button onClick={onClick} className={`flex flex-col items-center gap-1 transition-all ${active ? (dark ? 'text-white scale-110' : 'text-black scale-110') : 'text-gray-400 hover:text-gray-600'}`}>
    <Icon size={20} strokeWidth={active ? 2.5 : 2} />
    <span className="text-[9px] font-medium">{label}</span>
  </button>
);

// --- KRONOMETRE ---
function Stopwatch({ onClose, theme, styles }) {
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [laps, setLaps] = useState([]);

  useEffect(() => {
    let interval;
    if (isRunning) {
      interval = setInterval(() => {
        setTime((prevTime) => prevTime + 10);
      }, 10);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  const handleStartStop = () => setIsRunning(!isRunning);
  const handleReset = () => {
    setIsRunning(false);
    setTime(0);
    setLaps([]);
  };
  const handleLap = () => {
    setLaps([...laps, time]);
  };

  const formatTime = (ms) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const milliseconds = Math.floor((ms % 1000) / 10);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4`}>
       <div className={`${styles.card} w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden border border-gray-100 relative`}>
          <div className={`p-6 text-center ${styles.bg}`}>
             <button onClick={onClose} className={`absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 ${styles.textSec}`}><X size={20}/></button>
             <h3 className={`text-lg font-bold mb-6 flex items-center justify-center gap-2 ${styles.text}`}><Timer className="text-amber-500"/> Kronometre</h3>
             
             <div className="text-5xl font-mono font-bold text-amber-500 mb-8 tabular-nums tracking-wider">
                {formatTime(time)}
             </div>

             <div className="flex justify-center gap-4 mb-6">
                <button onClick={handleReset} className={`p-4 rounded-full ${styles.textSec} bg-gray-100 hover:bg-gray-200 transition-colors`}><RotateCcw size={24}/></button>
                <button onClick={handleStartStop} className={`p-6 rounded-full text-white shadow-lg scale-110 transition-transform ${isRunning ? 'bg-red-500' : 'bg-emerald-500'}`}>
                   {isRunning ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1"/>}
                </button>
                <button onClick={handleLap} disabled={!isRunning} className={`p-4 rounded-full ${!isRunning ? 'text-gray-300 bg-gray-50' : 'text-blue-600 bg-blue-50 hover:bg-blue-100'} transition-colors`}><Flag size={24}/></button>
             </div>

             {laps.length > 0 && (
               <div className="max-h-40 overflow-y-auto space-y-2 border-t border-gray-100 pt-4">
                  {laps.map((lap, index) => (
                     <div key={index} className={`flex justify-between text-sm ${styles.textSec} px-4`}>
                        <span>Tur {index + 1}</span>
                        <span className="font-mono font-bold">{formatTime(lap)}</span>
                     </div>
                  )).reverse()}
               </div>
             )}
          </div>
       </div>
    </div>
  )
}

// --- 1. ANA EKRAN ---
function HomeScreen({ recipes, onSelect, onUserClick, coffeeOfDay, onAddClick, loading, styles }) {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState('all');

  // Sıralama mantığı: Popüler seçilirse like sayısına göre azalan
  const sortedRecipes = useMemo(() => {
    let list = [...recipes];
    if (filterType === 'popular') {
      list.sort((a, b) => (b.likes || 0) - (a.likes || 0));
    }
    return list;
  }, [recipes, filterType]);

  const filtered = sortedRecipes.filter(c => {
    const textMatch = c.title.toLowerCase().includes(search.toLowerCase()) || 
                      c.ingredients.some(i => i.toLowerCase().includes(search.toLowerCase()));
    if (!textMatch) return false;
    if (filterType === 'hot') return c.temp === 'hot';
    if (filterType === 'cold') return c.temp === 'cold';
    if (filterType === 'frappe') return c.category === 'Frappe';
    if (filterType === 'smoothie') return c.category === 'Smoothie';
    if (filterType === 'community') return !c.isStatic;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className={`relative ${styles.card} rounded-2xl shadow-sm border flex items-center px-4 py-3`}>
         <Search className="text-gray-400 mr-3" size={20} />
         <input type="text" placeholder="Tarif veya malzeme ara..." className={`w-full bg-transparent outline-none text-sm ${styles.text}`} value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Günün Kahvesi */}
      {coffeeOfDay && !search && filterType === 'all' && (
        <div onClick={() => onSelect(coffeeOfDay)} className="relative h-48 rounded-3xl overflow-hidden shadow-lg group cursor-pointer mb-4">
           <img src={coffeeOfDay.image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
           <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-5 text-white">
              <span className="bg-amber-500 w-fit px-2 py-0.5 rounded text-[10px] font-bold uppercase mb-1 flex items-center gap-1"><Sparkles size={10}/> Günün Kahvesi</span>
              <h3 className="text-2xl font-serif font-bold">{coffeeOfDay.title}</h3>
           </div>
        </div>
      )}

      <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
        <FilterButton label="Tümü" active={filterType === 'all'} onClick={() => setFilterType('all')} styles={styles} />
        <FilterButton label="🔥 Popüler" active={filterType === 'popular'} onClick={() => setFilterType('popular')} styles={styles} />
        <FilterButton label="Sıcak" active={filterType === 'hot'} onClick={() => setFilterType('hot')} styles={styles} />
        <FilterButton label="Soğuk" active={filterType === 'cold'} onClick={() => setFilterType('cold')} styles={styles} />
        <FilterButton label="Frappe" active={filterType === 'frappe'} onClick={() => setFilterType('frappe')} styles={styles} />
        <FilterButton label="Smoothie" active={filterType === 'smoothie'} onClick={() => setFilterType('smoothie')} styles={styles} />
        <FilterButton label="👥 Topluluk" active={filterType === 'community'} onClick={() => setFilterType('community')} styles={styles} />
      </div>

      {loading ? <div className={`text-center py-10 ${styles.textSec}`}>Yükleniyor...</div> : (
        <div className="space-y-4 pb-24">
           {filtered.map(item => <CoffeeCard key={item.id} item={item} onSelect={onSelect} onUserClick={onUserClick} styles={styles} />)}
        </div>
      )}
    </div>
  );
}

const CoffeeCard = ({ item, onSelect, onUserClick, styles }) => (
  <div onClick={() => onSelect(item)} className={`${styles.card} p-3 rounded-2xl shadow-sm border flex gap-4 cursor-pointer active:scale-[0.98] transition-transform relative`}>
    <img src={item.image} className="w-24 h-24 rounded-xl object-cover bg-gray-100" onError={(e) => e.target.src = 'https://placehold.co/400?text=Kahve'} />
    <div className="flex-1 flex flex-col justify-center py-1">
       <div className="flex justify-between">
         <span className="text-[10px] text-amber-600 font-bold uppercase">{item.category || 'Özel'}</span>
         <div className="flex items-center gap-1 text-[10px] text-gray-400">
            <ThumbsUp size={10} className="text-red-400"/> {item.likes || 0}
         </div>
       </div>
       <h3 className={`font-bold text-lg leading-tight ${styles.text}`}>{item.title}</h3>
       {!item.isStatic && <div onClick={(e) => { e.stopPropagation(); onUserClick && onUserClick(item); }} className={`text-xs flex items-center gap-1 mt-1 hover:text-amber-600 ${styles.textSec}`}><User size={10}/> {item.authorName}</div>}
       <div className={`flex gap-3 mt-auto text-xs font-medium ${styles.textSec}`}>
          <span className="flex items-center gap-1"><Clock size={12}/> {item.time}</span>
       </div>
    </div>
  </div>
);

const FilterButton = ({ label, active, onClick, styles }) => (
  <button onClick={onClick} className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${active ? 'bg-neutral-900 text-white' : `${styles.card} ${styles.text}`}`}>
    {label}
  </button>
);

// --- 2. DETAY SAYFASI ---
function DetailScreen({ coffee, onBack, theme, isFav, onToggleFav, onComplete, onAddToList, user, styles }) {
  const [portion, setPortion] = useState(1);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [activeTab, setActiveTab] = useState("recipe");
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(coffee.likes || 0);
  const [showTimer, setShowTimer] = useState(false); // Timer state

  // Yorumları Çek
  useEffect(() => {
    if (!db) return;
    const q = query(collection(db, 'comments'), where('recipeId', '==', coffee.id), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setComments(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    
    const likedPosts = JSON.parse(localStorage.getItem('likedPosts') || '[]');
    setIsLiked(likedPosts.includes(coffee.id));

    return () => unsubscribe();
  }, [coffee.id]);

  const handleShare = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: coffee.title, text: `BrewLab ile ${coffee.title} yapıyorum!`, url: window.location.href }); } 
      catch (err) { console.log('Paylaşım iptal'); }
    } else { alert("Tarif bağlantısı kopyalandı!"); }
  };

  const handleLike = async () => {
    if (!db) return;
    const newStatus = !isLiked;
    setIsLiked(newStatus);
    const newCount = newStatus ? likesCount + 1 : likesCount - 1;
    setLikesCount(newCount);

    const likedPosts = JSON.parse(localStorage.getItem('likedPosts') || '[]');
    if (newStatus) localStorage.setItem('likedPosts', JSON.stringify([...likedPosts, coffee.id]));
    else localStorage.setItem('likedPosts', JSON.stringify(likedPosts.filter(id => id !== coffee.id)));

    if (!coffee.isStatic) {
      const ref = doc(db, 'recipes', coffee.id);
      await updateDoc(ref, { likes: increment(newStatus ? 1 : -1) });
    }
  };

  const handleAddComment = async () => {
    if (!user) return alert("Yorum yapmak için giriş yapmalısın.");
    if (!newComment.trim()) return;
    try {
      await addDoc(collection(db, 'comments'), {
        recipeId: coffee.id,
        text: newComment,
        userId: user.uid,
        authorName: user.displayName || "Kullanıcı",
        createdAt: serverTimestamp()
      });
      setNewComment("");
    } catch (e) { console.error(e); }
  };

  const adjustIngredient = (ing) => ing.replace(/(\d+)/g, (match) => Math.ceil(parseInt(match) * portion));

  return (
    <div className={`${styles.bg} min-h-full pb-24`}>
      {showTimer && <Stopwatch onClose={() => setShowTimer(false)} theme={theme} styles={styles} />}
      
      <div className="relative h-72">
        <img src={coffee.image} className="w-full h-full object-cover" onError={(e) => e.target.src = 'https://placehold.co/400?text=Kahve'} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent" />
        <div className="absolute top-4 left-4"><button onClick={onBack} className="bg-white/20 p-2 rounded-full text-white backdrop-blur-md"><ChevronLeft/></button></div>
        
        <div className="absolute top-4 right-4 flex gap-2">
           <button onClick={handleShare} className="bg-white text-black px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 shadow-lg"><Share2 size={14}/> Paylaş</button>
           <button onClick={onToggleFav} className={`bg-white/20 p-2 rounded-full text-white backdrop-blur-md ${isFav ? 'text-red-500 bg-white' : ''}`}><Heart fill={isFav ? "currentColor" : "none"} size={20}/></button>
        </div>

        <div className="absolute bottom-6 left-6 right-6">
           <h2 className="text-3xl font-serif font-bold text-white mb-2">{coffee.title}</h2>
           <div className="flex items-center justify-between">
             <div className="flex gap-4 text-white/80 text-xs font-bold">
                <span className="flex items-center gap-1"><Clock size={14}/> {coffee.time}</span>
                <span className="flex items-center gap-1"><Flame size={14}/> {coffee.difficulty}</span>
             </div>
             <button onClick={handleLike} className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold backdrop-blur-md transition-all ${isLiked ? 'bg-red-500 text-white' : 'bg-white/20 text-white'}`}>
                <ThumbsUp size={14} fill={isLiked ? "currentColor" : "none"}/> {likesCount}
             </button>
           </div>
        </div>
      </div>

      <div className={`flex border-b ${styles.border}`}>
         <button onClick={() => setActiveTab('recipe')} className={`flex-1 py-3 text-sm font-bold ${activeTab==='recipe' ? `text-amber-600 border-b-2 border-amber-600` : styles.textSec}`}>Tarif</button>
         <button onClick={() => setActiveTab('comments')} className={`flex-1 py-3 text-sm font-bold ${activeTab==='comments' ? `text-amber-600 border-b-2 border-amber-600` : styles.textSec}`}>Yorumlar ({comments.length})</button>
      </div>

      <div className={`p-6 space-y-8 ${styles.bg} min-h-[300px]`}>
        {activeTab === 'recipe' ? (
          <>
            {/* Info & Timer Card */}
            <div className={`flex justify-between items-center p-4 rounded-2xl ${styles.card}`}>
               <div className="flex items-center gap-4">
                  <span className={`font-bold text-sm ${styles.text}`}>Kaç Kişilik?</span>
                  <div className={`flex items-center gap-2 px-2 py-1 rounded-xl border ${styles.border}`}>
                      <button onClick={() => setPortion(Math.max(1, portion-1))} className={`p-1 rounded-lg ${styles.text}`}><Minus size={14}/></button>
                      <span className={`font-bold w-4 text-center ${styles.text}`}>{portion}</span>
                      <button onClick={() => setPortion(portion+1)} className={`p-1 rounded-lg ${styles.text}`}><Plus size={14}/></button>
                  </div>
               </div>
               <button onClick={() => setShowTimer(true)} className="flex items-center gap-1 bg-amber-100 text-amber-700 px-3 py-2 rounded-xl text-xs font-bold hover:bg-amber-200 transition-colors">
                  <Timer size={16}/> Kronometre
               </button>
            </div>

            <div>
              <div className="flex justify-between items-center mb-4">
                 <h3 className={`text-lg font-serif font-bold ${styles.text}`}>Malzemeler</h3>
                 <button onClick={() => onAddToList(coffee.ingredients)} className="text-[10px] font-bold bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full flex items-center gap-1"><PlusCircle size={12}/> Listeye Ekle</button>
              </div>
              <ul className="space-y-3">
                 {coffee.ingredients.map((ing, i) => (
                    <li key={i} className={`flex items-center gap-3 text-sm ${styles.textSec}`}>
                       <div className="w-1.5 h-1.5 bg-amber-500 rounded-full"></div>
                       {portion > 1 ? adjustIngredient(ing) : ing}
                    </li>
                 ))}
              </ul>
            </div>

            <div>
              <h3 className={`text-lg font-serif font-bold mb-4 ${styles.text}`}>Hazırlanış</h3>
              <div className="space-y-4">
                 {coffee.steps.map((step, i) => (
                    <div key={i} className={`flex gap-4 text-sm ${styles.textSec} leading-relaxed`}>
                       <span className="font-bold text-amber-600 shrink-0">{i+1}.</span>
                       <p>{step}</p>
                    </div>
                 ))}
              </div>
            </div>
            <button onClick={onComplete} className={`w-full py-4 rounded-xl ${theme.primary} text-white font-bold shadow-xl active:scale-95 transition-transform flex items-center justify-center gap-2`}>
               <Check size={20}/> Tarifi Tamamladım
            </button>
          </>
        ) : (
          <div className="space-y-4">
             <div className={`flex gap-2 ${styles.card} p-2 rounded-xl border`}>
                <input className={`flex-1 bg-transparent outline-none text-sm px-2 ${styles.text}`} placeholder="Yorum yap..." value={newComment} onChange={e => setNewComment(e.target.value)} />
                <button onClick={handleAddComment} className="p-2 bg-amber-500 text-white rounded-lg"><Send size={16}/></button>
             </div>
             <div className="space-y-4">
                {comments.length === 0 && <p className={`text-center text-sm py-4 ${styles.textSec}`}>İlk yorumu sen yap!</p>}
                {comments.map(c => (
                   <div key={c.id} className={`p-3 rounded-xl ${styles.card} border`}>
                      <div className="flex justify-between items-start mb-1">
                         <span className={`text-xs font-bold ${styles.text}`}>{c.authorName}</span>
                         <span className="text-[10px] text-gray-400">Az önce</span>
                      </div>
                      <p className={`text-sm ${styles.textSec}`}>{c.text}</p>
                   </div>
                ))}
             </div>
          </div>
        )}
      </div>
    </div>
  );
}

// --- 3. ALIŞVERİŞ LİSTESİ ---
function ShoppingListScreen({ list, onToggle, onRemove, styles }) {
  return (
    <div className="p-6 space-y-6 h-full pb-24">
      <h2 className={`text-2xl font-serif font-bold border-b pb-4 ${styles.text} ${styles.border}`}>Alışveriş Listesi</h2>
      {list.length === 0 ? (
        <div className={`text-center py-20 ${styles.textSec}`}><ShoppingCart size={48} className="mx-auto mb-4 opacity-20"/><p>Listen boş.</p></div>
      ) : (
        <div className="space-y-3">
           {list.map(item => (
             <div key={item.id} className={`flex items-center gap-3 p-4 rounded-xl shadow-sm border ${styles.card}`}>
                <button onClick={() => onToggle(item.id)} className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${item.checked ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-gray-300'}`}>
                   {item.checked && <Check size={14}/>}
                </button>
                <span className={`flex-1 text-sm ${item.checked ? 'line-through opacity-50' : ''} ${styles.text}`}>{item.text}</span>
                <button onClick={() => onRemove(item.id)} className="text-gray-400 hover:text-red-500"><Trash2 size={18}/></button>
             </div>
           ))}
        </div>
      )}
    </div>
  );
}

// --- 4. PROFİL ---
function SettingsScreen({ theme, setTheme, user, stats, log, isDarkMode, toggleDarkMode, styles }) {
  const weeklyCount = log.filter(l => new Date(l.date) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length;
  return (
    <div className="p-6 space-y-6 pb-24">
      <div className="flex justify-between items-center">
         <h2 className={`text-2xl font-serif font-bold ${styles.text}`}>Profilim</h2>
         <button onClick={toggleDarkMode} className={`p-2 rounded-full ${isDarkMode ? 'bg-slate-800 text-yellow-400' : 'bg-gray-100 text-gray-600'}`}>
            {isDarkMode ? <Sun size={20}/> : <Moon size={20}/>}
         </button>
      </div>

      {user ? (
        <div className={`p-6 rounded-3xl shadow-lg border flex gap-4 items-center ${styles.card}`}>
           <div className={`w-16 h-16 rounded-full flex items-center justify-center text-white text-xl font-bold ${theme.primary}`}>{user.email[0].toUpperCase()}</div>
           <div>
              <div className={`font-bold text-lg ${styles.text}`}>{user.displayName || "Kullanıcı"}</div>
              <div className={`text-xs ${styles.textSec}`}>{user.email}</div>
              <div className="flex gap-2 mt-2"><span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-bold">Seviye {Math.floor(stats.completed/5)+1}</span></div>
           </div>
           <button onClick={() => signOut(auth)} className="ml-auto p-2 text-red-500 bg-red-50/10 rounded-full"><LogOut size={20}/></button>
        </div>
      ) : <div className="p-4 bg-amber-50 text-amber-800 rounded-xl text-center text-sm">Giriş yapmalısın.</div>}

      {/* Kahve Günlüğü */}
      <div className={`p-5 rounded-2xl shadow-sm border ${styles.card}`}>
         <h3 className={`font-bold mb-4 flex items-center gap-2 ${styles.text}`}><Calendar size={18} className="text-amber-600"/> Kahve Günlüğü</h3>
         <div className={`flex justify-between mb-4 p-3 rounded-xl ${isDarkMode ? 'bg-slate-800' : 'bg-gray-50'}`}>
            <div className="text-center"><div className={`text-xs ${styles.textSec}`}>Toplam</div><div className={`font-bold text-xl ${styles.text}`}>{stats.completed}</div></div>
            <div className={`w-[1px] ${isDarkMode ? 'bg-slate-700' : 'bg-gray-200'}`}></div>
            <div className="text-center"><div className={`text-xs ${styles.textSec}`}>Bu Hafta</div><div className="font-bold text-xl text-emerald-600">{weeklyCount}</div></div>
         </div>
         <div className="space-y-2 max-h-40 overflow-y-auto">
            {log.slice(0,5).map(l => (
               <div key={l.id} className={`text-xs flex justify-between ${styles.textSec} border-b ${styles.border} pb-2`}>
                  <span>{l.title}</span><span className="opacity-50">{new Date(l.date).toLocaleDateString()}</span>
               </div>
            ))}
         </div>
      </div>

      {/* Rozetler */}
      <div>
         <h3 className={`font-bold mb-3 flex gap-2 items-center ${styles.text}`}><Medal size={18} className="text-amber-600"/> Rozetlerim</h3>
         <div className="grid grid-cols-3 gap-2">
            {BADGES.filter(b => b.condition(stats)).map(b => (
               <div key={b.id} className={`flex flex-col items-center p-3 rounded-xl ${b.bg} text-center`}>
                  <b.icon size={20} className={`mb-1 ${b.color}`}/>
                  <span className={`text-[10px] font-bold ${b.color}`}>{b.title}</span>
               </div>
            ))}
         </div>
      </div>
    </div>
  );
}

function PublicProfileScreen({ userProfile, onBack, styles }) {
  return (
    <div className={`p-6 space-y-6 h-full ${styles.bg}`}>
       <button onClick={onBack} className={styles.text}><ChevronLeft/></button>
       <div className="text-center mt-10">
          <div className="w-20 h-20 bg-gray-200 rounded-full mx-auto mb-3 flex items-center justify-center text-2xl font-bold text-gray-500">{userProfile.authorName?.[0]}</div>
          <h2 className={`text-2xl font-bold ${styles.text}`}>{userProfile.authorName}</h2>
          <p className={`text-sm ${styles.textSec}`}>BrewLab Üyesi</p>
       </div>
       <div className={`p-4 rounded-xl text-center text-sm ${styles.textSec} ${styles.card} border`}>Kullanıcının paylaşımları yakında burada.</div>
    </div>
  );
}

// --- DİĞER EKRANLAR (Favorites, Syrups, Auth, Add) ---
function FavoritesScreen({ recipes, favorites, onSelect, styles }) {
  const list = recipes.filter(r => favorites.includes(r.id));
  return <div className="p-6 space-y-4 pb-24"><h2 className={`text-2xl font-serif font-bold ${styles.text}`}>Favoriler</h2>{list.length===0?<div className={`text-center py-10 ${styles.textSec}`}>Henüz favori yok.</div>:list.map(i => <CoffeeCard key={i.id} item={i} onSelect={onSelect} styles={styles}/>)}</div>
}
function SyrupsScreen({ theme, styles }) { return <div className="p-6 space-y-6 pb-24"><h2 className={`text-2xl font-serif font-bold ${styles.text}`}>Şuruplar</h2>{HOMEMADE_SYRUPS.map(s => <div key={s.id} className={`p-4 rounded-xl shadow-sm border ${styles.card}`}><div className={`font-bold text-lg mb-1 ${styles.text}`}>{s.title}</div><div className={`text-xs ${styles.textSec}`}>{s.description}</div></div>)}</div> }
function AuthScreen({ theme, onSuccess, onBack, styles }) { const [isRegister, setIsRegister]=useState(false); const [email,setEmail]=useState(""); const [pass,setPass]=useState(""); const handleAuth=async(e)=>{e.preventDefault(); try{if(isRegister){const res=await createUserWithEmailAndPassword(auth,email,pass); await updateProfile(res.user,{displayName:email.split('@')[0]});}else{await signInWithEmailAndPassword(auth,email,pass);}onSuccess();}catch(e){alert(e.message)}}; return <div className={`p-8 ${styles.bg} h-full`}><button onClick={onBack} className={styles.text}><ChevronLeft/></button><form onSubmit={handleAuth} className="space-y-4 mt-10"><h2 className={`text-2xl font-bold ${styles.text}`}>{isRegister?"Kayıt":"Giriş"}</h2><input className={`w-full p-3 rounded ${styles.input}`} placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)}/><input className={`w-full p-3 rounded ${styles.input}`} type="password" placeholder="Şifre" value={pass} onChange={e=>setPass(e.target.value)}/><button className={`w-full p-3 rounded text-white ${theme.primary}`}>{isRegister?"Kayıt Ol":"Giriş Yap"}</button></form><button onClick={()=>setIsRegister(!isRegister)} className={`mt-4 text-sm w-full ${styles.textSec}`}>Değiştir: {isRegister?"Giriş":"Kayıt"}</button></div> }
function AddRecipeScreen({ theme, user, onCancel, onSuccess, styles }) { const [form, setForm] = useState({ title: "", description: "", time: "", difficulty: "Kolay", ingredients: "", steps: "", image: "" }); const handleSubmit = async (e) => { e.preventDefault(); await addDoc(collection(db, "recipes"), { ...form, ingredients: form.ingredients.split('\n'), steps: form.steps.split('\n'), userId: user.uid, authorName: user.displayName || "Barista", createdAt: serverTimestamp(), category: "Kullanıcı", likes: 0 }); onSuccess(); }; return <div className={`p-6 ${styles.bg} h-full`}><button onClick={onCancel} className={styles.text}><ChevronLeft/></button><form onSubmit={handleSubmit} className="space-y-4 mt-4"><h2 className={`font-bold text-xl ${styles.text}`}>Tarif Ekle</h2><input required className={`w-full p-3 rounded border ${styles.input}`} placeholder="Ad" onChange={e=>setForm({...form, title:e.target.value})}/><textarea required className={`w-full p-3 rounded border ${styles.input}`} placeholder="Malzemeler (Satır satır)" onChange={e=>setForm({...form, ingredients:e.target.value})}/><input required className={`w-full p-3 rounded border ${styles.input}`} placeholder="Resim URL" onChange={e=>setForm({...form, image:e.target.value})}/><button className={`w-full p-3 rounded text-white ${theme.primary}`}>Yayınla</button></form></div> }