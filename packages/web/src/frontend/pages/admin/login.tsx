import { useState, type FormEvent } from "react";
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail, Phone } from "lucide-react";
import { Link, Redirect } from "wouter";
import { authClient, isAdmin } from "../../lib/auth";
import { normalizePhone, isValidPhone } from "../../../shared/phone";
import { RestaurantAuthLayout } from "../../components/restaurant-auth-layout";

export default function AdminLogin() {
  const session = authClient.useSession();
  const [byEmail, setByEmail] = useState(false);
  const [identity, setIdentity] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (isAdmin(session.data?.user)) return <Redirect to="/admin" />;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const phoneNumber = normalizePhone(identity);
    if (!byEmail && !isValidPhone(phoneNumber)) return setError("Please enter a valid registered phone number.");
    if (byEmail && (!identity.includes("@") || !identity.includes("."))) return setError("Please enter a valid staff email address.");
    if (!password) return setError("Please enter your staff password.");
    setBusy(true);
    try {
      const result = byEmail
        ? await authClient.signIn.email({ email: identity.trim().toLowerCase(), password, rememberMe: remember })
        : await authClient.signIn.phoneNumber({ phoneNumber, password, rememberMe: remember });
      if (result.error) {
        setError(result.error.status === 429 ? "Too many attempts. Try again shortly." : `${byEmail ? "Email" : "Phone number"} or password is incorrect.`);
        return;
      }
      const user = result.data?.user as { role?: string } | undefined;
      if (!isAdmin(user)) {
        await authClient.signOut();
        setError("This account does not have administrator access.");
        return;
      }
      window.location.assign("/admin");
    } catch {
      setError("Could not sign in. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <RestaurantAuthLayout variant="login" title="Staff Sign In" subtitle="Access your restaurant dashboard, orders, and bills.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        {byEmail ? (
          <div><label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold text-slate-700">Staff email address</label><div className="relative flex items-center rounded-xl border border-slate-300 bg-white focus-within:border-[#1D4ED8]"><Mail size={16} className="ml-3.5 shrink-0 text-slate-400" /><input id="login-email" type="email" autoComplete="username" placeholder="staff@mounoon.com" value={identity} onChange={(e) => setIdentity(e.target.value)} className="w-full bg-transparent px-3 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400" /></div></div>
        ) : (
          <div><label htmlFor="login-phone" className="mb-1.5 block text-xs font-semibold text-slate-700">Phone number</label><div className="flex overflow-hidden rounded-xl border border-slate-300 bg-white focus-within:border-[#1D4ED8]"><div className="flex shrink-0 items-center border-r border-slate-200 bg-[#FAF8F5] px-3"><span className="mr-1.5 text-sm">🇳🇵</span><span className="text-xs font-semibold text-slate-800 sm:text-sm">+977</span></div><div className="relative flex flex-1 items-center"><Phone size={16} className="ml-3 shrink-0 text-slate-400" /><input id="login-phone" type="tel" inputMode="tel" autoComplete="username" placeholder="98X-XXXXXXX" value={identity} onChange={(e) => setIdentity(e.target.value)} className="w-full bg-transparent px-3 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400" /></div></div></div>
        )}

        <div><label htmlFor="login-password" className="mb-1.5 block text-xs font-semibold text-slate-700">Password</label><div className="relative flex items-center rounded-xl border border-slate-300 bg-white focus-within:border-[#1D4ED8]"><Lock size={16} className="ml-3.5 shrink-0 text-slate-400" /><input id="login-password" type={passwordVisible ? "text" : "password"} autoComplete="current-password" placeholder="••••••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-transparent px-3 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400" /><button type="button" aria-label="Toggle password visibility" onClick={() => setPasswordVisible(!passwordVisible)} className="mr-1 p-2.5 text-slate-400 hover:text-slate-700">{passwordVisible ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></div>

        {error && <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"><AlertCircle size={16} className="shrink-0 text-rose-500" /><span>{error}</span></div>}

        <div className="flex items-center justify-between gap-2 pt-0.5"><label className="inline-flex cursor-pointer select-none items-center gap-2 py-1"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 cursor-pointer rounded border-slate-300 text-[#1D4ED8]" /><span className="text-xs font-medium text-slate-600 sm:text-[13px]">Remember this device</span></label><Link href="/admin/recover" className="py-1 text-xs font-semibold text-[#1D4ED8] hover:text-blue-800 hover:underline sm:text-[13px]">Forgot password?</Link></div>

        <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#1D4ED8] px-4 py-3.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-blue-800 active:scale-[0.99] disabled:opacity-60"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-white/15"><Lock size={14} /></span><span>{busy ? "Signing in to Kitchen Dashboard..." : "Sign In to Dashboard"}</span><ArrowRight size={16} /></button>

        <div className="relative py-1"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-[#E6DFD5]" /></div><div className="relative flex justify-center text-xs"><span className="bg-white px-3 font-medium text-slate-400">Or sign in with</span></div></div>
        <button type="button" onClick={() => { setByEmail(!byEmail); setIdentity(""); setError(""); }} className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-[#1D4ED8] transition-colors hover:border-slate-300 hover:bg-[#FAF8F5] sm:text-sm">{byEmail ? <Phone size={16} /> : <Mail size={16} />}<span>{byEmail ? "Use phone number instead" : "Use email address instead"}</span></button>
      </form>

      <div className="mt-6 space-y-3 border-t border-[#E6DFD5] pt-5 text-center"><p className="text-xs font-medium text-slate-500">New to Mounoon?</p><Link href="/admin/signup" className="block w-full rounded-xl border border-[#E86A33]/45 bg-[#E86A33]/[0.04] px-4 py-3 text-xs font-bold text-[#E86A33] transition-colors hover:bg-[#E86A33]/[0.09] sm:text-sm">Register Your Restaurant</Link></div>

    </RestaurantAuthLayout>
  );
}
