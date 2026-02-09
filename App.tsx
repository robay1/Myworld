
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  HomeIcon, 
  UserIcon, 
  SettingsIcon, 
  PlusIcon, 
  HeartIcon, 
  Trash2Icon, 
  MessageCircleIcon, 
  SparklesIcon, 
  SunIcon, 
  MoonIcon, 
  CameraIcon, 
  UploadIcon, 
  CalendarIcon, 
  FlowerIcon, 
  Share2Icon, 
  MoreHorizontalIcon,
  InfoIcon,
  ShieldAlertIcon
} from 'lucide-react';
import { Post, UserProfile, Theme } from './types';
import { getEmpatheticResponse } from './services/geminiService';

const DEFAULT_PROFILE: UserProfile = {
  name: "Dreamer",
  handle: "dreamer_01",
  avatar: "https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=400&h=400&fit=crop",
  coverPhoto: "https://images.unsplash.com/photo-1557683316-973673baf926?w=1200&h=400&fit=crop",
  customAppName: "SoulScape",
  theme: 'dark',
  flowers: 1000000
};

const App: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>(() => {
    const saved = localStorage.getItem('my_world_posts');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('my_world_profile');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (!parsed.coverPhoto) parsed.coverPhoto = DEFAULT_PROFILE.coverPhoto;
      if (parsed.flowers === undefined) parsed.flowers = DEFAULT_PROFILE.flowers;
      return parsed;
    }
    return DEFAULT_PROFILE;
  });

  const [activeTab, setActiveTab] = useState<'home' | 'profile' | 'settings'>('home');
  const [newPostContent, setNewPostContent] = useState('');
  const [isPosting, setIsPosting] = useState(false);

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem('my_world_posts', JSON.stringify(posts));
  }, [posts]);

  useEffect(() => {
    localStorage.setItem('my_world_profile', JSON.stringify(profile));
  }, [profile]);

  const toggleTheme = () => {
    setProfile(prev => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light'
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'coverPhoto') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfile(prev => ({
          ...prev,
          [type]: reader.result as string
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreatePost = async () => {
    if (!newPostContent.trim()) return;
    
    setIsPosting(true);
    const newPost: Post = {
      id: Date.now().toString(),
      content: newPostContent,
      timestamp: Date.now(),
      isGeneratingAI: true
    };

    setPosts([newPost, ...posts]);
    setNewPostContent('');

    const feedback = await getEmpatheticResponse(newPostContent);
    
    setPosts(prev => prev.map(p => 
      p.id === newPost.id 
        ? { ...p, aiFeedback: feedback, isGeneratingAI: false } 
        : p
    ));
    setIsPosting(false);
  };

  const deletePost = (id: string) => {
    setPosts(posts.filter(p => p.id !== id));
  };

  const isDark = profile.theme === 'dark';
  const themeClasses = isDark ? "bg-[#030712] text-slate-100" : "bg-[#f8fafc] text-slate-900";
  const borderClass = isDark ? "border-slate-800/50" : "border-slate-200/60";
  const cardBg = isDark ? "bg-slate-900/40" : "bg-white";
  const mutedText = isDark ? "text-slate-500" : "text-slate-400";
  const headerBg = isDark ? "bg-[#030712]/80" : "bg-white/80";

  return (
    <div className={`min-h-screen flex justify-center transition-all duration-500 ease-in-out ${themeClasses}`}>
      <input type="file" ref={avatarInputRef} className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'avatar')} />
      <input type="file" ref={coverInputRef} className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'coverPhoto')} />

      {/* Sidebar - Desktop */}
      <nav className={`hidden md:flex flex-col w-72 border-r ${borderClass} p-6 sticky top-0 h-screen z-20 glass`}>
        <div className="flex items-center gap-3 mb-12 px-2 group cursor-default">
          <div className="w-10 h-10 rounded-xl bg-brand flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:rotate-6 transition-transform">
            <SparklesIcon size={22} className="text-white" />
          </div>
          <span className="text-2xl font-extrabold tracking-tighter italic text-gradient truncate max-w-[160px]">
            {profile.customAppName}
          </span>
        </div>
        
        <div className="flex flex-col gap-3">
          <NavItem icon={<HomeIcon />} label={profile.customAppName} active={activeTab === 'home'} onClick={() => setActiveTab('home')} isDark={isDark} />
          <NavItem icon={<UserIcon />} label="Sanctuary" active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} isDark={isDark} />
          <NavItem icon={<SettingsIcon />} label="Customization" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} isDark={isDark} />
          <div className={`my-4 border-t ${borderClass}`}></div>
          <button onClick={toggleTheme} className={`flex items-center gap-4 px-5 py-3.5 rounded-2xl text-[15px] font-semibold transition-all hover:bg-indigo-500/10 group`}>
            {isDark ? <SunIcon size={20} className="text-amber-400 group-hover:rotate-45 transition-transform" /> : <MoonIcon size={20} className="text-indigo-600" />}
            <span>{isDark ? 'Luminous Mode' : 'Shadow Mode'}</span>
          </button>
        </div>

        <div className="mt-auto">
          <div className={`p-4 rounded-2xl ${isDark ? 'bg-slate-800/30' : 'bg-slate-100'} border ${borderClass} flex items-center gap-3`}>
             <img src={profile.avatar} className="w-10 h-10 rounded-full object-cover ring-2 ring-indigo-500/20" alt="Me" />
             <div className="min-w-0">
               <p className="text-sm font-bold truncate">{profile.name}</p>
               <p className={`text-[10px] ${mutedText} font-medium`}>@{profile.handle}</p>
             </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className={`w-full max-w-2xl border-x ${borderClass} min-h-screen pb-24 md:pb-0 relative`}>
        <header className={`sticky top-0 ${headerBg} backdrop-blur-xl border-b ${borderClass} px-6 py-3 z-40 flex justify-between items-center h-[72px]`}>
          <div className="min-w-0 flex flex-col justify-center">
            {activeTab === 'home' ? (
              <>
                <h1 className="text-xl font-extrabold tracking-tight truncate leading-none mb-1">{profile.customAppName}</h1>
                <p className={`text-[9px] uppercase tracking-[0.15em] font-black ${mutedText} opacity-80`}>
                  Your personal echo chamber
                </p>
              </>
            ) : (
              <>
                <h1 className="text-xl font-extrabold tracking-tight leading-none mb-1">
                  {activeTab === 'profile' && 'The Sanctuary'}
                  {activeTab === 'settings' && 'App Settings'}
                </h1>
                <p className={`text-[9px] uppercase tracking-[0.15em] font-black ${mutedText} opacity-80`}>
                  {activeTab === 'profile' && 'Your private reflection space'}
                  {activeTab === 'settings' && 'Personalize your world'}
                </p>
              </>
            )}
          </div>
        </header>

        <div className="p-0">
          {activeTab === 'home' && (
            <>
              <div className={`p-6 border-b ${borderClass} ${isDark ? 'bg-slate-900/10' : 'bg-white'}`}>
                <div className="flex gap-4">
                  <img src={profile.avatar} className="w-12 h-12 rounded-2xl object-cover shadow-lg" alt="Avatar" />
                  <div className="flex-1">
                    <textarea 
                      value={newPostContent}
                      onChange={(e) => setNewPostContent(e.target.value)}
                      placeholder="What's weighing on your mind today?"
                      className="w-full bg-transparent text-[17px] font-medium outline-none resize-none min-h-[100px] placeholder-slate-500 leading-relaxed"
                    />
                    <div className={`flex justify-between items-center border-t ${borderClass} pt-4 mt-2`}>
                      <div className="flex gap-4 text-indigo-500">
                        <button className="p-2 rounded-xl hover:bg-indigo-500/10 transition-colors">
                           <CameraIcon size={20} />
                        </button>
                        <button className="p-2 rounded-xl hover:bg-indigo-500/10 transition-colors">
                           <SparklesIcon size={20} />
                        </button>
                      </div>
                      <button 
                        disabled={!newPostContent.trim() || isPosting}
                        onClick={handleCreatePost}
                        className="bg-brand hover:shadow-lg hover:shadow-indigo-500/30 disabled:opacity-30 text-white font-bold py-2.5 px-8 rounded-xl transition-all active:scale-95 text-sm"
                      >
                        {isPosting ? 'Releasing...' : 'Post Thought'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="divide-y-0 flex flex-col gap-1 p-2">
                {posts.length === 0 ? (
                  <div className={`py-24 text-center ${mutedText}`}>
                    <div className="w-20 h-20 bg-indigo-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6">
                      <SparklesIcon size={32} className="text-indigo-500 opacity-40" />
                    </div>
                    <p className="text-xl font-bold text-slate-300">Your world is quiet.</p>
                    <p className="text-sm mt-1 opacity-60">Share a thought to begin the resonance.</p>
                  </div>
                ) : (
                  posts.map(post => (
                    <PostCard key={post.id} post={post} profile={profile} onDelete={() => deletePost(post.id)} isDark={isDark} />
                  ))
                )}
              </div>
            </>
          )}

          {activeTab === 'profile' && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-700">
              <div className={`${isDark ? 'bg-slate-900' : 'bg-slate-200'} h-48 md:h-56 relative overflow-visible group/cover`}>
                <img src={profile.coverPhoto} className="w-full h-full object-cover transition-transform duration-1000 group-hover/cover:scale-105" alt="Cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                <button 
                  onClick={() => coverInputRef.current?.click()}
                  className="absolute top-4 right-4 p-2.5 rounded-xl bg-black/40 hover:bg-black/60 text-white transition-all glass border border-white/10 opacity-100 md:opacity-0 group-hover/cover:opacity-100"
                >
                  <CameraIcon size={18} />
                </button>
                <div className="absolute -bottom-[50px] left-6 md:left-8 z-20">
                  <div className="relative group">
                    <img 
                      src={profile.avatar} 
                      className={`w-28 h-28 md:w-36 md:h-36 rounded-[2rem] md:rounded-[2.5rem] border-[4px] md:border-[6px] ${isDark ? 'border-[#030712]' : 'border-white'} object-cover shadow-2xl transition-transform group-hover:scale-[1.02] bg-slate-800`} 
                      alt="Avatar"
                    />
                    <button 
                      onClick={() => avatarInputRef.current?.click()}
                      className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-[2rem] md:rounded-[2.5rem] opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-[2px]"
                    >
                      <CameraIcon className="text-white" size={24} />
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="mt-[60px] md:mt-[70px] px-6 md:px-8 pb-12">
                <div className="flex justify-between items-start mb-10">
                  <div className="space-y-1">
                    <div className="flex flex-col">
                      <h2 className="text-2xl md:text-3xl font-black tracking-tight leading-tight">{profile.name}</h2>
                      <p className={`${mutedText} font-bold text-base md:text-lg`}>@{profile.handle}</p>
                    </div>
                    <div className={`flex items-center gap-2 text-[11px] md:text-[13px] mt-3 font-black uppercase tracking-[0.1em] ${mutedText} opacity-70`}>
                      <CalendarIcon size={14} className="text-indigo-500" />
                      <span>Joined 2024</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => setActiveTab('settings')}
                    className={`bg-indigo-500 text-white hover:bg-indigo-600 px-6 md:px-8 py-3 rounded-xl md:rounded-2xl font-black text-[10px] md:text-xs uppercase tracking-[0.1em] transition-all shadow-lg shadow-indigo-500/20 active:scale-95 whitespace-nowrap`}
                  >
                    Edit Profile
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-3 md:gap-5 mb-10 md:mb-12">
                  <StatCard label="Moments" value={posts.length} icon={<MessageCircleIcon size={16} />} />
                  <StatCard label="Flowers" value="1.0M" icon={<FlowerIcon size={16} />} />
                  <StatCard label="Zen" value="∞" icon={<SparklesIcon size={16} />} />
                </div>
                
                <div className="mt-8 md:mt-12">
                  <div className="flex items-center justify-between mb-6 md:mb-8 border-b border-slate-800/20 pb-4">
                    <h3 className="text-lg md:text-xl font-black tracking-tight">Recent Echoes</h3>
                    <div className="flex gap-4">
                      <button className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-indigo-500">Most Liked</button>
                      <button className={`text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] ${mutedText}`}>All Time</button>
                    </div>
                  </div>
                  <div className="flex flex-col gap-4">
                    {posts.length === 0 ? (
                      <div className={`p-12 md:p-16 text-center rounded-[2rem] border-2 border-dashed ${borderClass} ${mutedText} italic font-bold bg-slate-500/5`}>
                        <SparklesIcon className="mx-auto mb-4 opacity-20" size={32} />
                        Your thoughts are still waiting to be spoken.
                      </div>
                    ) : (
                      posts.slice(0, 5).map(post => (
                        <PostCard key={post.id} post={post} profile={profile} onDelete={() => deletePost(post.id)} isDark={isDark} />
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="p-6 md:p-8 flex flex-col gap-8 animate-in fade-in duration-500 pb-32 md:pb-12">
              <section className={`${cardBg} p-6 md:p-8 rounded-[2rem] border ${borderClass} shadow-xl`}>
                <h3 className="text-lg font-extrabold mb-8 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                    <SettingsIcon size={18} />
                  </div>
                  App Identity
                </h3>
                <div className="space-y-8">
                  <div>
                    <label className={`block text-[11px] uppercase tracking-[0.2em] font-black ${mutedText} mb-3`}>Custom World Name</label>
                    <input 
                      type="text" 
                      value={profile.customAppName}
                      onChange={(e) => setProfile({...profile, customAppName: e.target.value})}
                      className={`w-full bg-slate-500/5 border ${borderClass} rounded-2xl px-5 py-4 text-lg font-bold focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all`}
                    />
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-500/5 border border-dashed border-slate-700/50">
                    <div>
                      <span className="font-extrabold text-[15px]">Visual Vibe</span>
                      <p className={`text-[12px] ${mutedText} mt-1 font-medium`}>Adjust the luminosity of your sanctuary</p>
                    </div>
                    <button 
                      onClick={toggleTheme}
                      className={`flex items-center gap-3 px-6 py-3 rounded-xl border ${borderClass} transition-all shadow-sm ${isDark ? 'bg-slate-800' : 'bg-white'}`}
                    >
                      {isDark ? <SunIcon size={18} className="text-amber-400" /> : <MoonIcon size={18} className="text-indigo-600" />}
                      <span className="text-[12px] font-black uppercase tracking-tighter">{isDark ? 'Luminous' : 'Obsidian'}</span>
                    </button>
                  </div>
                </div>
              </section>

              <section className={`${cardBg} p-6 md:p-8 rounded-[2rem] border ${borderClass} shadow-xl`}>
                <h3 className="text-lg font-extrabold mb-8 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                    <UserIcon size={18} />
                  </div>
                  Your Identity
                </h3>
                <div className="space-y-8">
                  <div className="flex gap-6 items-center">
                    <div className="relative group w-24 h-24 shrink-0">
                      <img src={profile.avatar} className="w-24 h-24 rounded-3xl object-cover ring-4 ring-indigo-500/10" alt="Avatar Small" />
                      <button 
                        onClick={() => avatarInputRef.current?.click()}
                        className="absolute inset-0 bg-black/60 rounded-3xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <UploadIcon size={24} className="text-white" />
                      </button>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-extrabold text-[16px]">Soul Portrait</h4>
                      <p className={`text-[12px] ${mutedText} mt-1 leading-relaxed`}>High resolution portraits recommended for clarity.</p>
                      <button 
                        onClick={() => avatarInputRef.current?.click()}
                        className={`mt-3 text-[11px] px-5 py-2.5 rounded-xl bg-indigo-500 text-white font-black uppercase tracking-widest hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-500/20`}
                      >
                        Update Photo
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <InputGroup label="Display Name" value={profile.name} onChange={(v) => setProfile({...profile, name: v})} borderClass={borderClass} mutedText={mutedText} />
                    <InputGroup label="Soul Tag" value={profile.handle} onChange={(v) => setProfile({...profile, handle: v})} borderClass={borderClass} mutedText={mutedText} />
                  </div>
                </div>
              </section>

              {/* About Us Section (আমাদের সম্পর্কে) */}
              <section className={`${cardBg} p-6 md:p-8 rounded-[2rem] border ${borderClass} shadow-xl`}>
                <h3 className="text-lg font-extrabold mb-6 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                    <InfoIcon size={18} />
                  </div>
                  About the Sanctuary (আমাদের সম্পর্কে)
                </h3>
                <div className="space-y-4">
                  <p className={`text-[14px] leading-relaxed font-medium ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    <strong>My World</strong> আপনার ব্যক্তিগত এক নিরাপদ ডিজিটাল আশ্রয়। এটি আপনার মানসিক প্রশান্তির জন্য তৈরি করা হয়েছে। 
                    এখানে আপনি আপনার মনের সব না বলা কথা, ভালো লাগা, মন্দ লাগা বা অভিযোগ নির্দ্বিধায় প্রকাশ করতে পারবেন। এটি মূলত আপনার ব্যক্তিগত জগৎ 
                    যা আপনাকে মানসিকভাবে হালকা হতে সাহায্য করবে।
                  </p>
                  <p className={`text-[14px] leading-relaxed font-medium ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    আধুনিক সোশ্যাল মিডিয়ার আদলে তৈরি হলেও এখানে কোনো কৃত্রিম কোলাহল নেই। আপনার প্রতিটি কথা শোনার জন্য এখানে রয়েছে একটি 
                    বিশেষ <strong>Soul Companion</strong>, যা আপনাকে প্রতিটি পোস্টে সহমর্মিতা জানাবে।
                  </p>
                </div>
              </section>

              {/* Disclaimer Section (সতর্কবার্তা) */}
              <section className={`bg-rose-500/5 p-6 md:p-8 rounded-[2rem] border border-rose-500/20 shadow-xl`}>
                <h3 className="text-lg font-extrabold mb-6 flex items-center gap-3 text-rose-500">
                  <div className="w-8 h-8 rounded-lg bg-rose-500/10 flex items-center justify-center">
                    <ShieldAlertIcon size={18} />
                  </div>
                  Disclaimer (সতর্কবার্তা)
                </h3>
                <div className="space-y-4">
                  <div className={`p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20`}>
                    <p className="text-[13px] font-black uppercase tracking-widest text-rose-500 mb-2">জরুরি তথ্যের গোপনীয়তা ও স্থায়িত্ব নোটিশ:</p>
                    <p className={`text-[14px] leading-relaxed font-semibold ${isDark ? 'text-slate-200' : 'text-slate-900'}`}>
                      আপনার গোপনীয়তা শতভাগ নিশ্চিত করতে <strong>My World</strong> আপনার কোনো তথ্য আমাদের কোনো সার্ভারে সেভ করে না। 
                      আপনার সকল পোস্ট এবং প্রোফাইল তথ্য শুধুমাত্র আপনার এই ব্রাউজারের লোকাল স্টোরেজে জমা থাকে।
                    </p>
                  </div>
                  <ul className={`list-disc list-inside text-[13px] space-y-2 font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    <li className="text-rose-400">ব্রাউজারের ক্যাশ (Cache) বা স্টোরেজ ক্লিয়ার করলে আপনার সকল তথ্য চিরতরে মুছে যাবে।</li>
                    <li>তথ্যগুলো কোনো সার্ভারে জমা না থাকায় আপনার পোস্টগুলো যেকোনো সময় হারিয়ে যেতে পারে।</li>
                    <li>আপনার তথ্য অন্য কোনো ডিভাইস বা ব্রাউজার থেকে পাওয়া সম্ভব নয়।</li>
                    <li>অত্যন্ত গুরুত্বপূর্ণ কোনো তথ্য থাকলে তার ব্যাকআপ নিজ দায়িত্বে রাখার অনুরোধ রইল।</li>
                  </ul>
                </div>
              </section>
            </div>
          )}
        </div>
      </main>

      {/* Right Panel - Desktop */}
      <aside className={`hidden lg:flex flex-col w-80 border-l ${borderClass} p-6 sticky top-0 h-screen overflow-y-auto custom-scrollbar z-10 glass`}>
        <div className={`rounded-3xl p-6 mb-6 ${isDark ? 'bg-indigo-500/5' : 'bg-indigo-50'} border border-indigo-500/10 premium-shadow`}>
          <h2 className="text-sm font-black uppercase tracking-[0.2em] mb-6 text-indigo-500">Analytics</h2>
          <div className="space-y-5">
            <InsightItem title="Echoes Shared" value={posts.length} color="indigo" />
            <InsightItem title="Gifted Flowers" value="1.0M" color="pink" />
            <InsightItem title="Mental Relief" value="High" color="emerald" />
          </div>
        </div>

        <div className={`rounded-3xl p-6 ${isDark ? 'bg-slate-900/40' : 'bg-white'} border ${borderClass} premium-shadow`}>
          <h2 className="text-sm font-black uppercase tracking-[0.2em] mb-6 opacity-60">Soul Whispers</h2>
          <ul className="space-y-6">
            <WhisperItem text="Healing isn't linear; it's a unique spiral of growth." />
            <WhisperItem text="Every breath is a fresh start for your soul." />
            <WhisperItem text="This is your safe harbor. The noise stops here." />
          </ul>
        </div>
        
        <div className="mt-8 px-4 text-center">
           <p className={`text-[10px] ${mutedText} font-bold uppercase tracking-widest`}>Handcrafted for mental peace</p>
           <p className={`text-[9px] ${mutedText} mt-1`}>&copy; 2024 MyWorld Sanctuary</p>
        </div>
      </aside>

      {/* Bottom Nav - Mobile */}
      <nav className={`md:hidden fixed bottom-6 left-6 right-6 ${isDark ? 'bg-slate-950/90' : 'bg-white/95'} glass border ${borderClass} h-16 rounded-[2rem] flex items-center justify-around z-50 premium-shadow`}>
        <button onClick={() => setActiveTab('home')} className={`p-3 rounded-2xl transition-all active:scale-75 ${activeTab === 'home' ? 'text-indigo-500 bg-indigo-500/10' : mutedText}`}>
          <HomeIcon size={24} />
        </button>
        <button onClick={() => setActiveTab('profile')} className={`p-3 rounded-2xl transition-all active:scale-75 ${activeTab === 'profile' ? 'text-indigo-500 bg-indigo-500/10' : mutedText}`}>
          <UserIcon size={24} />
        </button>
        <button onClick={() => setActiveTab('settings')} className={`p-3 rounded-2xl transition-all active:scale-75 ${activeTab === 'settings' ? 'text-indigo-500 bg-indigo-500/10' : mutedText}`}>
          <SettingsIcon size={24} />
        </button>
      </nav>
    </div>
  );
};

const NavItem: React.FC<{ icon: React.ReactNode, label: string, active: boolean, onClick: () => void, isDark: boolean }> = ({ icon, label, active, onClick, isDark }) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-4 px-5 py-3.5 rounded-2xl text-[15px] font-bold transition-all ${
      active ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/30 translate-x-1' : isDark ? 'hover:bg-slate-800/50' : 'hover:bg-slate-100'
    }`}
  >
    {React.cloneElement(icon as React.ReactElement, { size: 20 })}
    <span className="truncate max-w-[140px]">{label}</span>
  </button>
);

const PostCard: React.FC<{ post: Post, profile: UserProfile, onDelete: () => void, isDark: boolean }> = ({ post, profile, onDelete, isDark }) => {
  const mutedText = isDark ? "text-slate-500" : "text-slate-400";
  const borderClass = isDark ? "border-slate-800/60" : "border-slate-200/80";

  const stats = useMemo(() => ({
    echoes: (Math.floor(Math.random() * 4000) + 1000).toLocaleString('en-US', { notation: 'compact' }),
    pulses: (Math.floor(Math.random() * 40000) + 10000).toLocaleString('en-US', { notation: 'compact' }),
  }), [post.id]);

  return (
    <div className={`p-4 md:p-5 mb-2 rounded-[2rem] md:rounded-[2.5rem] ${isDark ? 'bg-slate-900/30 hover:bg-slate-800/40' : 'bg-white hover:bg-slate-50/80'} transition-all group relative border ${isDark ? 'border-slate-800/50' : 'border-slate-100'} premium-shadow`}>
      <div className="flex gap-4">
        <img src={profile.avatar} className="w-10 h-10 md:w-12 md:h-12 rounded-2xl object-cover shrink-0 shadow-md ring-2 ring-slate-800/10" alt="Avatar" />
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start">
            <div className="flex flex-col mb-1 min-w-0">
              <span className="font-extrabold text-[15px] tracking-tight truncate">{profile.name}</span>
              <span className={`${mutedText} text-[10px] md:text-[11px] font-bold uppercase tracking-widest opacity-60 truncate`}>@{profile.handle} • {new Date(post.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <div className="flex items-center gap-1 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
               <button className={`p-1.5 ${mutedText} hover:text-indigo-500 rounded-lg hover:bg-indigo-500/10 transition-all`}>
                  <MoreHorizontalIcon size={16} />
               </button>
               <button 
                 onClick={onDelete}
                 className="p-1.5 text-slate-500 hover:text-rose-500 rounded-lg hover:bg-rose-500/10 transition-all active:scale-90"
               >
                 <Trash2Icon size={16} />
               </button>
            </div>
          </div>
          <p className="mt-2 md:mt-3 text-[15px] md:text-[16px] leading-relaxed font-medium tracking-tight whitespace-pre-wrap">
            {post.content}
          </p>

          <div className={`flex justify-start gap-6 md:gap-10 mt-5 md:mt-6 ${mutedText}`}>
            <button className="flex items-center gap-2 hover:text-indigo-500 transition-colors group/btn">
              <MessageCircleIcon size={16} className="group-hover/btn:scale-110 transition-transform" />
              <span className="text-[9px] md:text-[10px] font-black uppercase tracking-widest">{stats.echoes}</span>
            </button>
            <button className="flex items-center gap-2 hover:text-rose-500 transition-colors group/btn">
              <HeartIcon size={16} className="group-hover/btn:scale-110 transition-transform group-hover/btn:fill-rose-500" />
              <span className="text-[9px] md:text-[10px] font-black uppercase tracking-widest">{stats.pulses}</span>
            </button>
            <button className="flex items-center gap-2 hover:text-sky-500 transition-colors group/btn">
              <Share2Icon size={16} className="group-hover/btn:scale-110 transition-transform" />
            </button>
          </div>

          {/* Premium AI Reply Comment */}
          <div className="mt-6 md:mt-8 flex gap-3 md:gap-4 animate-in fade-in slide-in-from-top-4 duration-1000">
             <div className="flex flex-col items-center">
                <div className="w-[2px] h-4 md:h-6 bg-indigo-500/10 mb-2 rounded-full"></div>
                <div className="w-10 h-10 md:w-11 md:h-11 rounded-2xl bg-brand p-[1px] shadow-lg shadow-indigo-500/10">
                  <div className={`w-full h-full rounded-[0.95rem] ${isDark ? 'bg-slate-900' : 'bg-white'} flex items-center justify-center`}>
                    <SparklesIcon size={16} className="text-indigo-500 animate-pulse-soft" />
                  </div>
                </div>
             </div>
             <div className="flex-1">
                <div className={`mt-6 md:mt-8 ${isDark ? 'bg-indigo-500/5' : 'bg-slate-100/40'} rounded-[1.5rem] md:rounded-[1.8rem] p-4 md:p-6 border ${isDark ? 'border-indigo-500/10' : 'border-slate-200/60'} relative`}>
                   <div className="flex items-center justify-between mb-2 md:mb-3">
                     <div className="flex flex-col">
                        <span className="font-black text-[13px] md:text-[14px] text-indigo-500 tracking-tight">Soul Companion</span>
                        <span className={`text-[8px] md:text-[9px] ${mutedText} uppercase font-black tracking-[0.2em] opacity-50`}>Guardian Mind</span>
                     </div>
                   </div>
                   {post.isGeneratingAI ? (
                      <div className="flex items-center gap-2 py-1">
                        <div className="flex space-x-2">
                          <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                          <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '200ms' }}></div>
                          <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '400ms' }}></div>
                        </div>
                      </div>
                   ) : (
                      <p className={`text-[14px] md:text-[15px] leading-relaxed font-semibold italic ${isDark ? 'text-slate-300' : 'text-slate-800'}`}>
                        "{post.aiFeedback}"
                      </p>
                   )}
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ label: string, value: string | number, icon: React.ReactNode }> = ({ label, value, icon }) => (
  <div className="bg-indigo-500/5 border border-indigo-500/10 rounded-[1.5rem] md:rounded-[2rem] p-3 md:p-6 hover:bg-indigo-500/10 transition-all cursor-default min-w-0 group/stat">
    <div className="flex items-center gap-1.5 md:gap-3 text-indigo-500 mb-2 md:mb-3 opacity-80 group-hover/stat:opacity-100 transition-opacity">
      <div className="p-1.5 md:p-2 bg-indigo-500/10 rounded-lg shrink-0">
        {React.cloneElement(icon as React.ReactElement, { size: 12 })}
      </div>
      <span className="text-[8px] md:text-[10px] uppercase font-black tracking-[0.1em] md:tracking-[0.2em] truncate">{label}</span>
    </div>
    <span className="text-xl md:text-3xl font-black block truncate tracking-tighter leading-none">{value}</span>
  </div>
);

const InputGroup: React.FC<{ label: string, value: string, onChange: (v: string) => void, borderClass: string, mutedText: string }> = ({ label, value, onChange, borderClass, mutedText }) => (
  <div>
    <label className={`block text-[11px] uppercase tracking-[0.2em] font-black ${mutedText} mb-3`}>{label}</label>
    <input 
      type="text" 
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full bg-slate-500/5 border ${borderClass} rounded-2xl px-5 py-4 font-bold focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all`}
    />
  </div>
);

const InsightItem: React.FC<{ title: string, value: string | number, color: string }> = ({ title, value, color }) => {
  const colorMap: Record<string, string> = {
    indigo: "text-indigo-500 bg-indigo-500/10",
    pink: "text-pink-500 bg-pink-500/10",
    emerald: "text-emerald-500 bg-emerald-500/10",
  };
  return (
    <div className="flex items-center justify-between p-1">
      <span className="text-[12px] font-bold text-slate-500">{title}</span>
      <div className={`px-3 py-1 rounded-lg ${colorMap[color]} text-[13px] font-black`}>{value}</div>
    </div>
  );
};

const WhisperItem: React.FC<{ text: string }> = ({ text }) => (
  <li className="flex gap-4 group">
    <div className="w-1 h-auto bg-indigo-500/20 rounded-full group-hover:bg-indigo-500 transition-colors"></div>
    <span className="text-[13px] leading-relaxed font-medium opacity-70 group-hover:opacity-100 transition-opacity italic">"{text}"</span>
  </li>
);

export default App;
