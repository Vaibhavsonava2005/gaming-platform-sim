'use client';
import { useUser } from '@/context/UserContext';
import { Wallet, CreditCard, ArrowUpRight, ArrowDownLeft, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

export default function WalletPage() {
    const { balance, deposit } = useUser();
    const [amount, setAmount] = useState('');
    const [channel, setChannel] = useState<'UPI' | 'CASH'>('UPI');
    const [processing, setProcessing] = useState(false);

    const handleDeposit = () => {
        const val = parseFloat(amount);
        if (val > 0) {
            setProcessing(true);

            // Simulate processing time
            setTimeout(() => {
                deposit(val);
                setProcessing(false);
                setAmount('');

                if (channel === 'CASH') {
                    alert(`Cash Deposit Request for ₹${val} submitted! Agent will contact you shortly.`);
                } else {
                    alert(`UPI Deposit of ₹${val} Successful!`);
                }
            }, 1500);
        }
    };

    return (
        <div className="pb-20 bg-gray-50 min-h-screen">
            {/* Header */}
            <div className="bg-[#D91428] text-white p-4 sticky top-0 z-10 flex items-center shadow-md">
                <Link href="/">
                    <ChevronLeft className="w-6 h-6 mr-2" />
                </Link>
                <h1 className="font-bold text-lg">Recharge</h1>
            </div>

            <div className="p-4 space-y-6">
                {/* Balance Card */}
                <div className="bg-gradient-to-r from-[#D91428] to-[#F1556C] text-white p-6 rounded-2xl shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-fullblur-2xl -mr-10 -mt-10"></div>
                    <div className="flex items-center space-x-2 mb-2 text-red-100">
                        <Wallet className="w-5 h-5" />
                        <span className="text-sm font-medium">Total Balance</span>
                    </div>
                    <div className="text-4xl font-bold mb-4">
                        ₹{balance.toFixed(2)}
                    </div>
                </div>

                {/* Amount Selection */}
                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                    <h2 className="font-bold text-gray-800 mb-4 text-sm flex items-center">
                        <CreditCard className="w-4 h-4 mr-2 text-red-500" />
                        DEPOSIT AMOUNT
                    </h2>

                    <div className="grid grid-cols-3 gap-3 mb-6">
                        {[100, 500, 1000, 2000, 5000, 10000].map((val) => (
                            <button
                                key={val}
                                onClick={() => setAmount(val.toString())}
                                className={`py-2 px-2 border rounded-lg text-sm font-bold transition-all ${amount === val.toString() ? 'bg-red-50 border-red-500 text-red-600' : 'border-gray-200 text-gray-600 hover:border-red-300'}`}
                            >
                                ₹{val}
                            </button>
                        ))}
                    </div>

                    <div className="relative mb-6">
                        <span className="absolute left-4 top-3.5 text-gray-400 font-bold">₹</span>
                        <input
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="Enter amount"
                            className="w-full bg-gray-50 font-bold text-xl py-3 pl-8 pr-4 rounded-xl outline-none focus:ring-2 focus:ring-red-500 transition-all text-gray-800"
                        />
                    </div>
                </div>

                {/* Payment Channel */}
                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                    <h2 className="font-bold text-gray-800 mb-4 text-sm uppercase tracking-wide">Select Channel</h2>

                    <div className="space-y-3">
                        <div
                            onClick={() => setChannel('UPI')}
                            className={`flex items-center p-3 border rounded-xl cursor-pointer transition-all ${channel === 'UPI' ? 'border-red-500 bg-red-50/50' : 'border-gray-200 hover:bg-gray-50'}`}
                        >
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mr-3 ${channel === 'UPI' ? 'border-red-500' : 'border-gray-300'}`}>
                                {channel === 'UPI' && <div className="w-2.5 h-2.5 bg-red-500 rounded-full" />}
                            </div>
                            <div className="flex-1">
                                <span className="block font-bold text-gray-900">UPI Fast</span>
                                <span className="text-xs text-gray-500">GooglePe, PhonePe, Paytm</span>
                            </div>
                            <span className="text-xs font-bold text-green-600 bg-green-100 px-2 py-1 rounded">Recommended</span>
                        </div>

                        <div
                            onClick={() => setChannel('CASH')}
                            className={`flex items-center p-3 border rounded-xl cursor-pointer transition-all ${channel === 'CASH' ? 'border-red-500 bg-red-50/50' : 'border-gray-200 hover:bg-gray-50'}`}
                        >
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mr-3 ${channel === 'CASH' ? 'border-red-500' : 'border-gray-300'}`}>
                                {channel === 'CASH' && <div className="w-2.5 h-2.5 bg-red-500 rounded-full" />}
                            </div>
                            <div className="flex-1">
                                <span className="block font-bold text-gray-900">Cash / Offline</span>
                                <span className="text-xs text-gray-500">Contact Agent for Cash Deposit</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Action Button */}
                <button
                    onClick={handleDeposit}
                    disabled={!amount || parseFloat(amount) <= 0 || processing}
                    className="w-full bg-gradient-to-r from-[#D91428] to-[#F1556C] text-white font-bold text-lg py-4 rounded-full shadow-lg shadow-red-500/30 transform active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
                >
                    {processing ? (
                        <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                        `Deposit ₹${amount || '0'} ` + (channel === 'CASH' ? '(Offline)' : '')
                    )}
                </button>

                <p className="text-center text-xs text-gray-400 mt-4">
                    Secure 256-bit Encrypted Transaction
                </p>
            </div>
        </div>
    );
}
