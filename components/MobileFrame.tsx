'use client';
import Link from 'next/link';
import { Home, Gamepad2, Gift, Wallet, User, ChevronLeft } from 'lucide-react';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';

export default function MobileFrame({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    const navItems = [
        { icon: Home, label: 'Home', href: '/' },
        { icon: Gamepad2, label: 'Activity', href: '/activity' },
        { icon: Gift, label: 'Promotion', href: '/promotion' },
        { icon: Wallet, label: 'Wallet', href: '/wallet' },
        { icon: User, label: 'Account', href: '/account' },
    ];

    return (
        <div className="min-h-screen bg-gray-100 flex justify-center">
            <div className="w-full max-w-md bg-white min-h-screen shadow-2xl relative flex flex-col">
                {/* Header/Content Area */}
                <main className="flex-1 pb-16 overflow-y-auto scrollbar-hide">
                    {children}
                </main>

                {/* Bottom Navigation */}
                <nav className="fixed bottom-0 w-full max-w-md bg-white border-t border-gray-100 flex justify-around py-2 z-50 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] rounded-t-2xl">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={clsx(
                                    "flex flex-col items-center justify-center w-full space-y-1 relative",
                                    isActive ? "text-[#D91428]" : "text-gray-400"
                                )}
                            >
                                {isActive && (
                                    <div className="absolute -top-3 w-12 h-1 bg-red-500 rounded-b-full shadow-red-200 shadow-sm transition-all" />
                                )}
                                <Icon className={clsx("w-6 h-6 transition-transform", isActive ? "scale-110 fill-current" : "scale-100")} />
                                <span className={clsx("text-[10px] font-bold", isActive ? "opacity-100" : "opacity-80")}>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>
            </div>
        </div>
    );
}
