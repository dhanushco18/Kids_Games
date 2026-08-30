import React, { useState } from 'react';
import { useGameData } from '../../context/GameDataContext';
import { audio } from '../../services/audioService';
import { Lock, Delete, Check, X } from 'lucide-react';

interface AdminPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AdminPinModal: React.FC<AdminPinModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { adminSettings } = useGameData();
  const [pin, setPin] = useState('');
  const [hasError, setHasError] = useState(false);

  if (!isOpen) return null;

  const handleDigit = (digit: string) => {
    if (pin.length >= 4) return;
    audio.playClick();
    const nextPin = pin + digit;
    setPin(nextPin);
    setHasError(false);

    if (nextPin.length === 4) {
      // Auto-validate on 4th digit
      validatePin(nextPin);
    }
  };

  const handleBackspace = () => {
    audio.playClick();
    setPin((prev) => prev.slice(0, -1));
    setHasError(false);
  };

  const validatePin = (inputPin: string) => {
    const targetPin = adminSettings.adminPin || '1234';
    if (inputPin === targetPin) {
      audio.playCelebrate();
      setPin('');
      setHasError(false);
      onSuccess();
    } else {
      audio.playWrong();
      setHasError(true);
      setTimeout(() => {
        setPin('');
      }, 500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-sm p-6 bg-[#1F1038] border-4 border-[#9B59FF] rounded-3xl shadow-2xl text-center text-white">
        {/* Close button */}
        <button
          onClick={() => {
            audio.playClick();
            onClose();
          }}
          className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
          aria-label="Close PIN Pad"
        >
          <X size={20} />
        </button>

        <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-tr from-[#6C3DFF] to-[#FF4081] flex items-center justify-center shadow-lg">
          <Lock size={32} className="text-white" />
        </div>

        <h2 className="text-2xl font-bubble text-[#FFD700]">Admin Login</h2>
        <p className="text-xs text-purple-200 mt-1 mb-4">
          Enter 4-digit PIN for Teacher/Parent access
        </p>

        {/* PIN Dots */}
        <div
          className={`flex justify-center gap-4 mb-6 ${
            hasError ? 'animate-bounce text-red-400' : ''
          }`}
        >
          {[0, 1, 2, 3].map((idx) => {
            const isFilled = pin.length > idx;
            return (
              <div
                key={idx}
                className={`w-5 h-5 rounded-full transition-all duration-200 ${
                  isFilled
                    ? 'bg-[#FFD700] scale-110 shadow-lg shadow-yellow-500/50'
                    : 'bg-white/20 border-2 border-white/40'
                }`}
              />
            );
          })}
        </div>

        {hasError && (
          <p className="text-red-400 font-bold text-xs mb-3 animate-pulse">
            Incorrect PIN. Default is 1234.
          </p>
        )}

        {/* Keypad */}
        <div className="grid grid-cols-3 gap-2.5 max-w-[260px] mx-auto mb-4">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              onClick={() => handleDigit(digit)}
              className="h-14 rounded-2xl bg-white/10 hover:bg-white/25 active:bg-[#6C3DFF] font-bubble text-2xl text-white transition-all shadow-md active:scale-95"
            >
              {digit}
            </button>
          ))}
          <button
            onClick={handleBackspace}
            className="h-14 rounded-2xl bg-red-500/20 hover:bg-red-500/30 font-bubble text-lg text-red-300 flex items-center justify-center transition-all active:scale-95"
            aria-label="Delete"
          >
            <Delete size={22} />
          </button>
          <button
            onClick={() => handleDigit('0')}
            className="h-14 rounded-2xl bg-white/10 hover:bg-white/25 active:bg-[#6C3DFF] font-bubble text-2xl text-white transition-all shadow-md active:scale-95"
          >
            0
          </button>
          <button
            onClick={() => validatePin(pin)}
            className="h-14 rounded-2xl bg-green-500/30 hover:bg-green-500/40 font-bubble text-lg text-green-300 flex items-center justify-center transition-all active:scale-95"
            aria-label="Enter"
          >
            <Check size={22} />
          </button>
        </div>

        <button
          onClick={() => {
            audio.playClick();
            onClose();
          }}
          className="text-xs text-purple-300/80 hover:text-white underline transition-colors"
        >
          Return to Main Menu
        </button>
      </div>
    </div>
  );
};
