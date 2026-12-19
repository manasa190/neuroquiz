import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lottie } from "lottie-react";
import { useLevel } from "../context/LevelContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import brainAnimation from "../assets/brain-logo.json";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  ArrowRight,
  Sparkles,
  Check,
} from "lucide-react";
import { HackerBackground } from "../components/HackerBackground.jsx";

export default function Auth() {
  const navigate = useNavigate();
  const { clearLevel } = useLevel();
  const { login, register, loading, error, clearError } = useAuth();

  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    gender: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleInputChange = (e) => {
    if (error) clearError();
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isLogin && formData.password !== formData.confirmPassword) {
      alert("Passwords do not match");
      return;
    }
    try {
      const redirectTo = "/level"; // always pick a level first
      if (isLogin) {
        await login({ email: formData.email, password: formData.password });
      } else {
        await register({ name: formData.name, gender: formData.gender, email: formData.email, password: formData.password });
      }
      clearLevel();
      navigate(redirectTo, { replace: true });
    } catch {
      // error is managed in context state; optionally show toast here
    }
  };

  return (
    <div className="min-h-screen bg-[#05070c] relative overflow-hidden flex items-center justify-center p-4">
      <HackerBackground className="absolute inset-0 z-0" />
      {/* Main Container */}
      <div className="relative z-10 w-full max-w-5xl mx-auto grid lg:grid-cols-[1fr_420px] gap-10 items-center">
          {/* NeuroQuiz Brand */}
          <div className="hidden lg:block text-white px-6">
            <div className="mb-7">
              <div aria-hidden="true" className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#69e3a4]/30 bg-[#69e3a4]/10 shadow-[0_0_30px_rgba(105,227,164,.12)]">
                <Lottie
                  src={brainAnimation}
                  loop
                  autoplay
                  className="h-12 w-12 [filter:hue-rotate(-60deg)_saturate(1.3)_brightness(1.25)]"
                />
              </div>
              <h1 className="text-5xl font-bold tracking-tight">NeuroQuiz</h1>
              <p className="mt-4 max-w-md text-lg leading-8 text-slate-300">
                Transform your learning journey with AI-powered adaptive intelligence.
              </p>
            </div>

            <div className="space-y-3">
              {["Personalized learning paths", "Real-time progress tracking", "AI-powered recommendations", "Interactive problem solving"].map((feature) => (
                <div key={feature} className="flex items-center gap-3 text-slate-200">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#69e3a4]/25 bg-[#69e3a4]/10">
                    <Check className="h-3.5 w-3.5 text-[#69e3a4]" />
                  </div>
                  <span className="text-sm font-medium">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Auth Form */}
          <div className="w-full max-w-md mx-auto lg:mx-0">
            <div className="bg-[#07110d]/90 backdrop-blur-xl border border-[#69e3a4]/20 rounded-3xl p-8 shadow-[0_24px_80px_rgba(0,0,0,.55),0_0_35px_rgba(105,227,164,.08)] mt-8 mb-4">
              {/* Toggle Buttons */}
              <div className="flex bg-black/30 border border-[#69e3a4]/10 rounded-2xl p-1 mb-8">
                <button
                  onClick={() => setIsLogin(true)}
                  className={`flex-1 py-3 px-6 rounded-xl font-semibold transition-all duration-300 ${
                    isLogin
                      ? "bg-gradient-to-r from-[#43a875] to-[#69e3a4] text-[#06110b] shadow-[0_8px_24px_rgba(105,227,164,.18)]"
                      : "text-slate-400 hover:text-[#69e3a4]"
                  }`}
                >
                  Login
                </button>
                <button
                  onClick={() => setIsLogin(false)}
                  className={`flex-1 py-3 px-6 rounded-xl font-semibold transition-all duration-300 ${
                    !isLogin
                      ? "bg-gradient-to-r from-[#43a875] to-[#69e3a4] text-[#06110b] shadow-[0_8px_24px_rgba(105,227,164,.18)]"
                      : "text-slate-400 hover:text-[#69e3a4]"
                  }`}
                >
                  Register
                </button>
              </div>

              {/* Form Header */}
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">
                  {isLogin ? "Welcome Back!" : "Join NeuroQuiz"}
                </h2>
                <p className="text-slate-400">
                  {isLogin
                    ? "Continue your learning journey"
                    : "Start your intelligent learning adventure"}
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Name Field - Only for Register */}
                {!isLogin && (
                  <div className="group">
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-[#69e3a4] transition-colors" />
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className="w-full pl-12 pr-4 py-4 bg-black/20 border border-[#69e3a4]/15 rounded-xl text-white placeholder-slate-500 focus:border-[#69e3a4] focus:ring-2 focus:ring-[#69e3a4]/20 focus:outline-none transition-all duration-300"
                        placeholder="Enter your full name"
                        required
                      />
                    </div>
                  </div>
                )}

                {/* Gender Field - Only for Register */}
                {!isLogin && (
                  <div className="group">
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Gender
                    </label>
                    <select
                      name="gender"
                      value={formData.gender || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-black/20 border border-[#69e3a4]/15 rounded-xl text-white focus:border-[#69e3a4] focus:ring-2 focus:ring-[#69e3a4]/20 focus:outline-none transition-all duration-300"
                      required
                    >
                      <option value="">Select gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                )}

                {/* Email Field */}
                <div className="group">
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-[#69e3a4] transition-colors" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full pl-12 pr-4 py-4 bg-black/20 border border-[#69e3a4]/15 rounded-xl text-white placeholder-slate-500 focus:border-[#69e3a4] focus:ring-2 focus:ring-[#69e3a4]/20 focus:outline-none transition-all duration-300"
                      placeholder="Enter your email"
                      required
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div className="group">
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-[#69e3a4] transition-colors" />
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      className="w-full pl-12 pr-12 py-4 bg-black/20 border border-[#69e3a4]/15 rounded-xl text-white placeholder-slate-500 focus:border-[#69e3a4] focus:ring-2 focus:ring-[#69e3a4]/20 focus:outline-none transition-all duration-300"
                      placeholder="Enter your password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-[#69e3a4] transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Confirm Password Field - Only for Register */}
                {!isLogin && (
                  <div className="group">
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-[#69e3a4] transition-colors" />
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleInputChange}
                        className="w-full pl-12 pr-12 py-4 bg-black/20 border border-[#69e3a4]/15 rounded-xl text-white placeholder-slate-500 focus:border-[#69e3a4] focus:ring-2 focus:ring-[#69e3a4]/20 focus:outline-none transition-all duration-300"
                        placeholder="Confirm your password"
                        required
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-[#69e3a4] transition-colors"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Remember Me / Forgot Password */}
                {isLogin && (
                  <div className="flex items-center justify-between">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        className="w-4 h-4 accent-[#69e3a4] bg-black/20 border-[#69e3a4]/30 rounded focus:ring-[#69e3a4] focus:ring-2"
                      />
                      <span className="ml-2 text-sm text-slate-300">
                        Remember me
                      </span>
                    </label>
                    {/* <a
                      href="#"
                      className="text-sm text-[#69e3a4] hover:text-[#b4f5d2] transition-colors"
                    >
                      Forgot password?
                    </a> */}
                  </div>
                )}

              {/* Error banner */}
              {error && (
                <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 border border-red-200 text-sm">
                  {error}
                </div>
              )}
              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="group w-full py-4 px-6 bg-gradient-to-r from-[#43a875] to-[#69e3a4] text-[#06110b] font-semibold rounded-xl hover:shadow-xl hover:shadow-[#69e3a4]/25 transform hover:scale-[1.02] transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-60"
              >
                <span>{loading ? "Please wait..." : isLogin ? "Sign In" : "Create Account"}</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              </form>

              {/* Footer */}
              <div className="text-center mt-8 text-slate-400">
                {isLogin ? (
                  <span>
                    Don't have an account?{" "}
                    <button
                      onClick={() => setIsLogin(false)}
                      className="text-[#69e3a4] hover:text-[#b4f5d2] font-semibold transition-colors"
                    >
                      Sign up
                    </button>
                  </span>
                ) : (
                  <span>
                    Already have an account?{" "}
                    <button
                      onClick={() => setIsLogin(true)}
                      className="text-[#69e3a4] hover:text-[#b4f5d2] font-semibold transition-colors"
                    >
                      Sign in
                    </button>
                  </span>
                )}
              </div>
            </div>
        </div>
      </div>

      {/* Custom CSS for floating animation */}
      <style>{`
        @keyframes float {
          0%,
          100% {
            transform: translateY(0px) rotate(0deg);
          }
          33% {
            transform: translateY(-10px) rotate(120deg);
          }
          66% {
            transform: translateY(-5px) rotate(240deg);
          }
        }
        .animate-float {
          animation: float linear infinite;
        }
      `}</style>
    </div>
  );
}
