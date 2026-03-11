'use client';
import { useState, useEffect, useRef } from 'react';
import { useUser } from '@/context/UserContext';
import { ChevronLeft, Coins, Trophy } from 'lucide-react';
import Link from 'next/link';
import clsx from 'clsx';

// Game Constants
const MAX_SIMULATED_MULTIPLIER = 100.00;

type GamePhase = 'CONNECTING' | 'WAITING' | 'FLYING' | 'CRASHED';

interface GameHistory {
    id: string;
    multiplier: number;
    color: 'blue' | 'purple' | 'pink';
}

export default function AviatorPage() {
    const { balance, deposit, withdraw } = useUser();
    const [phase, setPhase] = useState<GamePhase>('CONNECTING');
    const [multiplier, setMultiplier] = useState(1.00);
    const [crashPoint, setCrashPoint] = useState(0);
    const [history, setHistory] = useState<GameHistory[]>([]);

    // Betting State
    const [betAmount, setBetAmount] = useState(10);
    const [hasBet, setHasBet] = useState(false); // Bet placed for NEXT round
    const [activeBet, setActiveBet] = useState<number | null>(null); // Bet participating in CURRENT round
    const [winnings, setWinnings] = useState<number | null>(null); // Winnings for this round

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const requestRef = useRef<number | null>(null);
    const startTimeRef = useRef<number>(0);

    // --- Game Logic ---
    const generateCrashPoint = () => {
        const r = Math.random();
        let crash = 1 / (1 - r);
        if (crash > MAX_SIMULATED_MULTIPLIER) crash = MAX_SIMULATED_MULTIPLIER;
        if (Math.random() < 0.1) crash = 1.00 + Math.random() * 0.1; // 10% instant crash
        return parseFloat(crash.toFixed(2));
    };

    const startGame = () => {
        const cp = generateCrashPoint();
        setCrashPoint(cp);
        setPhase('FLYING');
        setMultiplier(1.00);
        setWinnings(null);
        startTimeRef.current = Date.now();

        if (hasBet) {
            if (withdraw(betAmount)) {
                setActiveBet(betAmount);
                setHasBet(false);
            } else {
                setHasBet(false);
                alert("Insufficient balance for bet!");
            }
        }
    };

    const endGame = () => {
        setPhase('CRASHED');
        setActiveBet(null);

        const newRecord: GameHistory = {
            id: Date.now().toString(),
            multiplier: multiplier,
            color: multiplier < 2 ? 'blue' : multiplier < 10 ? 'purple' : 'pink'
        };
        setHistory(prev => [newRecord, ...prev].slice(0, 15));

        setTimeout(() => {
            setPhase('WAITING');
            setTimeout(startGame, 3000);
        }, 2000);
    };

    // Game Loop
    useEffect(() => {
        if (phase === 'FLYING') {
            const animate = () => {
                const now = Date.now();
                const elapsed = (now - startTimeRef.current) / 1000;
                const textMultiplier = Math.pow(Math.E, 0.06 * elapsed * 2.5);

                if (textMultiplier >= crashPoint) {
                    setMultiplier(crashPoint);
                    endGame();
                } else {
                    setMultiplier(textMultiplier);
                    requestRef.current = requestAnimationFrame(animate);
                }
            };
            requestRef.current = requestAnimationFrame(animate);
        }
        return () => cancelAnimationFrame(requestRef.current!);
    }, [phase, crashPoint]);

    // Initial Start
    useEffect(() => {
        setPhase('WAITING');
        setTimeout(startGame, 1000);
        return () => cancelAnimationFrame(requestRef.current!);
    }, []);

    // Canvas Drawing
    const starsRef = useRef<{ x: number, y: number, speed: number, size: number }[]>([]);

    // Initialize stars
    useEffect(() => {
        starsRef.current = Array.from({ length: 50 }, () => ({
            x: Math.random() * 800,
            y: Math.random() * 600,
            speed: Math.random() * 2 + 1,
            size: Math.random() * 2
        }));
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const w = canvas.width;
        const h = canvas.height;

        const draw = () => {
            ctx.clearRect(0, 0, w, h);

            // 1. Background (Starfield)
            ctx.fillStyle = '#0F1923';
            ctx.fillRect(0, 0, w, h);

            // Draw moving stars
            ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            starsRef.current.forEach(star => {
                ctx.beginPath();
                ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
                ctx.fill();

                // Move stars (Parallax)
                if (phase === 'FLYING') {
                    star.x -= star.speed * (Math.min(multiplier, 5)); // Speed up with plane
                    star.y += star.speed * 0.5;
                }

                // Wrap around
                if (star.x < 0) star.x = w;
                if (star.y > h) star.y = 0;
            });

            // 2. Axes / Grid
            const padding = 30;
            ctx.beginPath();
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 1;
            ctx.moveTo(padding, padding);
            ctx.lineTo(padding, h - padding);
            ctx.lineTo(w - padding, h - padding);
            ctx.stroke();

            // 3. Curve & Plane
            if (phase === 'FLYING' || phase === 'CRASHED') {
                // Calculate Coordinates
                // x = time based, y = multiplier based
                const progressWidth = Math.min((multiplier - 1) / 10, 1); // Capped width progress for visual
                const endX = padding + (w - 2 * padding) * progressWidth;

                // Height calculation (non-linear for effect)
                // log scale effect: as mult gets high, visual height slows down
                const visualMult = Math.min(multiplier, 10); // cap visual height at 10x
                const endY = (h - padding) - ((h - 2 * padding) * (Math.log(visualMult) / Math.log(10)));

                // Draw Red Area Under Curve
                ctx.beginPath();
                ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
                ctx.moveTo(padding, h - padding);
                // Quadratic control point for "Swoosh"
                const cpX = padding + (endX - padding) * 0.5;
                const cpY = h - padding;
                ctx.quadraticCurveTo(cpX, cpY, endX, endY);
                ctx.lineTo(endX, h - padding);
                ctx.closePath();
                ctx.fill();

                // Draw Stroke
                ctx.beginPath();
                ctx.lineWidth = 4;
                ctx.strokeStyle = '#ef4444';
                ctx.moveTo(padding, h - padding);
                ctx.quadraticCurveTo(cpX, cpY, endX, endY);
                ctx.stroke();

                // Draw REAL PLANE (SVG Path)
                ctx.save();
                ctx.translate(endX, endY);

                // Rotate plane slightly based on ascent
                const angle = -Math.PI / 8; // -22.5 deg tilt up
                ctx.rotate(angle);

                // Plane Shape
                ctx.beginPath();
                ctx.fillStyle = '#ef4444';
                // Simple Fighter Jet / Paper Plane shape relative to 0,0
                // Scale it up
                const scale = 1.5;
                ctx.scale(scale, scale);

                ctx.moveTo(-10, 5);
                ctx.lineTo(10, 0); // Nose
                ctx.lineTo(-10, -5);
                ctx.lineTo(-6, 0);
                ctx.closePath();

                ctx.shadowColor = '#ef4444';
                ctx.shadowBlur = 10;
                ctx.fill();

                // Trails
                if (phase === 'FLYING') {
                    ctx.beginPath();
                    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
                    ctx.lineWidth = 1;
                    ctx.moveTo(-12, -2);
                    ctx.lineTo(-20 + Math.random() * -5, -2);
                    ctx.moveTo(-12, 2);
                    ctx.lineTo(-20 + Math.random() * -5, 2);
                    ctx.stroke();
                }

                ctx.restore();
            }

            // Re-call for animation
            if (phase === 'FLYING') {
                requestAnimationFrame(draw);
            }
        };

        const animId = requestAnimationFrame(draw);
        return () => cancelAnimationFrame(animId);

    }, [phase, multiplier]); // Re-bind when phase changes to keep animation loop clean

    const handleBet = () => {
        if (hasBet) setHasBet(false);
        else setHasBet(true);
    };

    const handleCashOut = () => {
        if (activeBet && phase === 'FLYING') {
            const winAmount = activeBet * multiplier;
            deposit(winAmount);
            setWinnings(winAmount);
            setActiveBet(null);
        }
    };

    return (
        <div className="bg-[#0F1923] min-h-screen text-white pb-20 font-sans flex flex-col">
            {/* Header */}
            <div className="bg-[#18242E] p-4 flex justify-between items-center shadow-lg border-b border-gray-700 z-20">
                <div className="flex items-center space-x-3">
                    <Link href="/"><ChevronLeft className="w-6 h-6 text-gray-400" /></Link>
                    <span className="font-black text-red-500 text-2xl italic tracking-tighter shadow-red-500/20 drop-shadow-md">AVIA<span className="text-white">TOR</span></span>
                </div>
                <div className="bg-black/60 px-4 py-2 rounded-full flex items-center space-x-3 border border-gray-600 shadow-inner">
                    <span className="text-green-400 text-lg font-black font-mono">₹{balance.toFixed(2)}</span>
                    <Coins className="w-5 h-5 text-yellow-500 fill-current" />
                </div>
            </div>

            {/* History Bar */}
            <div className="bg-[#151E27] p-3 flex space-x-3 overflow-x-auto scrollbar-hide border-b border-black/40 shadow-inner">
                {history.map((h) => (
                    <div key={h.id} className={clsx("px-3 py-1 rounded-lg border min-w-[4rem] text-center font-mono font-black text-sm transition-all hover:scale-105 cursor-pointer",
                        h.color === 'blue' ? "text-blue-400 border-blue-500/30 bg-blue-500/10" :
                            h.color === 'purple' ? "text-purple-400 border-purple-500/30 bg-purple-500/10" :
                                "text-pink-400 border-pink-500/30 bg-pink-500/10 shadow-pink-500/20 shadow-md"
                    )}>
                        {h.multiplier.toFixed(2)}x
                    </div>
                ))}
            </div>

            {/* Game Stage */}
            <div className="relative flex-1 bg-[#0F1923] overflow-hidden min-h-[300px]">
                <canvas
                    ref={canvasRef}
                    width={800} // Higher res canvas internally
                    height={500}
                    className="w-full h-full object-cover"
                />

                {/* Center Stats Overlay */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    {phase === 'WAITING' && (
                        <div className="text-center scale-110">
                            <p className="text-gray-400 text-lg font-bold mb-3 uppercase tracking-widest drop-shadow-md">Next Round In</p>
                            <div className="w-48 h-2 bg-gray-700 rounded-full overflow-hidden mx-auto shadow-inner border border-gray-600">
                                <div className="h-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)] animate-[width_3s_linear]" style={{ width: '100%' }}></div>
                            </div>
                        </div>
                    )}

                    {phase === 'FLYING' && (
                        <div className="text-7xl md:text-8xl font-black tabular-nums transition-all duration-75 text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.3)] tracking-tighter">
                            {multiplier.toFixed(2)}x
                        </div>
                    )}

                    {phase === 'CRASHED' && (
                        <div className="flex flex-col items-center animate-pop-in">
                            <p className="text-red-500 font-bold text-xl uppercase mb-2 tracking-widest drop-shadow-md">Flew Away</p>
                            <div className="text-7xl md:text-8xl font-black tabular-nums text-red-500 drop-shadow-[0_0_20px_rgba(239,68,68,0.5)]">
                                {multiplier.toFixed(2)}x
                            </div>
                        </div>
                    )}
                </div>

                {/* Cash Out Popup Overlay (Success) */}
                {winnings && (
                    <div className="absolute top-10 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-8 py-4 rounded-2xl border-2 border-green-300 shadow-[0_0_30px_rgba(34,197,94,0.6)] flex flex-col items-center z-30 animate-slide-up bg-gradient-to-br from-green-500 to-green-600">
                        <span className="text-sm font-bold uppercase tracking-wide opacity-90">You Won</span>
                        <span className="text-4xl font-black mt-1 drop-shadow-md">₹{winnings.toFixed(2)}</span>
                    </div>
                )}
            </div>

            {/* Betting Controls - BIG UI */}
            <div className="p-4 bg-[#18242E] z-10 border-t border-gray-700 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">

                {/* Control Panel Layout */}
                <div className="max-w-xl mx-auto flex flex-col gap-4">

                    {/* Input & Quick Select Group */}
                    <div className="bg-[#0F1923] p-1 rounded-2xl border border-gray-600 flex flex-col relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-2 opacity-50 pointer-events-none">
                            <Trophy className="w-24 h-24 text-gray-800 -rotate-12" />
                        </div>

                        {/* Bet Amount Input */}
                        <div className="relative z-10 p-4">
                            <label className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-2 block">Bet Amount</label>
                            <div className="flex items-center">
                                <div className="bg-black/40 rounded-l-xl p-4 border-y border-l border-gray-600">
                                    <span className="text-xl font-bold text-gray-400">₹</span>
                                </div>
                                <input
                                    type="number"
                                    value={betAmount}
                                    onChange={(e) => setBetAmount(Math.max(0, parseFloat(e.target.value)))}
                                    disabled={!!activeBet || hasBet}
                                    className="w-full bg-[#0F1923] text-white text-3xl font-black py-2 px-4 outline-none border-y border-r border-gray-600 rounded-r-xl focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-all text-center"
                                />
                                {/* Quick +/- Buttons */}
                                <div className="absolute right-4 flex flex-col gap-1 top-8">
                                    <button onClick={() => setBetAmount(p => p + 10)} className="bg-gray-700 w-8 h-6 rounded text-xs hover:bg-gray-600">+</button>
                                    <button onClick={() => setBetAmount(p => Math.max(0, p - 10))} className="bg-gray-700 w-8 h-6 rounded text-xs hover:bg-gray-600">-</button>
                                </div>
                            </div>
                        </div>

                        {/* Quick Chips */}
                        <div className="grid grid-cols-4 gap-2 px-4 pb-4 z-10">
                            {[100, 200, 500, 1000].map(amt => (
                                <button
                                    key={amt}
                                    onClick={() => !hasBet && !activeBet && setBetAmount(amt)}
                                    disabled={!!activeBet || hasBet}
                                    className={clsx("py-2 rounded-lg text-sm font-bold border transition-all active:scale-95 shadow-lg",
                                        betAmount === amt ? "bg-gray-600 text-white border-gray-500 shadow-xl scale-105" : "bg-[#18242E] text-gray-400 border-gray-700 hover:border-gray-500"
                                    )}
                                >
                                    {amt}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* MASSIVE ACTION BUTTON */}
                    <div className="w-full h-24">
                        {activeBet ? (
                            <button
                                onClick={handleCashOut}
                                className="w-full h-full bg-gradient-to-b from-orange-400 to-orange-600 hover:from-orange-300 hover:to-orange-500 text-white rounded-2xl shadow-[0_10px_0_rgb(194,65,12)] active:shadow-none active:translate-y-[10px] transition-all flex flex-col items-center justify-center border-t border-orange-300 ring-2 ring-orange-900/20"
                            >
                                <span className="text-2xl font-black tracking-widest drop-shadow-md">CASH OUT</span>
                                <span className="text-4xl font-black mt-1 drop-shadow-lg tabular-nums">₹{(activeBet * multiplier).toFixed(2)}</span>
                            </button>
                        ) : hasBet ? (
                            <button
                                onClick={handleBet}
                                className="w-full h-full bg-[#D91428] text-white rounded-2xl shadow-[0_10px_0_rgb(153,27,27)] active:shadow-none active:translate-y-[10px] transition-all flex flex-col items-center justify-center border-t border-red-400 opacity-90 grayscale-[0.3]"
                            >
                                <span className="text-xl font-black uppercase tracking-widest opacity-80">Bet Placed</span>
                                <span className="text-sm font-bold mt-1 text-red-200">Waiting for next round...</span>
                                <span className="text-xs font-bold text-white/50 mt-1">(Tap to Cancel)</span>
                            </button>
                        ) : (
                            <button
                                onClick={handleBet}
                                disabled={phase === 'FLYING'}
                                className={clsx("w-full h-full rounded-2xl shadow-[0_10px_0_rgb(21,128,61)] active:shadow-none active:translate-y-[10px] transition-all flex flex-col items-center justify-center border-t",
                                    phase === 'FLYING' || phase === 'CRASHED'
                                        ? "bg-gradient-to-b from-green-500 to-green-700 border-green-400"
                                        : "bg-gradient-to-b from-[#10B981] to-[#047857] border-green-400"
                                )}
                            >
                                <span className="text-4xl font-black tracking-widest drop-shadow-md">BET</span>
                                <span className="text-xs font-bold uppercase tracking-wider opacity-80 mt-1">
                                    {(phase === 'FLYING' || phase === 'CRASHED') ? 'Place for Next Round' : 'Start Game'}
                                </span>
                            </button>
                        )}
                    </div>

                </div>
            </div>
        </div>
    );
}
