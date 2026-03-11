'use client';
import { useUser } from '@/context/UserContext';
import { Gamepad2, Trophy, Flame, Wallet, Volume2, Download } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function Home() {
  const { isLoggedIn, balance } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isLoggedIn) {
      router.push('/login');
    }
  }, [isLoggedIn, router]);

  if (!isLoggedIn) return null;

  // Games config with realistic styling
  const games = [
    { title: 'Win Go', subtitle: 'Guess Number', icon: Trophy, bg: 'bg-gradient-to-br from-[#6366F1] to-[#818CF8]', link: '/wingo' },
    { title: 'Aviator', subtitle: 'Crash Bet', icon: Flame, bg: 'bg-gradient-to-br from-[#EF4444] to-[#F87171]', link: '/aviator' },
    { title: 'Trx Win', subtitle: 'TRX Hash', icon: Gamepad2, bg: 'bg-gradient-to-br from-[#10B981] to-[#34D399]', link: '#' },
    { title: '5D Lotre', subtitle: 'Lottery', icon: Trophy, bg: 'bg-gradient-to-br from-[#F59E0B] to-[#FBBF24]', link: '#' },
  ];

  return (
    <div className="bg-[#F7F8FC] min-h-screen pb-24">
      {/* Header Banner */}
      <div className="bg-[#D91428] text-white p-6 pb-12 rounded-b-[2.5rem] shadow-xl relative overflow-hidden">
        {/* Abstract Background Shapes */}
        <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-white opacity-5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-40 h-40 bg-yellow-400 opacity-10 rounded-full blur-2xl"></div>

        <div className="relative z-10 flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl font-black italic tracking-wider drop-shadow-md">91 CLUB</h1>
            <p className="text-xs text-red-200 font-medium">Fair & Fast Gaming</p>
          </div>
          <div className="flex space-x-3">
            <button className="bg-white/10 p-2 rounded-full backdrop-blur-sm"><Download className="w-5 h-5" /></button>
            <button className="bg-white/10 p-2 rounded-full backdrop-blur-sm"><Volume2 className="w-5 h-5" /></button>
          </div>
        </div>

        {/* Balance Card */}
        <div className="bg-white text-gray-800 p-5 rounded-2xl shadow-lg mx-auto relative z-20 flex justify-between items-center -mb-20">
          <div>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Total Balance</p>
            <h2 className="text-3xl font-black text-[#D91428]">₹{balance.toFixed(2)}</h2>
            <p className="text-[10px] text-gray-400 mt-1">Wallet ID: 88***21</p>
          </div>
          <div className="flex flex-col space-y-2">
            <Link href="/wallet" className="bg-gradient-red text-white px-6 py-2 rounded-full text-sm font-bold shadow-red-200 shadow-lg text-center active:scale-95 transition-transform">
              Wallet
            </Link>
            <Link href="/wallet" className="text-xs text-gray-400 text-center font-medium">
              Withdraw
            </Link>
          </div>
        </div>
      </div>

      <div className="pt-24 px-4">
        {/* Marquee */}
        <div className="bg-white py-3 px-4 rounded-full shadow-sm mb-6 flex items-center space-x-3 border border-gray-100">
          <Volume2 className="w-4 h-4 text-[#D91428]" />
          <div className="overflow-hidden flex-1">
            <p className="text-xs text-gray-600 font-medium whitespace-nowrap animate-marquee">
              🎉 Member 98***32 just won ₹50,000 in WinGo! • Sign up bonus active! 🚀
            </p>
          </div>
        </div>

        {/* Game Grid */}
        <div className="grid grid-cols-2 gap-4">
          {games.map((game) => (
            <Link href={game.link} key={game.title} className={`${game.bg} p-4 rounded-2xl shadow-lg text-white relative overflow-hidden group min-h-[140px] flex flex-col justify-between`}>
              <div className="absolute top-0 right-0 w-24 h-24 bg-white opacity-10 rounded-full -mr-8 -mt-8"></div>

              <div className="bg-white/20 w-10 h-10 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <game.icon className="w-6 h-6 text-white" />
              </div>

              <div>
                <h3 className="font-black text-xl tracking-tight">{game.title}</h3>
                <p className="text-xs text-white/80 font-medium">{game.subtitle}</p>
              </div>

              <div className="absolute bottom-3 right-3 bg-white text-gray-800 text-[10px] font-bold px-3 py-1 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
                Play Now
              </div>
            </Link>
          ))}
        </div>

        {/* Promotional Banner */}
        <div className="mt-6 bg-[#F2C94C] rounded-2xl p-4 flex items-center justify-between shadow-lg relative overflow-hidden">
          <div className="absolute inset-0 bg-yellow-500 opacity-20 pattern-dots"></div>
          <div className="relative z-10 text-gray-900">
            <h4 className="font-bold text-lg">Invite Friends</h4>
            <p className="text-xs font-medium opacity-80">Earn up to ₹1000/friend</p>
          </div>
          <div className="relative z-10 bg-gray-900 text-yellow-400 px-4 py-2 rounded-lg font-bold text-xs shadow-md">
            Go Invite
          </div>
        </div>
      </div>
    </div>
  );
}
