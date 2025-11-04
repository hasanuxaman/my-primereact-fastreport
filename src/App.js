import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import 'primereact/resources/themes/lara-light-cyan/theme.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';
import 'primeflex/primeflex.css';
import './App.css';
import 'tailwindcss/tailwind.css';

import FastReportViewer from './components/FastReportViewer';

function App() {
  return (
    <Router>
      <div className="App min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        {/* Enhanced Header */}
        <header className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 shadow-2xl">
          <div className="container mx-auto px-4 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-sm border border-white/30">
                  <i className="pi pi-file-pdf text-white text-2xl"></i>
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-white tracking-tight">
                    FastReport <span className="text-blue-200">Pro</span>
                  </h1>
                  <p className="text-blue-100 text-sm font-light mt-1">
                    Enterprise Reporting Solution
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-6">
                <div className="hidden md:flex items-center space-x-4">
                  <div className="text-center">
                    <div className="text-white text-lg font-semibold">15+</div>
                    <div className="text-blue-200 text-xs">Report Types</div>
                  </div>
                  <div className="h-8 w-px bg-blue-400"></div>
                  <div className="text-center">
                    <div className="text-white text-lg font-semibold">99.9%</div>
                    <div className="text-blue-200 text-xs">Uptime</div>
                  </div>
                  <div className="h-8 w-px bg-blue-400"></div>
                  <div className="text-center">
                    <div className="text-white text-lg font-semibold">24/7</div>
                    <div className="text-blue-200 text-xs">Support</div>
                  </div>
                </div>
                
                <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2 border border-white/20">
                  <span className="text-white text-sm font-medium">v2.4.1</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Navigation Bar */}
        <nav className="bg-white/80 backdrop-blur-sm border-b border-blue-200/50 shadow-sm">
          <div className="container mx-auto ">
            <div className="flex items-center">
              <button className="flex items-center space-x-2 text-blue-600 font-semibold border-b-2 border-blue-600 pb-2 px-1">
                <i className="pi pi-home text-sm"></i>
                <span>Dashboard</span>
              </button>
              <button className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors pb-2 px-1">
                <i className="pi pi-chart-bar text-sm"></i>
                <span>Analytics</span>
              </button>
              <button className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors pb-2 px-1">
                <i className="pi pi-history text-sm"></i>
                <span>History</span>
              </button>
              <button className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors pb-2 px-1">
                <i className="pi pi-cog text-sm"></i>
                <span>Settings</span>
              </button>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="container mx-auto">
          <Routes>
            <Route path="/" element={<FastReportViewer />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        {/* Enhanced Footer */}
        <footer className="bg-gradient-to-r from-slate-800 via-slate-900 to-blue-900 text-white mt-16">
          <div className="container mx-auto px-4 py-12">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="md:col-span-2">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="bg-blue-500 p-2 rounded-lg">
                    <i className="pi pi-shield text-white"></i>
                  </div>
                  <h3 className="text-xl font-bold">FastReport Pro</h3>
                </div>
                <p className="text-blue-200 leading-relaxed max-w-md">
                  Enterprise-grade reporting solution with advanced analytics, 
                  real-time data processing, and seamless integration capabilities.
                </p>
                <div className="flex space-x-4 mt-6">
                  <button className="bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-lg p-3 transition-all border border-white/20">
                    <i className="pi pi-twitter text-blue-300"></i>
                  </button>
                  <button className="bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-lg p-3 transition-all border border-white/20">
                    <i className="pi pi-github text-blue-300"></i>
                  </button>
                  <button className="bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-lg p-3 transition-all border border-white/20">
                    <i className="pi pi-linkedin text-blue-300"></i>
                  </button>
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold text-lg mb-4 text-white">Products</h4>
                <ul className="space-y-3 text-blue-200">
                  <li><a href="#" className="hover:text-white transition-colors">Enterprise</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Professional</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Starter</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Free Trial</a></li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-semibold text-lg mb-4 text-white">Support</h4>
                <ul className="space-y-3 text-blue-200">
                  <li><a href="#" className="hover:text-white transition-colors">Documentation</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">API Reference</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Community</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                </ul>
              </div>
            </div>
            
            <div className="border-t border-blue-700/50 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
              <p className="text-blue-300 text-sm">
                © 2024 FastReport Pro. All rights reserved.
              </p>
              <div className="flex space-x-6 mt-4 md:mt-0">
                <a href="#" className="text-blue-300 hover:text-white text-sm transition-colors">Privacy Policy</a>
                <a href="#" className="text-blue-300 hover:text-white text-sm transition-colors">Terms of Service</a>
                <a href="#" className="text-blue-300 hover:text-white text-sm transition-colors">Cookie Policy</a>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
}

// Enhanced NotFound Component
const NotFound = () => (
  <div className="min-h-[60vh] flex items-center justify-center p-4">
    <div className="text-center max-w-md mx-auto">
      <div className="bg-gradient-to-br from-orange-100 to-red-100 p-8 rounded-3xl shadow-2xl border border-orange-200/50">
        <div className="bg-orange-500/20 p-6 rounded-2xl inline-flex mb-6">
          <i className="pi pi-exclamation-triangle text-6xl text-orange-500"></i>
        </div>
        
        <h2 className="text-3xl font-bold text-gray-800 mb-3">404 - Page Not Found</h2>
        
        <p className="text-gray-600 mb-6 leading-relaxed">
          The page you're looking for seems to have wandered off into the digital void. 
          Let's get you back on track.
        </p>
        
        <div className="space-y-4">
          <button 
            onClick={() => window.history.back()}
            className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 px-6 rounded-xl font-semibold hover:from-orange-600 hover:to-red-600 transition-all shadow-lg hover:shadow-xl"
          >
            <i className="pi pi-arrow-left mr-2"></i>
            Go Back
          </button>
          
          <button 
            onClick={() => window.location.href = '/'}
            className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 text-white py-3 px-6 rounded-xl font-semibold hover:from-blue-600 hover:to-indigo-600 transition-all shadow-lg hover:shadow-xl"
          >
            <i className="pi pi-home mr-2"></i>
            Return Home
          </button>
        </div>
        
        <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
          <p className="text-sm text-blue-700">
            <i className="pi pi-info-circle mr-2"></i>
            If this issue persists, please contact our support team.
          </p>
        </div>
      </div>
    </div>
  </div>
);

export default App;