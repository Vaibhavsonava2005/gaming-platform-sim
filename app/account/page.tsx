'use client';
import { useUser } from '@/context/UserContext';
import { User, LogOut, ChevronRight, Settings, HelpCircle, Shield } from 'lucide-react';

export default function AccountPage() {
    const { phoneNumber, balance, logout } = useUser();

    return (
        <div className="bg-gray-50 min-h-screen pb-20">
            <div className="bg-red-600 text-white p-6 pt-10 rounded-b-3xl">
                <div className="flex items-center space-x-4 mb-6">
                    <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-2xl font-bold">
                        {phoneNumber ? phoneNumber.slice(-2) : 'U'}
                    </div>
                    <div>
                        <h2 className="font-bold text-lg">Member {phoneNumber?.slice(0, 5)}***</h2>
                        <p className="text-red-100 text-sm">UID: {Math.floor(Math.random() * 1000000)}</p>
                    </div>
                </div>
                <div className="flex justify-between items-center bg-white/10 p-4 rounded-xl">
                    <div>
                        <p className="text-xs text-red-100">Total Balance</p>
                        <p className="text-2xl font-bold">₹{balance.toFixed(2)}</p>
                    </div>
                    <button className="bg-white text-red-600 px-4 py-1.5 rounded-full text-sm font-bold shadow-sm">
                        Top Up
                    </button>
                </div>
            </div>

            <div className="p-4 space-y-3 -mt-4 relative z-10">
                {[
                    { icon: User, label: 'Profile' },
                    { icon: Shield, label: 'Security' },
                    { icon: Settings, label: 'Settings' },
                    { icon: HelpCircle, label: 'Help Center' },
                ].map((item) => (
                    <div key={item.label} className="bg-white p-4 rounded-xl flex items-center justify-between shadow-sm">
                        <div className="flex items-center space-x-3 text-gray-700">
                            <item.icon className="w-5 h-5 text-red-500" />
                            <span className="font-medium">{item.label}</span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-gray-300" />
                    </div>
                ))}

                <button
                    onClick={logout}
                    className="w-full bg-white p-4 rounded-xl flex items-center justify-center space-x-2 text-red-500 font-bold shadow-sm mt-6"
                >
                    <LogOut className="w-5 h-5" />
                    <span>Log Out</span>
                </button>
            </div>
        </div>
    );
}
