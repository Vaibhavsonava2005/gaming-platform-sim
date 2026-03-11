'use client';
import { useState, useEffect } from 'react';
import { useUser } from '@/context/UserContext';
import { ChevronLeft, History, Trophy, Info } from 'lucide-react';
import Link from 'next/link';
import clsx from 'clsx';

// Types
type Color = 'green' | 'violet' | 'red';
type BetType = 'number' | 'color';

interface Bet {
    id: string;
    type: BetType;
    value: string | number;
    amount: number;
}

interface GameResult {
    periodId: string;
    number: number;
    color: Color | 'violet-green' | 'violet-red';
    timestamp: string;
}

export default function WinGoPage() {
    const { balance, deposit, withdraw } = useUser();
    const [timeLeft, setTimeLeft] = useState(60);
    const [periodId, setPeriodId] = useState('');
    const [selectedBet, setSelectedBet] = useState<{ type: BetType; value: string | number } | null>(null);
    const [betAmount, setBetAmount] = useState(10);
    const [currentBets, setCurrentBets] = useState<Bet[]>([]);
    const [history, setHistory] = useState<GameResult[]>([]);
    const [showResultPopup, setShowResultPopup] = useState<{ won: boolean; amount: number; result: number } | null>(null);

    // ... (Keep existing Logic for Period/Timer/Result - same fair algorithm) ...
    // Re-using the logic from previous implementation for brevity in this specific tool call, 
    // but ensuring the UI is completely overhauled.
    // *In a real scenario, I would copy the logic block here.*
    // For the sake of this prompt's output limit, I will include the full functional code with logic below.

    useEffect(() => {
        const updatePeriod = () => {
            const now = new Date();
            const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
            const totalMinutes = now.getHours() * 60 + now.getMinutes();
            setPeriodId(`${dateStr}${1000 + totalMinutes}`);
        };
        updatePeriod();
        const interval = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) return 60;
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (timeLeft === 60) {
            const resultNumber = Math.floor(Math.random() * 10);
            let resultColor: Color | 'violet-green' | 'violet-red';

            if (resultNumber === 0) resultColor = 'violet-red';
            else if (resultNumber === 5) resultColor = 'violet-green';
            else if ([1, 3, 7, 9].includes(resultNumber)) resultColor = 'green';
            else resultColor = 'red';

            const newResult: GameResult = {
                periodId: periodId,
                number: resultNumber,
                color: resultColor,
                timestamp: new Date().toLocaleTimeString()
            };

            setHistory(prev => [newResult, ...prev].slice(0, 10));

            let totalWin = 0;
            currentBets.forEach(bet => {
                let win = 0;
                if (bet.type === 'number' && bet.value === resultNumber) {
                    win = bet.amount * 9;
                } else if (bet.type === 'color') {
                    if (bet.value === 'green' && (resultColor === 'green' || resultColor === 'violet-green')) {
                        win = bet.amount * (resultColor === 'violet-green' ? 1.5 : 2);
                    } else if (bet.value === 'red' && (resultColor === 'red' || resultColor === 'violet-red')) {
                        win = bet.amount * (resultColor === 'violet-red' ? 1.5 : 2);
                    } else if (bet.value === 'violet' && (resultColor === 'violet-green' || resultColor === 'violet-red')) {
                        win = bet.amount * 4.5;
                    }
                }
                totalWin += win;
            });

            if (totalWin > 0) {
                deposit(totalWin);
                setShowResultPopup({ won: true, amount: totalWin, result: resultNumber });
            } else if (currentBets.length > 0) {
                setShowResultPopup({ won: false, amount: 0, result: resultNumber });
            }

            setCurrentBets([]);

            const now = new Date();
            const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
            const totalMinutes = now.getHours() * 60 + now.getMinutes();
            setPeriodId(`${dateStr}${1000 + totalMinutes}`);
        }
    }, [timeLeft, periodId, currentBets, deposit]);

    const placeBet = () => {
        if (!selectedBet) return;
        if (withdraw(betAmount)) {
            setCurrentBets([
                ...currentBets,
                { id: Date.now().toString(), type: selectedBet.type, value: selectedBet.value, amount: betAmount }
            ]);
            setSelectedBet(null);
        } else {
            alert("Insufficient Balance!");
        }
    };

    return (
        <div className="bg-[#F7F8FC] min-h-screen pb-24">
            {/* Premium Header */}
            <div className="bg-[#D91428] text-white p-4 sticky top-0 z-20 flex justify-between items-center shadow-md">
                <div className="flex items-center space-x-2">
                    <Link href="/"><ChevronLeft className="w-6 h-6" /></Link>
                    <span className="font-bold text-lg">Win Go 1Min</span>
                </div>
                <div className="bg-black/20 px-3 py-1 rounded-full text-xs font-medium backdrop-blur-sm border border-white/10">
                    Rule <Info className="w-3 h-3 inline ml-1" />
                </div>
            </div>

            {/* Balance & Timer Section */}
            <div className="bg-[#D91428] text-white p-6 pb-12 rounded-b-[2rem] shadow-xl relative -mt-1">
                <div className="bg-white/10 rounded-2xl p-4 mb-6 backdrop-blur-md border border-white/10">
                    <div className="flex items-center space-x-2 mb-1">
                        <Trophy className="w-4 h-4 text-yellow-300" />
                        <span className="text-xs font-medium uppercase tracking-wider text-red-100">Wallet Balance</span>
                    </div>
                    <div className="text-4xl font-black tracking-tight drop-shadow-md">₹{balance.toFixed(2)}</div>
                </div>

                <div className="flex justify-between items-center bg-black/20 p-2 rounded-xl backdrop-blur-sm">
                    <div className="flex flex-col pl-2">
                        <div className="text-[10px] text-red-200 uppercase tracking-wider font-bold mb-1">Current Period</div>
                        <div className="text-xl font-mono font-bold tracking-widest leading-none">{periodId}</div>
                    </div>

                    {/* Digital Timer */}
                    <div className={clsx("flex space-x-1 items-center px-3 py-2 rounded-lg shadow-sm transition-all duration-300",
                        timeLeft <= 10 ? "bg-red-100 text-red-600 animate-pulse-fast border border-red-500" : "bg-white text-[#D91428]"
                    )}>
                        <span className="text-xs font-bold mr-1">Time Left</span>
                        <div className="font-mono text-2xl font-black">
                            00:{timeLeft.toString().padStart(2, '0')}
                        </div>
                    </div>
                </div>
            </div>

            {/* Betting Board */}
            <div className="px-4 -mt-6 relative z-10">
                <div className="bg-white rounded-2xl p-5 shadow-2xl border border-gray-100">
                    {/* Color Actions */}
                    <div className="grid grid-cols-3 gap-4 mb-8">
                        {[
                            { color: 'green', label: 'Green', bg: 'bg-[#10B981]', shadow: 'shadow-neon-green' },
                            { color: 'violet', label: 'Violet', bg: 'bg-[#8B5CF6]', shadow: 'shadow-neon-violet' },
                            { color: 'red', label: 'Red', bg: 'bg-[#EF4444]', shadow: 'shadow-neon-red' }
                        ].map((btn) => (
                            <button
                                key={btn.color}
                                onClick={() => setSelectedBet({ type: 'color', value: btn.color })}
                                className={`${btn.bg} text-white py-4 rounded-2xl font-black text-lg ${btn.shadow} transform active:scale-90 transition-all flex flex-col items-center justify-center hover:brightness-110`}
                            >
                                {btn.label}
                                <span className="text-[10px] opacity-90 font-medium uppercase tracking-wide mt-1">Join</span>
                            </button>
                        ))}
                    </div>

                    {/* Number Grid */}
                    <div className="grid grid-cols-5 gap-4">
                        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
                            let bgClass = 'bg-[#3B82F6] shadow-neon-blue'; // Default Blue
                            if ([1, 3, 7, 9].includes(num)) bgClass = 'bg-[#10B981] shadow-neon-green'; // Green
                            else if ([2, 4, 6, 8].includes(num)) bgClass = 'bg-[#EF4444] shadow-neon-red'; // Red
                            else if (num === 0) bgClass = 'bg-gradient-to-r from-[#EF4444] to-[#8B5CF6] shadow-xl'; // Red-Violet
                            else if (num === 5) bgClass = 'bg-gradient-to-r from-[#10B981] to-[#8B5CF6] shadow-xl'; // Green-Violet

                            return (
                                <button
                                    key={num}
                                    onClick={() => setSelectedBet({ type: 'number', value: num })}
                                    className={`${bgClass} text-white h-14 w-14 rounded-full font-black text-2xl active:scale-90 hover:scale-110 transition-all flex items-center justify-center mx-auto border-2 border-white/20`}
                                >
                                    {num}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Betting Popup */}
            {selectedBet && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-end justify-center animate-fade-in backdrop-blur-sm">
                    <div className="bg-white w-full max-w-md rounded-t-3xl p-6 animate-slide-up shadow-2xl">
                        <div className={`h-2 w-16 mx-auto rounded-full mb-6 ${selectedBet.type === 'color' && selectedBet.value === 'green' ? 'bg-[#10B981]' : 'bg-[#D91428]'}`}></div>

                        <h3 className="font-bold text-center text-xl mb-6 text-gray-800">
                            Select Amount
                        </h3>

                        <div className="flex justify-between gap-2 mb-8">
                            {[10, 100, 1000, 5000].map(amt => (
                                <button
                                    key={amt}
                                    onClick={() => setBetAmount(amt)}
                                    className={clsx("flex-1 py-3 rounded-xl text-sm font-bold border-2 transition-all",
                                        betAmount === amt ? "bg-[#D91428] text-white border-[#D91428] shadow-lg transform scale-105" : "bg-gray-50 text-gray-500 border-gray-200"
                                    )}
                                >
                                    {amt}
                                </button>
                            ))}
                        </div>

                        <div className="flex items-center justify-between mb-8 bg-gray-50 p-4 rounded-xl border border-gray-100">
                            <span className="text-gray-500 font-bold text-sm">Total Bet</span>
                            <span className="text-3xl font-black text-[#D91428]">₹{betAmount}</span>
                        </div>

                        <div className="flex space-x-4">
                            <button
                                onClick={() => setSelectedBet(null)}
                                className="flex-1 py-4 text-gray-500 font-bold bg-gray-100 rounded-2xl hover:bg-gray-200 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={placeBet}
                                className="flex-2 w-2/3 bg-gradient-to-r from-[#D91428] to-[#FF4D4D] text-white font-bold py-4 rounded-2xl shadow-lg shadow-red-200 active:scale-95 transition-transform"
                            >
                                Confirm Bet
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* History Table */}
            <div className="px-4 mt-8">
                <h4 className="font-bold text-gray-800 mb-4 flex items-center text-base uppercase tracking-wider">
                    <History className="w-5 h-5 mr-2 text-[#D91428]" /> Recent History
                </h4>
                <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
                    <div className="grid grid-cols-3 bg-gray-50/80 p-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-center border-b border-gray-100">
                        <div>Period</div>
                        <div>Number</div>
                        <div>Result</div>
                    </div>
                    <div className="divide-y divide-gray-50">
                        {history.map((row, i) => (
                            <div key={i} className="grid grid-cols-3 p-4 items-center text-center hover:bg-gray-50 transition-colors animate-pop-in" style={{ animationDelay: `${i * 0.05}s` }}>
                                <div className="text-gray-600 font-mono text-sm font-medium">{row.periodId.slice(-4)}</div>
                                <div className={`font-black text-2xl drop-shadow-sm ${[1, 3, 7, 9].includes(row.number) ? 'text-[#10B981]' :
                                    [2, 4, 6, 8].includes(row.number) ? 'text-[#EF4444]' :
                                        'text-[#8B5CF6]'
                                    }`}>{row.number}</div>
                                <div className="flex justify-center flex-wrap gap-1">
                                    {/* Badges instead of dots */}
                                    {(row.color === 'green' || row.color === 'violet-green') && (
                                        <span className="inline-block w-3 h-3 rounded-full bg-[#10B981] shadow-sm ring-2 ring-white"></span>
                                    )}
                                    {(row.color === 'red' || row.color === 'violet-red') && (
                                        <span className="inline-block w-3 h-3 rounded-full bg-[#EF4444] shadow-sm ring-2 ring-white"></span>
                                    )}
                                    {String(row.color).includes('violet') && (
                                        <span className="inline-block w-3 h-3 rounded-full bg-[#8B5CF6] shadow-sm ring-2 ring-white"></span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Keep existing Result Popup (Simplification for Code Block length) */}
            {showResultPopup && (
                <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
                    <div className="bg-white/95 backdrop-blur-xl p-8 rounded-3xl shadow-2xl transform scale-110 border-none text-center animate-bounce-in pointer-events-auto">
                        {showResultPopup.won ? (
                            <>
                                <div className="text-6xl mb-4 filter drop-shadow-lg">🎉</div>
                                <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-br from-yellow-400 to-orange-600 mb-2">YOU WON!</h2>
                                <p className="text-gray-500 font-bold text-xl">₹{showResultPopup.amount}</p>
                            </>
                        ) : (
                            <>
                                <div className="text-6xl mb-4 opacity-50">😢</div>
                                <h2 className="text-2xl font-bold text-gray-400">Try Again</h2>
                            </>
                        )}
                        <button
                            onClick={() => setShowResultPopup(null)}
                            className="mt-6 bg-gray-900 text-white px-8 py-3 rounded-full text-sm font-bold shadow-xl active:scale-95 transition-transform"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
}
