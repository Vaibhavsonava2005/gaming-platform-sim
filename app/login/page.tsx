'use client';
import { useState } from 'react';
import { useUser } from '@/context/UserContext';
import { Smartphone, Lock } from 'lucide-react';

export default function LoginPage() {
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const { login } = useUser();

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (phone.length >= 10 && password.length > 0) {
            login(phone);
        } else {
            alert("Please enter valid credentials");
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] px-6">
            <div className="w-full max-w-sm">
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-bold text-red-600 mb-2">91 Club Sim</h1>
                    <p className="text-gray-500">Login to your account</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700 ml-1">Phone Number</label>
                        <div className="flex items-center bg-white border border-gray-300 rounded-xl px-4 py-3 shadow-sm focus-within:border-red-500 focus-within:ring-1 focus-within:ring-red-500 transition-all">
                            <Smartphone className="w-5 h-5 text-gray-400 mr-3" />
                            <span className="text-gray-500 mr-2">+91</span>
                            <input
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="Mobile Number"
                                className="flex-1 outline-none text-gray-800 font-medium bg-transparent"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700 ml-1">Password</label>
                        <div className="flex items-center bg-white border border-gray-300 rounded-xl px-4 py-3 shadow-sm focus-within:border-red-500 focus-within:ring-1 focus-within:ring-red-500 transition-all">
                            <Lock className="w-5 h-5 text-gray-400 mr-3" />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Password"
                                className="flex-1 outline-none text-gray-800 font-medium bg-transparent"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-gradient-to-r from-red-600 to-red-500 text-white font-bold py-4 rounded-full shadow-lg hover:shadow-xl transform active:scale-95 transition-all"
                    >
                        Log In
                    </button>

                    <div className="text-center">
                        <button type="button" className="text-red-500 text-sm font-medium hover:underline">
                            Forgot Password?
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
