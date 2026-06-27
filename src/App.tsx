import React, { useState, useEffect } from 'react';
import { ActiveTab, Case } from './types';
import Header from './components/Header';
import AdminLoginModal from './components/AdminLoginModal';
import InquiryCreateModal from './components/InquiryCreateModal';
import HeroSlider from './components/HeroSlider';
import QuickService from './components/QuickService';
import WhyUs from './components/WhyUs';
import CasesGrid from './components/CasesGrid';
import InquiryForm from './components/InquiryForm';
import Gallery from './components/Gallery';
import ExteriorRemodeling from './components/ExteriorRemodeling';
import Introduction from './components/Introduction';
import ServicesIntro from './components/ServicesIntro';
import ProductIntroduction from './components/ProductIntroduction';
import Footer from './components/Footer';
import { INITIAL_ARTICLES, INITIAL_CASES } from './data/mockData';
import { db, auth, googleProvider } from './firebase';
import { signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';
import {
  Wrench,
  Hammer,
  ShieldCheck,
  ChevronDown,
  Phone,
  Calendar,
  Layers,
  Sparkles,
  HelpCircle,
  TrendingUp,
  Award,
  ChevronRight,
  Droplet,
  Grid,
  FileSpreadsheet,
  ArrowRight,
  UserCheck,
  Settings,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isInquiryCreateModalOpen, setIsInquiryCreateModalOpen] = useState(false);
  const [prefilledInquiryInfo, setPrefilledInquiryInfo] = useState<any>(null);
  const [selectedServiceFilter, setSelectedServiceFilter] = useState<string>('');

  // Accordion state for common issues section
  const [openIssueIdx, setOpenIssueIdx] = useState<number | null>(null);

  // Monitor auth state and check admin privilege
  useEffect(() => {
    const checkAdminStatus = () => {
      const localAdmin = localStorage.getItem('localAdmin') === 'true';
      const googleAdmin = auth.currentUser?.email === 'mr.com1971@gmail.com';
      setIsAdmin(localAdmin || googleAdmin);
    };

    checkAdminStatus();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      const googleAdmin = currentUser?.email === 'mr.com1971@gmail.com';
      const localAdmin = localStorage.getItem('localAdmin') === 'true';
      setIsAdmin(localAdmin || googleAdmin);
    });

    return () => unsubscribe();
  }, []);

  const handleAdminLoginSuccess = (type: 'google' | 'password') => {
    setIsAdmin(true);
  };

  const handleAdminLogout = async () => {
    try {
      localStorage.removeItem('localAdmin');
      await signOut(auth);
      setIsAdmin(false);
    } catch (err) {
      console.error('Sign-out failed: ', err);
    }
  };

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Google Sign-in failed: ', err);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Sign-out failed: ', err);
    }
  };

  const handlePrefillAndRedirect = (info: any) => {
    setPrefilledInquiryInfo(info);
    setIsInquiryCreateModalOpen(true);
  };

  const handleServiceClickAndFilter = (filter: string) => {
    setSelectedServiceFilter(filter);
    setActiveTab('cases');
  };

  // 8 sub-categories for service list
  const servicesList = [
    {
      title: '지붕 누수 진단·보수',
      desc: '미세 누수 지점 정밀 열감지 촬영 및 노후 코킹 스크래핑 밀봉 복원',
      bulletPoints: ['드론/열화상 특수 카메라 정밀 촬영', '노후 실란트 기밀 올스크래핑 제거', '내후성 특수 우레탄 코킹 및 고신율 방수 복강'],
      icon: Droplet,
      filter: '누수보수'
    },
    {
      title: '빗물받이·드레인 보수',
      desc: '구배 불량 해소 및 녹슬지 않는 대용량 SUS304 스테인리스 교체',
      bulletPoints: ['고부식 아연강판 빗물받이 철거', '내식성 영구 SUS304 특수 가터 절곡 설치', '드레인 관경 확장 (125mm-150mm) 선홈통 파이프 증설'],
      icon: Wrench,
      filter: '물받이'
    },
    {
      title: '지붕강판 덧방공사',
      desc: '기존 지붕 철거 없이 가동 정단 없는 고성능 루프온루프 공법',
      bulletPoints: ['산업폐기물 처리비 및 노무비 50% 절감', '기존 단열재를 보존하여 단열 시너지 형성', '강도 높은 고품질 칼라강판 보강 시공'],
      icon: Hammer,
      filter: '덧방공사'
    },
    {
      title: '지붕판넬 보수·교체',
      desc: '태풍 및 폭설 피해 판넬 교체 및 단열 마감 패킹 인장 복원',
      bulletPoints: ['풍압 지지대 인장 및 구조 보조 프레임 보강', '국소 변형 지붕 판넬 부분 정밀 절개 교체', '조인트 볼트 보강 패킹 캡 전면 설치'],
      icon: Layers,
      filter: '지붕'
    },
    {
      title: '외벽판넬 보수·교체',
      desc: '이음부 수축 팽창 거동 대항 특수 우레탄 메지 기밀 복원',
      bulletPoints: ['줄눈 백업재 신설 및 고탄성 외부 메지 충진', '코너 마감 후레싱 녹 탈락 부위 부분 절각 재시공', '파손된 샌드위치 판넬 부분 교체 복구'],
      icon: Settings,
      filter: '외벽'
    },
    {
      title: '외벽 리모델링',
      desc: '노후 공장 외관의 현대적 메탈 패널 및 징크 패널 덧씌우기',
      bulletPoints: ['비계 조립 및 구조 벽체 보조 하지틀 설치', '초경량 메탈판넬/고품질 징크 패널 마감 리모델링', '단열 법적 기준을 준수하는 내화 샌드위치 적용'],
      icon: Sparkles,
      filter: '리모델링'
    },
    {
      title: '후레싱·실링·마감 보강',
      desc: '처마 단부 및 벽체 조인트 틈새 전면 후레싱 절곡 밀봉 시공',
      bulletPoints: ['용마루, 처마, 코너용 맞춤 절곡 마감 판재', '누수 다발 지점 3중 마감 패드 및 실란트 코킹', '강풍 대항 단부 이탈 방지 피치 조절 고정'],
      icon: ShieldCheck,
      filter: '누수보수'
    },
    {
      title: '공장·창고 유지보수 점검',
      desc: '장마철 및 겨울 폭설 대비 공장 지붕 가터 안전성 정기 검수 서비스',
      bulletPoints: ['빗물받이 토사 적체 퇴적물 고압 청소 제거', '지붕 파스너 볼트 캡 마모율 계측', '동파 위험 배수 밸브 선홈통 보강 리포트'],
      icon: FileSpreadsheet,
      filter: '누수보수'
    }
  ];

  // 7 common issues
  const commonIssues = [
    {
      q: '비가 오면 처마 끝에서 물이 넘치는 경우',
      a: '원인: 대부분 빗물받이 구배(기울기)가 틀어졌거나, 낙엽/토사 오물이 드레인 입구를 막아 배수 수위가 상승하여 넘치는 현상입니다.\n해결: 고압 세척으로 퇴적물을 청소하고, 처진 물받이 브래킷을 수평 레벨기로 정밀 구배 재조정하거나 용량이 큰 SUS 빗물받이로 리모델링합니다.'
    },
    {
      q: '비가 그친 뒤에도 물이 계속 떨어지는 경우',
      a: '원인: 지붕 샌드위치 판넬 내부 단열재(그라스울/우레탄폼)가 오랜 누수로 인해 스펀지처럼 빗물을 잔뜩 머금고 있는 상태입니다. 비가 그쳐도 머금은 물이 지속적으로 하부로 새어 나옵니다.\n해결: 젖어있는 판넬 부위를 정밀 탐색하여 환기 홀 또는 부분 보수를 진행하거나, 전체적으로 판넬 수명이 다한 경우 지붕 덧방을 제안해 드립니다.'
    },
    {
      q: '실내 천장이나 벽체에 물자국이 생기는 경우',
      a: '원인: 지붕 볼트 파스너의 고무 와셔 노화, 또는 벽체 판넬 조인트 코킹의 미세 균열을 통해 빗물이 서서히 스며들어 철골 트러스를 타고 흐르다가 맺힌 자국입니다.\n해결: 천장 물자국 뒤편의 배후 트러스를 추적하여 실제 지붕 외부 유입 지점을 정확히 진단 후, 3중 결속 패킹 실링 보강을 진행합니다.'
    },
    {
      q: '외벽판넬 이음부가 벌어진 경우',
      a: '원인: 공장 가동 시 내부 기계 진동이나 연중 기온 변화에 따른 판넬 신축 거동으로 인해 기존 충진된 실리콘이 버티지 못하고 찢어지고 이격된 하자입니다.\n해결: 기존 무실리콘/노화 실리콘을 전면 스크래핑 제거 후, 신축 복원력이 뛰어난 특수 우레탄 코킹 및 기밀 백업재를 삽입 시공합니다.'
    },
    {
      q: '지붕 피스 체결부 주변에 녹이 생긴 경우',
      a: '원인: 피스(볼트) 체결 시 칼라강판 피막이 미세하게 긁히고 피스홀 틈새에 물이 정체되어 피스 주변부터 녹 부식이 동심원으로 번지며 구멍이 커집니다.\n해결: 부식된 기존 피스를 철거하고 고장력 아연 도금 피스로 교체 후, 내후성 실리콘과 특수 방수 캡(볼트 캡)을 이중으로 씌워 습기 접촉을 완벽히 차단합니다.'
    },
    {
      q: '물받이와 드레인 주변에 막힘이나 역류가 있는 경우',
      a: '원인: 공장 주변 나무의 낙엽이나 산단 토사가 좁은 배수 드레인 입구를 막고 있어 배수 용량이 누적 강수량을 이기지 못해 실내로 강수 역강 현상이 생깁니다.\n해결: 드레인 파이프 선홈통 지름을 기존 75-100mm에서 125-150mm급 고용량으로 확장 교체 타공 시공하여 순시 배수력을 2배 이상 높여 줍니다.'
    },
    {
      q: '오래된 판넬 지붕에 부식과 변형이 생긴 경우',
      a: '원인: 공장 준공 후 15~20년이 경과하면 강판 도막 유효수명이 다하여 표면 백화 현상 및 녹 부식이 광범위하게 일어나 강판 두께가 얇아지고 밟으면 무너지는 위험한 상태입니다.\n해결: 노후 판넬을 완전히 걷어내고 조업을 중단하기보다는, 기존 강판 위에 고밀도 단열 충진 프레임을 깔고 신규 리지드 칼라강판을 씌우는 경제적인 루프온루프 덧방공사를 제안합니다.'
    }
  ];

  return (
    <div className="min-h-screen font-sans flex flex-col justify-between text-slate-800">
      {/* Header component */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        setSelectedServiceFilter={setSelectedServiceFilter}
        isAdmin={isAdmin}
        onAdminLoginClick={() => setIsAdminModalOpen(true)}
        onAdminLogout={handleAdminLogout}
      />

      {/* Main content display based on activeTab */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="space-y-0"
            >
              {/* 1. Main panorama slide */}
              <HeroSlider
                onQuoteClick={() => setActiveTab('inquiry')}
                onCasesClick={() => setActiveTab('cases')}
              />

              {/* 4. Representative construction cases preview (Moved right under HeroSlider) */}
              <section className="bg-[#0B1528] py-12 border-b border-slate-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <CasesGrid
                    onQuoteClick={handlePrefillAndRedirect}
                    limit={3}
                    isAdmin={isAdmin}
                  />

                  <div className="text-center mt-12">
                    <button
                      onClick={() => setActiveTab('cases')}
                      className="inline-flex items-center space-x-2 bg-slate-900 hover:bg-slate-800 text-white border border-slate-800 hover:border-slate-700 px-6 py-3.5 rounded-xl text-xs font-semibold transition shadow-md cursor-pointer"
                    >
                      <span>시공사례 및 점검포트폴리오 전체보기</span>
                      <ChevronRight className="w-4 h-4 text-amber-400" />
                    </button>
                  </div>
                </div>
              </section>



              {/* 2. Fast service menu */}
              <QuickService
                onFilterClick={handleServiceClickAndFilter}
                onInquiryClick={() => setActiveTab('inquiry')}
              />

              {/* 3. Why BuildWorld Section */}
              <WhyUs />

              {/* 5. Service 안내 (8 categories) */}
              <section className="bg-[#0A1222] py-20 border-b border-slate-950">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="text-center max-w-3xl mx-auto mb-16">
                    <span className="text-xs bg-amber-400/10 text-amber-400 px-3 py-1 rounded-full font-mono">CORE CAPABILITIES</span>
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-4">연구소 전문 서비스 분야</h3>
                    <p className="text-slate-400 text-sm mt-2 font-light">공장·창고의 지붕부터 외벽까지, 노후 형태와 설계 도면 기준으로 가장 가성비 높고 하자가 안 생기는 공법을 구성합니다.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {servicesList.map((srv, idx) => {
                      const Icon = srv.icon;
                      return (
                        <div key={idx} className="bg-slate-900 border border-slate-800/80 rounded-2xl p-6 hover:border-slate-700 transition flex flex-col justify-between">
                          <div>
                            <div className="w-10 h-10 bg-slate-950 text-amber-400 flex items-center justify-center rounded-lg border border-slate-800 mb-5">
                              <Icon className="w-5 h-5" />
                            </div>
                            <h4 className="text-base font-bold text-slate-100 mb-2">{srv.title}</h4>
                            <p className="text-[11px] text-slate-400 font-light leading-relaxed mb-4">{srv.desc}</p>
                            
                            <ul className="space-y-1.5 border-t border-slate-800 pt-3">
                              {srv.bulletPoints.map((pt, pIdx) => (
                                <li key={pIdx} className="text-[10px] text-slate-400 flex items-start gap-1">
                                  <span className="text-amber-400">·</span>
                                  <span>{pt}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <button
                            onClick={() => handleServiceClickAndFilter(srv.filter)}
                            className="w-full mt-6 bg-slate-950 hover:bg-slate-800 text-slate-300 py-2 rounded text-[10px] font-semibold flex items-center justify-center gap-1 border border-slate-800/80 transition"
                          >
                            <span>관련 시공 확인</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* 6. 공사 진행 절차 (7 steps) */}
              <section className="bg-[#0B1528] py-20 border-b border-slate-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="text-center max-w-3xl mx-auto mb-16">
                    <span className="text-xs bg-blue-500/10 text-blue-400 px-3 py-1 rounded-full font-mono">CONSTRUCTION PROCESS</span>
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-4">정밀 공사 진행 절차</h3>
                    <p className="text-slate-400 text-sm mt-2 font-light">임시 땜질식 임시 처치로 가치를 흐리지 않고, 공학적인 진단 프로토콜을 거쳐 최종 검수를 마무리합니다.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 relative">
                    {[
                      { step: '1단계', name: '상담 접수', desc: '온라인 폼 및 전화로 하자 증상 1차 간이 접수' },
                      { step: '2단계', name: '사진 및 증상 확인', desc: '위성 도면 분석 및 기술 사진 판독' },
                      { step: '3단계', name: '현장 확인', desc: '연구소장 직접 공장 지붕 실사 기밀 계측' },
                      { step: '4단계', name: '공사 방향 제안', desc: '부분보수 / 덧방 / 교체 구간 선별 설계' },
                      { step: '5단계', name: '견적 안내', desc: '자재 등급 및 투명 마감 사양서 전달' },
                      { step: '6단계', name: '시공 진행', desc: '고소 조업가동 조율 안전 규정 수립 시공' },
                      { step: '7단계', name: '마무리 점검', desc: '수위 압력 담수 테스트 후 최종 준공보고' }
                    ].map((step, idx) => (
                      <div key={idx} className="bg-slate-900/60 border border-slate-800/60 rounded-xl p-5 text-center relative flex flex-col justify-between">
                        <div>
                          <span className="text-[10px] text-amber-400 font-bold font-mono block mb-2">{step.step}</span>
                          <h4 className="text-sm font-bold text-slate-100 mb-1">{step.name}</h4>
                          <p className="text-[10px] text-slate-400 leading-relaxed font-light">{step.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* 7. 자주 발생하는 문제 */}
              <section className="bg-[#0A1222] py-20 border-b border-slate-950">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="text-center mb-12">
                    <span className="text-xs bg-amber-400/10 text-amber-400 px-3 py-1 rounded-full font-mono">COMMON TROUBLES</span>
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-white mt-4 tracking-tight">지붕·외벽 자주 발생하는 문제</h3>
                    <p className="text-slate-400 text-sm mt-1 font-light">공장 지붕외장에 나타나는 일반적인 결함 패턴들과, 이를 완벽하게 차단하는 연구소의 해결책입니다.</p>
                  </div>

                  <div className="space-y-3">
                    {commonIssues.map((issue, idx) => {
                      const isOpen = openIssueIdx === idx;
                      return (
                        <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                          <button
                            onClick={() => setOpenIssueIdx(isOpen ? null : idx)}
                            className="w-full text-left px-5 py-4 flex items-center justify-between text-xs sm:text-sm font-semibold text-slate-200 hover:bg-slate-800/40 transition"
                          >
                            <span className="flex items-center gap-2">
                              <span className="text-amber-400 font-mono font-bold">Q{idx+1}.</span>
                              <span>{issue.q}</span>
                            </span>
                            <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                          </button>
                          
                          <AnimatePresence>
                            {isOpen && (
                              <motion.div
                                initial={{ height: 0 }}
                                animate={{ height: 'auto' }}
                                exit={{ height: 0 }}
                                transition={{ duration: 0.2 }}
                                className="bg-slate-950/40 border-t border-slate-900 text-xs text-slate-400 leading-relaxed p-5 font-light whitespace-pre-line"
                              >
                                {issue.a}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* 9. 상담·전화 연결 유도 배너 */}
              <section className="bg-gradient-to-b from-[#0A1222] via-[#0C1528] to-[#0A1222] py-24 border-b border-slate-950 text-center relative overflow-hidden">
                {/* Background ambient light */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
                
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 relative z-10">
                  <div className="space-y-4">
                    <span className="text-sm text-amber-400 bg-amber-400/10 border border-amber-400/20 px-4 py-1.5 rounded-full font-mono font-bold tracking-widest uppercase inline-block">
                      DIRECT ENGINEER CALL LINE
                    </span>
                    <h3 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight tracking-tight">
                      공장·창고 지붕외장 문제, <br />
                      정밀 공학 진단과 직통 전화로 시원하게 해결하세요.
                    </h3>
                    <p className="text-base sm:text-lg text-slate-400 font-light leading-relaxed max-w-3xl mx-auto font-sans">
                      드론 위성 정밀 분석 및 1차 비대면 도면 판독을 무료로 즉시 지원합니다. <br className="hidden sm:inline" />
                      골치 아픈 지붕 누수, 선홈통 물받이 처짐 문제 등 기술 사양을 전담 소장과 바로 상의하십시오.
                    </p>
                  </div>

                  {/* Redesigned Large Phone Line Container (50% size increase & beautifully balanced) */}
                  <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-8 sm:p-10 max-w-2xl mx-auto space-y-6 shadow-2xl">
                    <div className="space-y-2">
                      <span className="text-base sm:text-lg text-slate-300 font-semibold block">
                        기다림 없는 실시간 직통 엔지니어 연결
                      </span>
                      <p className="text-xs sm:text-sm text-slate-400 font-light">
                        모바일에서 아래 번호를 터치하시면 대표 엔지니어와 즉시 연결됩니다.
                      </p>
                    </div>

                    <a
                      href="tel:070-5222-7774"
                      className="inline-flex items-center justify-center gap-4 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black px-8 py-5 sm:px-10 sm:py-6 rounded-2xl shadow-xl shadow-amber-500/10 hover:shadow-amber-500/20 transition-all duration-300 border border-amber-300/30 text-2xl sm:text-3xl lg:text-4xl w-full"
                    >
                      <Phone className="w-6 h-6 sm:w-8 sm:h-8 text-slate-950 animate-bounce" />
                      <span>070-5222-7774</span>
                    </a>

                    <div className="pt-2">
                      <span className="text-[11px] sm:text-xs text-amber-500/80 font-medium bg-amber-500/5 px-3 py-1 rounded-full border border-amber-500/10">
                        평일/주말 상시 기술 상담 및 긴급 누수 문의 접수 중
                      </span>
                    </div>
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {activeTab === 'intro' && <Introduction />}

          {activeTab === 'services' && (
            <ServicesIntro
              onFilterClick={handleServiceClickAndFilter}
              onInquiryClick={handlePrefillAndRedirect}
            />
          )}

          {activeTab === 'cases' && (
            <CasesGrid
              onQuoteClick={handlePrefillAndRedirect}
              selectedFilterFromService={selectedServiceFilter}
              setSelectedFilterFromService={setSelectedServiceFilter}
              isAdmin={isAdmin}
            />
          )}

          {activeTab === 'gallery' && (
            <Gallery isAdmin={isAdmin} />
          )}

          {activeTab === 'remodeling' && (
            <ExteriorRemodeling 
              onQuoteClick={() => handlePrefillAndRedirect({
                buildingType: '공장',
                workType: '리모델링',
                description: '공장·창고 외장 리모델링 정밀 방문 실측 및 상세 견적 문의드립니다.'
              })} 
            />
          )}

          {activeTab === 'inquiry' && (
            <ProductIntroduction isAdmin={isAdmin} />
          )}
        </AnimatePresence>
      </main>

      {/* 10. Footer component */}
      <Footer />

      {/* Floating Action Menu for Quick Support (PC & Mobile) */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col gap-2.5">
        {/* Floating Quick Call */}
        <a
          href="tel:070-5222-7774"
          className="flex items-center justify-center w-12 h-12 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white rounded-full shadow-2xl border border-emerald-400/20 hover:scale-105 transition"
          title="전화 상담 연결"
        >
          <Phone className="w-5 h-5 animate-bounce" />
        </a>

        {/* Floating Quote Enquiry */}
        <button
          onClick={() => {
            setPrefilledInquiryInfo(null);
            setIsInquiryCreateModalOpen(true);
          }}
          className="flex items-center justify-center w-12 h-12 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-full shadow-2xl hover:scale-105 transition cursor-pointer"
          title="견적 문의 접수"
        >
          <FileSpreadsheet className="w-5 h-5" />
        </button>

        {/* Floating Cases */}
        <button
          onClick={() => setActiveTab('cases')}
          className="flex items-center justify-center w-12 h-12 bg-slate-900 hover:bg-slate-800 text-slate-100 border border-slate-800 rounded-full shadow-2xl hover:scale-105 transition"
          title="시공사례 보기"
        >
          <Grid className="w-5 h-5" />
        </button>
      </div>

      <AdminLoginModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        onLoginSuccess={handleAdminLoginSuccess}
      />

      <InquiryCreateModal
        isOpen={isInquiryCreateModalOpen}
        onClose={() => setIsInquiryCreateModalOpen(false)}
        prefilledInfo={prefilledInquiryInfo}
        onSuccess={() => {
          setActiveTab('inquiry');
          setPrefilledInquiryInfo(null);
        }}
      />
    </div>
  );
}
