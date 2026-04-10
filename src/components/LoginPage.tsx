import React, { useState } from 'react';
import { User, Shield, Eye, EyeOff } from 'lucide-react';
import { IndianEmblem } from './IndianEmblem';
import { registerCitizen, loginCitizen, loginAdmin as loginAdminAPI } from '../services/api';

interface LoginPageProps {
  onUserLogin: (userData: { aadhaar: string; name: string; phone: string; token?: string }) => void;
  onAdminLogin: (department: string, token?: string) => void;
  savedCitizenData?: { aadhaar: string; name: string; phone: string } | null;
}

export function LoginPage({ onUserLogin, onAdminLogin, savedCitizenData }: LoginPageProps) {
  const [loginType, setLoginType] = useState<'user' | 'admin' | null>(null);
  const [adminCredentials, setAdminCredentials] = useState({ id: '', password: '' });
  const [citizenData, setCitizenData] = useState({ aadhaar: '', name: '', phone: '' });
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState<'select' | 'citizen-choice' | 'citizen-login' | 'citizen-signup' | 'admin-login' | 'department-select'>('select');
  const [rememberMe, setRememberMe] = useState(false);

  // Initialize demo user and load saved credentials if exists
  React.useEffect(() => {
    // Create demo user if not exists
    const existingUsers = JSON.parse(localStorage.getItem('urbanza-citizens') || '[]');
    const demoUserExists = existingUsers.find((u: any) => u.aadhaar === '123456789012');

    if (!demoUserExists) {
      const demoUser = {
        aadhaar: '123456789012',
        name: 'John Doe',
        phone: '9876543210',
        registrationDate: new Date().toISOString()
      };
      existingUsers.push(demoUser);
      localStorage.setItem('urbanza-citizens', JSON.stringify(existingUsers));
    }

    // Load saved credentials if remember me was checked
    const savedCredentials = localStorage.getItem('urbanza-saved-login');
    if (savedCredentials) {
      const saved = JSON.parse(savedCredentials);
      setCitizenData(saved);
      setRememberMe(true);
    }
  }, []);

  // Admin credentials (in real app, this would be from backend)
  const ADMIN_CREDENTIALS = {
    id: 'gov_admin',
    password: 'admin123'
  };

  const departments = [
    { id: 'water', name: 'Coimbatore Water Supply & Sewerage Board', icon: '💧' },
    { id: 'garbage', name: 'Coimbatore Corporation - Waste Management', icon: '🗑️' },
    { id: 'roads', name: 'Coimbatore Corporation - Roads & Infrastructure', icon: '🛣️' },
    { id: 'electricity', name: 'Tamil Nadu Electricity Board - Coimbatore', icon: '⚡' },
    { id: 'drainage', name: 'Coimbatore Corporation - Storm Water Drainage', icon: '🚰' },
    { id: 'streetlights', name: 'Coimbatore Corporation - Street Lighting', icon: '💡' },
    { id: 'traffic', name: 'Coimbatore City Traffic Police', icon: '🚦' },
    { id: 'noise', name: 'Tamil Nadu Pollution Control Board - Coimbatore', icon: '🔊' },
    { id: 'construction', name: 'Coimbatore Corporation - Building Approval', icon: '🏗️' },
    { id: 'other', name: 'Coimbatore Corporation - General Administration', icon: '🏛️' }
  ];

  const handleCitizenLogin = async () => {
    try {
      setError('');
      const data = await loginCitizen({ phone: citizenData.phone, password: citizenData.aadhaar });
      localStorage.setItem('urbanza-token', data.token);
      if (rememberMe) localStorage.setItem('urbanza-saved-login', JSON.stringify(citizenData));
      else localStorage.removeItem('urbanza-saved-login');
      onUserLogin({ ...citizenData, token: data.token });
    } catch (err: any) {
      // Fallback to localStorage for demo users
      const existingUsers = JSON.parse(localStorage.getItem('urbanza-citizens') || '[]');
      const user = existingUsers.find((u: any) => u.aadhaar === citizenData.aadhaar);
      if (user && user.name === citizenData.name && user.phone === citizenData.phone) {
        if (rememberMe) localStorage.setItem('urbanza-saved-login', JSON.stringify(citizenData));
        onUserLogin(citizenData);
      } else {
        setError(err.message || 'Login failed');
      }
    }
  };

  const handleCitizenSignup = async () => {
    if (!/^\d{12}$/.test(citizenData.aadhaar)) { setError('Please enter a valid 12-digit Aadhaar number'); return; }
    if (!citizenData.name.trim()) { setError('Please enter your full name'); return; }
    if (!/^\d{10}$/.test(citizenData.phone)) { setError('Please enter a valid 10-digit phone number'); return; }
    try {
      setError('');
      const data = await registerCitizen({
        name: citizenData.name,
        phone: citizenData.phone,
        password: citizenData.aadhaar, // use aadhaar as password
        email: `${citizenData.phone}@urbanza.in`,
      });
      localStorage.setItem('urbanza-token', data.token);
      onUserLogin({ ...citizenData, token: data.token });
    } catch (err: any) {
      // Fallback: save locally if server is down
      const existingUsers = JSON.parse(localStorage.getItem('urbanza-citizens') || '[]');
      if (existingUsers.find((u: any) => u.aadhaar === citizenData.aadhaar)) {
        setError('Already registered. Please login.'); return;
      }
      existingUsers.push({ ...citizenData, registrationDate: new Date().toISOString() });
      localStorage.setItem('urbanza-citizens', JSON.stringify(existingUsers));
      onUserLogin(citizenData);
    }
  };

  const handleAdminLogin = async () => {
    try {
      setError('');
      const data = await loginAdminAPI({ email: adminCredentials.id, password: adminCredentials.password });
      localStorage.setItem('urbanza-token', data.token);
      localStorage.setItem('urbanza-admin-dept', data.admin?.department || '');
      setStep('department-select');
    } catch {
      // Fallback to hardcoded demo credentials
      if (adminCredentials.id === ADMIN_CREDENTIALS.id && adminCredentials.password === ADMIN_CREDENTIALS.password) {
        setStep('department-select'); setError('');
      } else {
        setError('Invalid admin credentials');
      }
    }
  };

  const handleDepartmentSelect = () => {
    if (selectedDepartment) {
      onAdminLogin(selectedDepartment);
    } else {
      setError('Please select a department');
    }
  };

  const resetToStart = () => {
    setStep('select');
    setLoginType(null);
    setAdminCredentials({ id: '', password: '' });
    setCitizenData({ aadhaar: '', name: '', phone: '' });
    setSelectedDepartment('');
    setError('');
  };

  const resetToCitizenChoice = () => {
    setError('');
    setStep('citizen-choice');
    // Don't clear saved data if remember me is checked
    if (!rememberMe) {
      setCitizenData({ aadhaar: '', name: '', phone: '' });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-6 text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-white bg-opacity-20 rounded-2xl flex items-center justify-center">
              <IndianEmblem className="text-white" size={32} variant="official" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-white">URBANZA Portal</h1>
          <p className="text-orange-100 text-sm mt-1">Coimbatore Smart City</p>
          <p className="text-orange-100 text-xs mt-1">Tamil Nadu • सत्यमेव जयते</p>
        </div>

        <div className="p-6">
          {/* Step 1: Select Login Type */}
          {step === 'select' && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-900 text-center mb-6">
                Choose Login Type
              </h2>

              {/* Continue as saved user option */}
              {savedCitizenData && (
                <button
                  onClick={() => onUserLogin(savedCitizenData)}
                  className="w-full flex items-center space-x-4 p-4 border-2 border-green-200 bg-green-50 rounded-xl hover:border-green-300 hover:bg-green-100 transition-all group"
                >
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center group-hover:bg-green-200 transition-colors">
                    <User className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-semibold text-gray-900">Continue as {savedCitizenData.name}</h3>
                    <p className="text-sm text-gray-500">Previously logged in • {savedCitizenData.phone}</p>
                  </div>
                </button>
              )}

              <button
                onClick={() => setStep('citizen-choice')}
                className="w-full flex items-center space-x-4 p-4 border-2 border-gray-200 rounded-xl hover:border-orange-300 hover:bg-orange-50 transition-all group"
              >
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                  <User className="w-6 h-6 text-blue-600" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold text-gray-900">Citizen Portal</h3>
                  <p className="text-sm text-gray-500">
                    {savedCitizenData ? 'Login as different user or Sign up' : 'Login or Sign up with Aadhaar'}
                  </p>
                </div>
              </button>

              <button
                onClick={() => setStep('admin-login')}
                className="w-full flex items-center space-x-4 p-4 border-2 border-gray-200 rounded-xl hover:border-orange-300 hover:bg-orange-50 transition-all group"
              >
                <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center group-hover:bg-orange-200 transition-colors">
                  <Shield className="w-6 h-6 text-orange-600" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold text-gray-900">Admin Login</h3>
                  <p className="text-sm text-gray-500">Government department access</p>
                </div>
              </button>

              {/* Clear saved data option */}
              {savedCitizenData && (
                <button
                  onClick={() => {
                    localStorage.removeItem('urbanza-citizen');
                    window.location.reload();
                  }}
                  className="w-full text-center text-sm text-gray-500 hover:text-gray-700 transition-colors mt-4"
                >
                  Not {savedCitizenData.name}? Clear saved data
                </button>
              )}
            </div>
          )}

          {/* Step 2: Citizen Choice (Login or Signup) */}
          {step === 'citizen-choice' && (
            <div className="space-y-4">
              <div className="text-center mb-6">
                <User className="w-12 h-12 text-blue-600 mx-auto mb-2" />
                <h2 className="text-xl font-semibold text-gray-900">Citizen Portal</h2>
                <p className="text-sm text-gray-500">Choose an option to continue</p>
              </div>

              <button
                onClick={() => setStep('citizen-login')}
                className="w-full flex items-center space-x-4 p-4 border-2 border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-all group"
              >
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center group-hover:bg-green-200 transition-colors">
                  <User className="w-6 h-6 text-green-600" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold text-gray-900">Login</h3>
                  <p className="text-sm text-gray-500">I already have an account</p>
                </div>
              </button>

              <button
                onClick={() => setStep('citizen-signup')}
                className="w-full flex items-center space-x-4 p-4 border-2 border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-all group"
              >
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                  <User className="w-6 h-6 text-blue-600" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold text-gray-900">Sign Up</h3>
                  <p className="text-sm text-gray-500">I'm a new user</p>
                </div>
              </button>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    resetToStart();
                  }}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Back
                </button>
              </div>

              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-xs text-blue-700 text-center">
                  🔒 All citizen data is protected under the Digital India Act
                </p>
              </div>
            </div>
          )}

          {/* Step 3: Citizen Login */}
          {step === 'citizen-login' && (
            <div className="space-y-4">
              <div className="text-center mb-6">
                <User className="w-12 h-12 text-blue-600 mx-auto mb-2" />
                <h2 className="text-xl font-semibold text-gray-900">Citizen Login</h2>
                <p className="text-sm text-gray-500">Enter your details to access civic services</p>
                {localStorage.getItem('urbanza-saved-login') && (
                  <p className="text-xs text-blue-600 mt-1 flex items-center justify-center">
                    <span className="mr-1">💾</span>
                    Welcome back! Your details are pre-filled
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Aadhaar Number *
                </label>
                <input
                  type="text"
                  value={citizenData.aadhaar}
                  onChange={(e) => setCitizenData({ ...citizenData, aadhaar: e.target.value.replace(/\D/g, '').slice(0, 12) })}
                  placeholder="Enter 12-digit Aadhaar number"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  maxLength={12}
                />
                <p className="text-xs text-gray-500 mt-1">Your Aadhaar number is secure and used only for verification</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={citizenData.name}
                  onChange={(e) => setCitizenData({ ...citizenData, name: e.target.value })}
                  placeholder="Enter your full name as per Aadhaar"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mobile Number *
                </label>
                <input
                  type="text"
                  value={citizenData.phone}
                  onChange={(e) => setCitizenData({ ...citizenData, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                  placeholder="Enter 10-digit mobile number"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  maxLength={10}
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              {/* Remember Me Checkbox */}
              <div className="flex items-center">
                <input
                  id="remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700">
                  Remember my details for faster login
                </label>
              </div>

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    resetToCitizenChoice();
                  }}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleCitizenLogin}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all"
                >
                  Login
                </button>
              </div>

              <div className="text-center space-y-2">
                <p className="text-sm text-gray-600">
                  Don't have an account?{' '}
                  <button
                    onClick={() => setStep('citizen-signup')}
                    className="text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Sign up here
                  </button>
                </p>

                {/* Clear saved data option */}
                {localStorage.getItem('urbanza-saved-login') && (
                  <button
                    onClick={() => {
                      localStorage.removeItem('urbanza-saved-login');
                      setCitizenData({ aadhaar: '', name: '', phone: '' });
                      setRememberMe(false);
                      setError('');
                    }}
                    className="text-xs text-red-600 hover:text-red-700 underline"
                  >
                    Clear saved login data
                  </button>
                )}
              </div>

              <div className="mt-4 p-3 bg-green-50 rounded-lg">
                <p className="text-xs text-green-700 text-center font-medium mb-2">
                  {localStorage.getItem('urbanza-saved-login') ? '💾 Saved Login Data' : '📝 Demo Login Credentials:'}
                </p>
                {!localStorage.getItem('urbanza-saved-login') && (
                  <div className="text-xs text-green-600 space-y-1">
                    <p><strong>Aadhaar:</strong> 123456789012</p>
                    <p><strong>Name:</strong> John Doe</p>
                    <p><strong>Phone:</strong> 9876543210</p>
                  </div>
                )}
                {localStorage.getItem('urbanza-saved-login') && (
                  <p className="text-xs text-green-600 text-center">
                    ✅ Your details are pre-filled for quick login
                  </p>
                )}
              </div>

              <div className="mt-2 p-3 bg-blue-50 rounded-lg">
                <p className="text-xs text-blue-700 text-center">
                  🔒 Your personal information is protected under the Digital India Act and will not be shared with third parties.
                </p>
              </div>
            </div>
          )}

          {/* Step 4: Citizen Signup */}
          {step === 'citizen-signup' && (
            <div className="space-y-4">
              <div className="text-center mb-6">
                <User className="w-12 h-12 text-blue-600 mx-auto mb-2" />
                <h2 className="text-xl font-semibold text-gray-900">Create Account</h2>
                <p className="text-sm text-gray-500">Register with your Aadhaar details</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Aadhaar Number *
                </label>
                <input
                  type="text"
                  value={citizenData.aadhaar}
                  onChange={(e) => setCitizenData({ ...citizenData, aadhaar: e.target.value.replace(/\D/g, '').slice(0, 12) })}
                  placeholder="Enter 12-digit Aadhaar number"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  maxLength={12}
                />
                <p className="text-xs text-gray-500 mt-1">Your unique identification number</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name (as per Aadhaar) *
                </label>
                <input
                  type="text"
                  value={citizenData.name}
                  onChange={(e) => setCitizenData({ ...citizenData, name: e.target.value })}
                  placeholder="Enter your full name exactly as in Aadhaar"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">Must match your Aadhaar card exactly</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mobile Number *
                </label>
                <input
                  type="text"
                  value={citizenData.phone}
                  onChange={(e) => setCitizenData({ ...citizenData, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                  placeholder="Enter 10-digit mobile number"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  maxLength={10}
                />
                <p className="text-xs text-gray-500 mt-1">For OTP verification and updates</p>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    resetToCitizenChoice();
                  }}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleCitizenSignup}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all"
                >
                  Sign Up
                </button>
              </div>

              <div className="text-center">
                <p className="text-sm text-gray-600">
                  Already have an account?{' '}
                  <button
                    onClick={() => setStep('citizen-login')}
                    className="text-green-600 hover:text-green-700 font-medium"
                  >
                    Login here
                  </button>
                </p>
              </div>

              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-xs text-blue-700 text-center">
                  🔒 By signing up, you agree to our Terms of Service and Privacy Policy. Your Aadhaar data is encrypted and secure.
                </p>
              </div>

              <div className="mt-2 p-3 bg-yellow-50 rounded-lg">
                <p className="text-xs text-yellow-700 text-center">
                  ⚠️ <strong>For Testing:</strong> Use any valid 12-digit number as Aadhaar for demo purposes
                </p>
              </div>
            </div>
          )}

          {/* Step 5: Admin Login */}
          {step === 'admin-login' && (
            <div className="space-y-4">
              <div className="text-center mb-6">
                <Shield className="w-12 h-12 text-orange-600 mx-auto mb-2" />
                <h2 className="text-xl font-semibold text-gray-900">Admin Login</h2>
                <p className="text-sm text-gray-500">Government Department Access</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Admin ID
                </label>
                <input
                  type="text"
                  value={adminCredentials.id}
                  onChange={(e) => setAdminCredentials({ ...adminCredentials, id: e.target.value })}
                  placeholder="Enter admin ID"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={adminCredentials.password}
                    onChange={(e) => setAdminCredentials({ ...adminCredentials, password: e.target.value })}
                    placeholder="Enter password"
                    className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              <div className="flex space-x-3">
                <button
                  onClick={resetToStart}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleAdminLogin}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all"
                >
                  Login
                </button>
              </div>

              <div className="mt-4 p-3 bg-orange-50 rounded-lg">
                <p className="text-xs text-orange-700 text-center">
                  🔒 <strong>Authorized Personnel Only</strong><br />
                  Contact your department head for login credentials
                </p>
              </div>

              <div className="mt-2 p-3 bg-yellow-50 rounded-lg">
                <p className="text-xs text-yellow-700 text-center">
                  ⚠️ <strong>For Testing:</strong> Use ID: gov_admin, Password: admin123
                </p>
              </div>
            </div>
          )}

          {/* Step 6: Department Selection */}
          {step === 'department-select' && (
            <div className="space-y-4">
              <div className="text-center mb-6">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-2">
                  <Shield className="w-6 h-6 text-green-600" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">Select Department</h2>
                <p className="text-sm text-gray-500">Choose your government department</p>
              </div>

              <div className="max-h-64 overflow-y-auto space-y-2">
                {departments.map((dept) => (
                  <button
                    key={dept.id}
                    onClick={() => setSelectedDepartment(dept.id)}
                    className={`w-full flex items-center space-x-3 p-3 rounded-lg border-2 transition-all ${
                      selectedDepartment === dept.id
                        ? 'border-orange-500 bg-orange-50'
                        : 'border-gray-200 hover:border-orange-300 hover:bg-orange-50'
                    }`}
                  >
                    <span className="text-2xl">{dept.icon}</span>
                    <span className="text-sm font-medium text-gray-900">{dept.name}</span>
                  </button>
                ))}
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              <div className="flex space-x-3">
                <button
                  onClick={() => setStep('admin-login')}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleDepartmentSelect}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all"
                >
                  Access Department
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
