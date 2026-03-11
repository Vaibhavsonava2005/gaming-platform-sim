'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface UserContextType {
    isLoggedIn: boolean;
    phoneNumber: string | null;
    balance: number;
    login: (phone: string) => void;
    logout: () => void;
    deposit: (amount: number) => void;
    withdraw: (amount: number) => boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [phoneNumber, setPhoneNumber] = useState<string | null>(null);
    const [balance, setBalance] = useState(0);
    const router = useRouter();

    // Load from local storage on mount
    useEffect(() => {
        const storedPhone = localStorage.getItem('phone');
        const storedBal = localStorage.getItem('balance');
        if (storedPhone) {
            setIsLoggedIn(true);
            setPhoneNumber(storedPhone);
            setBalance(storedBal ? parseFloat(storedBal) : 0);
        }
    }, []);

    const login = (phone: string) => {
        setIsLoggedIn(true);
        setPhoneNumber(phone);
        localStorage.setItem('phone', phone);
        // Give bonus for new "account"
        if (!localStorage.getItem('balance')) {
            setBalance(100);
            localStorage.setItem('balance', '100');
        }
        router.push('/');
    };

    const logout = () => {
        setIsLoggedIn(false);
        setPhoneNumber(null);
        localStorage.removeItem('phone');
        router.push('/login');
    };

    const deposit = (amount: number) => {
        const newBal = balance + amount;
        setBalance(newBal);
        localStorage.setItem('balance', newBal.toString());
    };

    const withdraw = (amount: number) => {
        if (balance >= amount) {
            const newBal = balance - amount;
            setBalance(newBal);
            localStorage.setItem('balance', newBal.toString());
            return true;
        }
        return false;
    };

    return (
        <UserContext.Provider value={{ isLoggedIn, phoneNumber, balance, login, logout, deposit, withdraw }}>
            {children}
        </UserContext.Provider>
    );
}

export const useUser = () => {
    const context = useContext(UserContext);
    if (context === undefined) {
        throw new Error('useUser must be used within a UserProvider');
    }
    return context;
};
