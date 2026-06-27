import React, { useState } from 'react';
import { ActiveTab } from '../types';
import { Phone, Menu, X, Landmark, ChevronDown, Award } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  setSelectedServiceFilter?: (filter: string) => void;
}

export default function Header({ activeTab, setActiveTab, setSelectedServiceFilter }: HeaderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [serviceHovered, setServiceHovered] = useState(false);

  const navItems = [
    { id: 'home', label: '홈' },
    { id: 'intro', label: '연구소 소개' },
    { id: 'services', label: '서비스 안내', hasSub: true },
    { id: 'cases', label: '시공사례' },
    { id: 'info', label: '정보연구소' },
    { id: 'inquiry', label: '상담·견적문의' },
  ];

  const serviceSubItems = [
    { label: '지붕 누수 진단·보수', filter: '누수보수' },
    { label: '빗물받이·드레인 보수', filter: '물받이' },
    { label: '지붕강판 덧방공사', filter: '덧방공사' },
    { label: '지붕판넬 보수·교체', filter: '지붕' },
    { label: '외벽판넬 보수·교체', filter: '외벽' },
    { label: '외벽 리모델링', filter: '리모델링' },
    { label: '후레싱·실링·마감 보강', filter: '누수보수' },
    { label: '공장·창고 유지보수 점검', filter: '누수보수' }
  ];

  const handleTabClick = (tabId: string) => {
    if (setSelectedServiceFilter) {
      setSelectedServiceFilter('');
    }
    setActiveTab(tabId as ActiveTab);
    setIsOpen(false);
  };

  const handleSubItemClick = (filter: string) => {
    if (setSelectedServiceFilter) {
      setSelectedServiceFilter(filter);
    }
    setActiveTab('cases');
    setIsOpen(false);
    setServiceHovered(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-[#0E1B2F]/95 backdrop-blur border-b border-slate-800 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => handleTabClick('home')}>
            <div className="bg-amber-500 text-slate-950 p-2 rounded-lg flex items-center justify-center font-bold shadow-md">
              <Landmark className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-1">
                <span className="text-xs text-amber-400 font-semibold tracking-widest font-mono uppercase">BUILD WORLD</span>
                <span className="text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.2 rounded border border-slate-700">전문 진단</span>
              </div>
              <h1 className="text-base sm:text-lg font-bold text-slate-100 tracking-tight flex items-center gap-1">
                빌드월드 <span className="text-slate-300 font-normal text-xs sm:text-sm hidden xs:inline">공장·창고 지붕외장연구소</span>
              </h1>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex space-x-1 xl:space-x-4 items-center">
            {navItems.map((item) => (
              <div
                key={item.id}
                className="relative"
                onMouseEnter={() => item.hasSub && setServiceHovered(true)}
                onMouseLeave={() => item.hasSub && setServiceHovered(false)}
              >
                <button
                  onClick={() => handleTabClick(item.id)}
                  className={`px-3 py-2 text-sm font-medium transition-colors duration-200 rounded-md flex items-center space-x-1 ${
                    activeTab === item.id
                      ? 'text-amber-400 bg-slate-800/60 font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/40'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.hasSub && <ChevronDown className="w-3.5 h-3.5 opacity-75" />}
                </button>

                {/* Dropdown Menu */}
                {item.hasSub && (
                  <AnimatePresence>
                    {serviceHovered && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        transition={{ duration: 0.15 }}
                        className="absolute left-0 mt-1 w-64 rounded-lg bg-[#0E1B2F] border border-slate-800 shadow-2xl py-2 text-slate-200"
                      >
                        <div className="px-3.5 py-1.5 border-b border-slate-800 text-xs text-slate-400 font-semibold tracking-wider">
                          서비스 유형 (클릭 시 우측 필터이동)
                        </div>
                        {serviceSubItems.map((sub, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleSubItemClick(sub.filter)}
                            className="w-full text-left px-4 py-2 text-xs hover:bg-slate-800 hover:text-amber-400 transition-colors flex items-center justify-between"
                          >
                            <span>{sub.label}</span>
                            <span className="text-[10px] text-slate-500 font-mono bg-slate-900 px-1 py-0.5 rounded">{sub.filter}</span>
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                )}
              </div>
            ))}
          </nav>

          {/* Quick Consultation Call Button */}
          <div className="hidden sm:flex items-center space-x-3">
            <a
              href="tel:070-5222-7774"
              className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 shadow-lg shadow-blue-900/40 border border-blue-500/30"
            >
              <Phone className="w-4 h-4 animate-bounce" />
              <span>정밀진단 문의: 070-5222-7774</span>
            </a>
          </div>

          {/* Mobile menu button */}
          <div className="flex lg:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 focus:outline-none"
              aria-expanded="false"
            >
              <span className="sr-only">메뉴 열기</span>
              {isOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="lg:hidden bg-[#0a1424] border-t border-slate-800"
          >
            <div className="px-2 pt-2 pb-3 space-y-1">
              {navItems.map((item) => (
                <div key={item.id} className="block">
                  <button
                    onClick={() => handleTabClick(item.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-md text-base font-medium transition-colors ${
                      activeTab === item.id
                        ? 'text-amber-400 bg-slate-800/80 font-bold'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/40'
                    }`}
                  >
                    {item.label}
                  </button>

                  {/* Mobile Sub menu expansion */}
                  {item.hasSub && (
                    <div className="pl-6 pr-2 py-1 space-y-1 bg-slate-950/40 rounded-lg my-1">
                      {serviceSubItems.map((sub, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSubItemClick(sub.filter)}
                          className="w-full text-left py-2 text-xs text-slate-400 hover:text-amber-400 flex justify-between"
                        >
                          <span>· {sub.label}</span>
                          <span className="text-[9px] bg-slate-900 text-slate-500 px-1.5 py-0.2 rounded">{sub.filter}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <div className="pt-4 pb-2 px-3 border-t border-slate-800">
                <a
                  href="tel:070-5222-7774"
                  className="flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-lg text-sm font-semibold shadow-lg"
                >
                  <Phone className="w-4 h-4 animate-pulse" />
                  <span>전화 상담문의: 070-5222-7774</span>
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
