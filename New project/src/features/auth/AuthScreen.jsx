import { AlertCircle, Lock, Mail, Store, Users2 } from "lucide-react";

export const AuthScreen = ({
  email, setEmail,
  password, setPassword,
  firstName, setFirstName,
  lastName, setLastName,
  referralCodeInput, setReferralCodeInput,
  isRegistering, setIsRegistering,
  authError,
  resetMessage,
  resetError,
  handleAuth,
  handlePasswordReset
}) => (
  <div className="min-h-screen bg-[#247f39] flex flex-col items-center justify-center p-6 text-white z-50 relative">
    <div className="bg-white p-4 rounded-full mb-6 shadow-xl"><Store className="w-12 h-12 text-[#247f39]" /></div>
    <h1 className="text-3xl font-bold mb-2">OBA BİRLİK</h1>
    <p className="opacity-80 mb-8 text-center">Qonşu marketiniz indi cibinizdə.</p>
    <div className="bg-white w-full max-w-sm rounded-2xl p-6 shadow-2xl text-gray-800">
      <h2 className="text-xl font-bold mb-4 text-center">{isRegistering ? "Qeydiyyat" : "Giriş"}</h2>
      {authError && (
        <p className="text-red-500 text-xs mb-3 text-center bg-red-50 p-2 rounded flex items-center justify-center gap-2">
          <AlertCircle className="w-4 h-4" /> {authError}
        </p>
      )}
      <form onSubmit={handleAuth} className="space-y-4">
        {isRegistering && (
          <div className="grid grid-cols-2 gap-2 animate-fadeIn">
            <div>
              <label htmlFor="firstName" className="text-xs font-bold text-gray-500 ml-1">Ad</label>
              <div className="flex items-center bg-gray-50 border rounded-xl px-3 py-3 mt-1">
                <input id="firstName" name="firstName" type="text" autoComplete="given-name" required
                       value={firstName} onChange={e => setFirstName(e.target.value)}
                       className="bg-transparent outline-none text-sm w-full" placeholder="Adınız" />
              </div>
            </div>
            <div>
              <label htmlFor="lastName" className="text-xs font-bold text-gray-500 ml-1">Soyad</label>
              <div className="flex items-center bg-gray-50 border rounded-xl px-3 py-3 mt-1">
                <input id="lastName" name="lastName" type="text" autoComplete="family-name" required
                       value={lastName} onChange={e => setLastName(e.target.value)}
                       className="bg-transparent outline-none text-sm w-full" placeholder="Soyadınız" />
              </div>
            </div>
          </div>
        )}
        <div>
          <label htmlFor="email" className="text-xs font-bold text-gray-500 ml-1">Email</label>
          <div className="flex items-center bg-gray-50 border rounded-xl px-3 py-3 mt-1">
            <Mail className="w-4 h-4 text-gray-400 mr-2" />
            <input id="email" name="email" type="email" autoComplete="email" required
                   value={email} onChange={e => setEmail(e.target.value)}
                   className="bg-transparent outline-none text-sm w-full" placeholder="email@example.com" />
          </div>
        </div>
        <div>
          <label htmlFor="password" className="text-xs font-bold text-gray-500 ml-1">Şifrə</label>
          <div className="flex items-center bg-gray-50 border rounded-xl px-3 py-3 mt-1">
            <Lock className="w-4 h-4 text-gray-400 mr-2" />
            <input id="password" name="password" type="password"
                   autoComplete={isRegistering ? "new-password" : "current-password"} required
                   minLength={6}
                   value={password} onChange={e => setPassword(e.target.value)}
                   className="bg-transparent outline-none text-sm w-full" placeholder="******" />
          </div>
        </div>
        {isRegistering && (
          <div className="animate-fadeIn">
            <label htmlFor="referral" className="text-xs font-bold text-gray-500 ml-1">Referral Kodu (İstəyə bağlı)</label>
            <div className="flex items-center bg-gray-50 border rounded-xl px-3 py-3 mt-1 border-dashed border-[#247f39]/50">
              <Users2 className="w-4 h-4 text-[#247f39] mr-2" />
              <input id="referral" name="referral" type="text"
                     value={referralCodeInput} onChange={e => setReferralCodeInput(e.target.value)}
                     className="bg-transparent outline-none text-sm w-full" placeholder="Məs: OBA123456" />
            </div>
          </div>
        )}
        <button type="submit" className="w-full bg-[#f1c40f] text-[#343a40] py-3 rounded-xl font-bold hover:bg-yellow-400 transition-colors">
          {isRegistering ? "Qeydiyyatdan Keç" : "Daxil Ol"}
        </button>
        {!isRegistering && (
  <button
    type="button"
    onClick={handlePasswordReset}
    className="w-full text-xs text-[#247f39] font-bold underline mt-2"
  >
    Şifrəni unutmusunuz?
  </button>
)}

{resetMessage && (
  <p className="text-green-600 text-xs text-center bg-green-50 p-2 rounded">
    {resetMessage}
  </p>
)}

{resetError && (
  <p className="text-red-500 text-xs text-center bg-red-50 p-2 rounded">
    {resetError}
  </p>
)}
      </form>
      <div className="mt-4 text-center">
        <button onClick={() => setIsRegistering(!isRegistering)} className="text-xs text-[#247f39] font-bold underline">
          {isRegistering ? "Artıq hesabım var? Giriş" : "Hesabınız yoxdur? Qeydiyyat"}
        </button>
      </div>
    </div>
  </div>
);
