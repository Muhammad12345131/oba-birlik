import { Mail } from "lucide-react";

export const VerificationScreen = ({ user, checkVerification, handleLogout }) => (
  <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center z-50 relative">
    <div className="bg-yellow-50 p-6 rounded-full mb-6 animate-pulse">
      <Mail className="w-16 h-16 text-[#f1c40f]" />
    </div>
    <h1 className="text-2xl font-bold text-[#343a40] mb-2">Email Təsdiqi Lazımdır</h1>
    <p className="text-gray-500 mb-8">
      Zəhmət olmasa <strong>{user.email}</strong> ünvanına göndərilən linkə daxil olaraq hesabınızı təsdiqləyin.
    </p>
    <button onClick={checkVerification} className="w-full bg-[#247f39] text-white py-3 rounded-xl font-bold mb-3 hover:bg-green-700 transition-colors">
      Təsdiqlədim, Yoxla
    </button>
    <button onClick={handleLogout} className="text-gray-400 text-sm font-medium underline">Çıxış et</button>
  </div>
);
