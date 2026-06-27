import React, { useState } from 'react';
import { ActiveTab } from '../types';
import { Phone, Menu, X, Landmark, ChevronDown, Award, Lock, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Logo from './Logo';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  setSelectedServiceFilter?: (filter: string) => void;
  isAdmin: boolean;
  onAdminLoginClick: () => void;
  onAdminLogout: () => void;
}

export default function Header({ activeTab, setActiveTab, setSelectedServiceFilter, isAdmin, onAdminLoginClick, onAdminLogout }: HeaderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [serviceHovered, setServiceHovered] = useState(false);

  const navItems = [
    { id: 'home', label: '홈' },
    { id: 'intro', label: '연구소 소개' },
    { id: 'services', label: '서비스 안내', hasSub: true },
    { id: 'remodeling', label: '외장 리모델링' },
    { id: 'cases', label: '시공사례' },
    { id: 'gallery', label: '갤러리' },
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
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200 text-slate-800 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => handleTabClick('home')}>
            <Logo className="w-11 h-11 shadow-sm border border-slate-200/80 rounded-xl" />
            <div>
              <div className="flex items-center space-x-1">
                <span className="text-xs text-amber-600 font-semibold tracking-widest font-mono uppercase">BUILD WORLD</span>
                <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded border border-slate-200">전문 진단</span>
              </div>
              <h1 className="text-base sm:text-lg font-bold text-slate-800 tracking-tight flex items-center gap-1">
                빌드월드 <span className="text-slate-500 font-normal text-xs sm:text-sm hidden xs:inline">공장·창고 지붕외장연구소</span>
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
                  className={`px-3 py-2 text-sm transition-colors duration-200 rounded-md flex items-center space-x-1 ${
                    activeTab === item.id
                      ? 'text-black bg-slate-100 font-black'
                      : 'text-black hover:text-amber-700 font-bold hover:bg-slate-50'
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
                        className="absolute left-0 mt-1 w-64 rounded-lg bg-white border border-slate-200 shadow-xl py-2 text-slate-700"
                      >
                        <div className="px-3.5 py-1.5 border-b border-slate-100 text-xs text-slate-400 font-semibold tracking-wider">
                          서비스 유형 (클릭 시 우측 필터이동)
                        </div>
                        {serviceSubItems.map((sub, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleSubItemClick(sub.filter)}
                            className="w-full text-left px-4 py-2 text-xs hover:bg-slate-50 hover:text-amber-600 transition-colors flex items-center justify-between"
                          >
                            <span>{sub.label}</span>
                            <span className="text-[10px] text-slate-400 font-mono bg-slate-100 px-1 py-0.5 rounded">{sub.filter}</span>
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                )}
              </div>
            ))}
          </nav>

          {/* Quick Consultation Call Button & Admin status */}
          <div className="hidden sm:flex items-center space-x-3">
            {isAdmin ? (
              <div className="flex items-center space-x-2 bg-amber-50 border border-amber-200 px-3.5 py-2 rounded-lg text-xs font-semibold text-amber-700 shadow-sm">
                <Shield className="w-3.5 h-3.5 text-amber-600" />
                <span>관리자 모드</span>
                <button
                  onClick={onAdminLogout}
                  className="bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 px-2 py-1 rounded ml-1.5 transition border border-slate-200 text-[10px] cursor-pointer"
                >
                  로그아웃
                </button>
              </div>
            ) : (
              <button
                onClick={onAdminLoginClick}
                className="flex items-center space-x-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 px-3.5 py-2 rounded-lg text-xs font-semibold transition border border-slate-200 cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5 text-slate-500" />
                <span>관리자 로그인</span>
              </button>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex lg:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-slate-500 hover:text-slate-800 hover:bg-slate-100 focus:outline-none"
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
            className="lg:hidden bg-white border-t border-slate-200"
          >
            <div className="px-2 pt-2 pb-3 space-y-1">
              {navItems.map((item) => (
                <div key={item.id} className="block">
                  <button
                    onClick={() => handleTabClick(item.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-md text-base transition-colors ${
                      activeTab === item.id
                        ? 'text-black bg-slate-100 font-black'
                        : 'text-black hover:text-amber-700 font-bold hover:bg-slate-50'
                    }`}
                  >
                    {item.label}
                  </button>

                  {/* Mobile Sub menu expansion */}
                  {item.hasSub && (
                    <div className="pl-6 pr-2 py-1 space-y-1 bg-slate-50 rounded-lg my-1">
                      {serviceSubItems.map((sub, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSubItemClick(sub.filter)}
                          className="w-full text-left py-2 text-xs text-slate-500 hover:text-amber-700 flex justify-between"
                        >
                          <span>· {sub.label}</span>
                          <span className="text-[9px] bg-white text-slate-400 px-1.5 py-0.2 rounded border border-slate-200">{sub.filter}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <div className="pt-4 pb-2 px-3 border-t border-slate-200 space-y-2">
                {isAdmin ? (
                  <div className="flex items-center justify-between bg-amber-50 border border-amber-200 px-4 py-3 rounded-lg text-sm font-semibold text-amber-700">
                    <div className="flex items-center space-x-2">
                      <Shield className="w-4 h-4 text-amber-600" />
                      <span>관리자 모드 실행 중</span>
                    </div>
                    <button
                      onClick={() => {
                        onAdminLogout();
                        setIsOpen(false);
                      }}
                      className="bg-white text-slate-600 px-3 py-1.5 rounded-md text-xs border border-slate-200 hover:text-slate-900"
                    >
                      로그아웃
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      onAdminLoginClick();
                      setIsOpen(false);
                    }}
                    className="w-full flex items-center justify-center space-x-2 bg-slate-50 hover:bg-slate-100 text-slate-600 py-3 rounded-lg text-sm font-semibold border border-slate-200"
                  >
                    <Lock className="w-4 h-4 text-slate-500" />
                    <span>관리자 로그인</span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
