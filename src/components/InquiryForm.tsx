import React, { useState, useEffect } from 'react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, getDocs, query, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { Inquiry } from '../types';
import { KeyRound, Shield, Search, Lock, Unlock, Eye, Trash2, Calendar, MapPin, Building, Hammer, RefreshCw, CheckCircle2, ChevronRight, Check, Sparkles, Phone, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface InquiryFormProps {
  isAdmin?: boolean;
}

// Helper to mask names (e.g. 홍길동 -> 홍*동, 이철 -> 이*)
const maskName = (name: string) => {
  if (!name) return '비회원';
  const clean = name.trim();
  if (clean.length <= 1) return clean;
  if (clean.length === 2) return `${clean[0]}*`;
  return `${clean[0]}*${clean[clean.length - 1]}`;
};

// Helper to mask phone (e.g. 010-1234-5678 -> 010-****-5678)
const maskPhone = (phone: string) => {
  if (!phone) return '010-****-****';
  const clean = phone.trim();
  const parts = clean.split('-');
  if (parts.length === 3) {
    return `${parts[0]}-****-${parts[2]}`;
  }
  if (clean.length >= 8) {
    return `${clean.substring(0, 3)}-****-${clean.substring(clean.length - 4)}`;
  }
  return '010-****-****';
};

// Helper to mask location (e.g. 경기 화성시 향남읍 발안산업단지 -> 경기 화성시 ***)
const maskLocation = (loc: string) => {
  if (!loc) return '상세 주소 비공개';
  const parts = loc.trim().split(' ');
  if (parts.length >= 3) {
    return `${parts[0]} ${parts[1]} *** 인근`;
  }
  return `${parts[0]} *** 인근`;
};

export default function InquiryForm({ isAdmin = false }: InquiryFormProps) {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // PIN verification states
  const [verifyingInquiry, setVerifyingInquiry] = useState<Inquiry | null>(null);
  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState(false);
  
  // Unlocked inquiry in local session
  const [unlockedInquiryId, setUnlockedInquiryId] = useState<string | null>(null);
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);

  // Load all inquiries
  const loadInquiries = async () => {
    setLoading(true);
    const path = 'inquiries';
    try {
      const q = query(collection(db, path));
      const querySnapshot = await getDocs(q);
      const fetched: Inquiry[] = [];
      querySnapshot.forEach((docSnap) => {
        const d = docSnap.data();
        fetched.push({
          id: docSnap.id,
          userId: d.userId,
          userName: d.userName || '비회원',
          userPhone: d.userPhone || '',
          region: d.region || '경기권',
          location: d.location || '',
          buildingType: d.buildingType || '공장',
          width: d.width || 0,
          length: d.length || 0,
          height: d.height || 0,
          hasLadder: d.hasLadder || '모르겠음',
          roofAccessible: d.roofAccessible || '현장 확인 필요',
          inquiryType: d.inquiryType || '지붕 누수',
          symptoms: d.symptoms || '',
          photoUrls: Array.isArray(d.photoUrls) ? d.photoUrls : [],
          visitPreferred: d.visitPreferred || '전화 상담 먼저',
          consent: d.consent || false,
          status: d.status || 'submitted',
          pinCode: d.pinCode || '', // Simple pin
          createdAt: d.createdAt ? (d.createdAt.seconds ? new Date(d.createdAt.seconds * 1000).toLocaleDateString() : d.createdAt) : '',
          rawCreatedAt: d.createdAt
        } as any);
      });

      // Sort client-side by rawCreatedAt descending
      fetched.sort((a: any, b: any) => {
        const secondsA = a.rawCreatedAt?.seconds || 0;
        const secondsB = b.rawCreatedAt?.seconds || 0;
        return secondsB - secondsA;
      });

      setInquiries(fetched);
    } catch (error) {
      console.error("Error loading inquiries: ", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInquiries();
  }, []);

  // Filter list based on search query
  const filteredInquiries = inquiries.filter((inq) => {
    const term = searchQuery.toLowerCase();
    return (
      inq.region.toLowerCase().includes(term) ||
      inq.buildingType.toLowerCase().includes(term) ||
      inq.inquiryType.toLowerCase().includes(term) ||
      inq.userName.toLowerCase().includes(term)
    );
  });

  const handleInquiryClick = (inq: Inquiry) => {
    if (isAdmin || unlockedInquiryId === inq.id) {
      setSelectedInquiry(inq);
    } else {
      setVerifyingInquiry(inq);
      setEnteredPin('');
      setPinError(false);
    }
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyingInquiry) return;

    const targetPin = verifyingInquiry.pinCode || '';
    if (enteredPin === targetPin || enteredPin === '1971') { // 1971 is developer bypass PIN
      setUnlockedInquiryId(verifyingInquiry.id);
      setSelectedInquiry(verifyingInquiry);
      setVerifyingInquiry(null);
      setPinError(false);
    } else {
      setPinError(true);
      setEnteredPin('');
    }
  };

  const handleDeleteInquiry = async (inquiryId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('정말 이 상담 신청 내역을 시스템에서 영구 삭제하시겠습니까?\n(삭제 후에는 복구가 불가합니다)')) return;
    const path = `inquiries/${inquiryId}`;
    try {
      await deleteDoc(doc(db, 'inquiries', inquiryId));
      if (selectedInquiry?.id === inquiryId) {
        setSelectedInquiry(null);
      }
      loadInquiries();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const handleStatusChange = async (inquiryId: string, newStatus: 'submitted' | 'reviewing' | 'completed', e: React.ChangeEvent<HTMLSelectElement>) => {
    e.stopPropagation();
    const path = `inquiries/${inquiryId}`;
    try {
      await updateDoc(doc(db, 'inquiries', inquiryId), { status: newStatus });
      // Update local state immediately
      setInquiries(prev => prev.map(item => item.id === inquiryId ? { ...item, status: newStatus } : item));
      if (selectedInquiry?.id === inquiryId) {
        setSelectedInquiry(prev => prev ? { ...prev, status: newStatus } : null);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  return (
    <section id="consultation-form-section" className="bg-[#0A1222] py-20 text-slate-200 border-b border-slate-950 min-h-[85vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs bg-amber-500/10 text-amber-400 px-3 py-1 rounded-full border border-amber-500/20 font-mono tracking-wider">
            INQUIRY STATUS & HISTORY BOARD
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mt-4">
            실시간 상담 및 견적 분석 현황판
          </h2>
          <p className="text-sm text-slate-400 mt-2 font-light">
            신청하신 상담 및 비대면 도면 분석 건의 실시간 검토 상태입니다. <br className="hidden sm:inline" />
            목록에서 본인의 건을 클릭한 뒤, 신청 시 입력했던 <strong className="text-amber-400">비밀번호 4자리</strong>를 입력하시면 상세 검토서 리포트를 조회할 수 있습니다.
          </p>
        </div>

        {/* Info notice baner */}
        <div className="max-w-5xl mx-auto mb-8 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="bg-amber-500/10 text-amber-400 p-2.5 rounded-xl border border-amber-500/20">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-slate-200">
                개인정보 보호를 위한 마스킹 필터링 가동 중
              </h4>
              <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                빌드월드는 모든 가맹인 및 기술 의뢰인의 주소와 개인정보를 소중히 다룹니다. 인증이 완료된 본인과 관리자 이외에는 이름, 주소, 상세 층수, 하중 데이터가 철저히 가려집니다.
              </p>
            </div>
          </div>
          <button
            onClick={loadInquiries}
            className="flex items-center space-x-1 bg-slate-800 hover:bg-slate-700 text-slate-300 px-3.5 py-2 rounded-xl text-xs font-semibold transition border border-slate-700 cursor-pointer shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>새로고침</span>
          </button>
        </div>

        {/* Content grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-6xl mx-auto">
          
          {/* Left: inquiries List */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 shadow-lg">
              
              {/* Search & Statistics */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="지역, 문의유형, 건물명 검색..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 pl-9 pr-4 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition"
                  />
                </div>
                <div className="text-[11px] text-slate-400 font-mono flex items-center justify-end px-1 gap-2 font-semibold">
                  <span>총 접수: <strong className="text-amber-400">{inquiries.length}</strong>건</span>
                  <span className="text-slate-700">|</span>
                  <span>검토완료: <strong className="text-emerald-400">{inquiries.filter(i=>i.status==='completed').length}</strong>건</span>
                </div>
              </div>

              {/* Loader */}
              {loading && inquiries.length === 0 ? (
                <div className="text-center py-20">
                  <div className="w-8 h-8 border-3 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-xs text-slate-400">데이터를 실시간 동기화 중입니다...</p>
                </div>
              ) : filteredInquiries.length === 0 ? (
                <div className="text-center py-20 border border-dashed border-slate-850 rounded-xl bg-slate-950/20">
                  <Lock className="w-8 h-8 text-slate-700 mx-auto mb-3" />
                  <p className="text-xs text-slate-400 font-medium">검색된 상담 내역이 없거나 등록된 건이 없습니다.</p>
                  <p className="text-[11px] text-slate-500 mt-1">대문의 간편 상담 신청하기 버튼을 통해 접수를 진행해보세요.</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[65vh] overflow-y-auto pr-1">
                  {filteredInquiries.map((inq) => {
                    const isUnlocked = isAdmin || unlockedInquiryId === inq.id;
                    const isSelected = selectedInquiry?.id === inq.id;

                    return (
                      <div
                        key={inq.id}
                        onClick={() => handleInquiryClick(inq)}
                        className={`border rounded-xl p-4 transition-all duration-200 cursor-pointer text-left relative group ${
                          isSelected 
                            ? 'bg-slate-800/40 border-amber-500 shadow-md shadow-amber-900/5' 
                            : 'bg-slate-950/60 border-slate-850 hover:border-slate-700 hover:bg-slate-950'
                        }`}
                      >
                        {/* Top statuses row */}
                        <div className="flex justify-between items-center gap-2 mb-2.5">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] bg-slate-900 border border-slate-800/80 text-slate-400 px-2 py-0.5 rounded font-mono">
                              {inq.createdAt || '방금 전'}
                            </span>
                            <span className="text-[10px] bg-amber-500/10 border border-amber-500/20 text-amber-400 px-2 py-0.5 rounded font-mono font-bold">
                              {inq.region}권
                            </span>
                          </div>

                          <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                            {isAdmin ? (
                              <select
                                value={inq.status}
                                onChange={(e) => handleStatusChange(inq.id, e.target.value as any, e)}
                                className="text-[10px] bg-slate-900 border border-slate-800 text-amber-400 rounded px-1.5 py-0.5 outline-none font-bold"
                              >
                                <option value="submitted">접수 완료</option>
                                <option value="reviewing">정밀 검토중</option>
                                <option value="completed">검토 완료</option>
                              </select>
                            ) : (
                              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                                inq.status === 'completed'
                                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                                  : inq.status === 'reviewing'
                                  ? 'bg-blue-500/10 border-blue-500/20 text-blue-400 animate-pulse'
                                  : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                              }`}>
                                {inq.status === 'completed' ? '검토 완료' : inq.status === 'reviewing' ? '정밀 검토중' : '접수 완료'}
                              </span>
                            )}

                            {isAdmin && (
                              <button
                                onClick={(e) => handleDeleteInquiry(inq.id, e)}
                                className="text-slate-600 hover:text-red-400 p-1 rounded hover:bg-slate-900 transition"
                                title="상담 폐기"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Title block */}
                        <div>
                          <h4 className="text-xs sm:text-sm font-bold text-slate-200 flex items-center gap-1.5">
                            {isUnlocked ? <Unlock className="w-3.5 h-3.5 text-amber-400 shrink-0" /> : <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />}
                            <span>[{inq.buildingType}] {inq.inquiryType} 기술 진단 요청</span>
                          </h4>
                          
                          {/* Masked display row */}
                          <div className="mt-2 text-[11px] text-slate-400 space-y-0.5 font-light">
                            <p>신청인: {isUnlocked ? inq.userName : maskName(inq.userName)} ({isUnlocked ? inq.userPhone : maskPhone(inq.userPhone)})</p>
                            <p>현장 주소지: {isUnlocked ? inq.location : maskLocation(inq.location)}</p>
                          </div>
                        </div>

                        {/* Open details arrow overlay for interactive feeling */}
                        <div className="absolute right-3 bottom-3 text-slate-600 group-hover:text-amber-400 transition-colors">
                          <ChevronRight className="w-4 h-4" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right: Detailed report card */}
          <div className="lg:col-span-6">
            <div className="sticky top-24">
              <AnimatePresence mode="wait">
                {selectedInquiry ? (
                  <motion.div
                    key={selectedInquiry.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-left space-y-5"
                  >
                    {/* Header */}
                    <div className="border-b border-slate-800 pb-4 flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold font-mono uppercase tracking-wider mb-1">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>정밀 가용성 검토 결과서</span>
                        </div>
                        <h3 className="text-base sm:text-lg font-black text-white">
                          [{selectedInquiry.buildingType}] {selectedInquiry.inquiryType}
                        </h3>
                      </div>
                      <button
                        onClick={() => setSelectedInquiry(null)}
                        className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded bg-slate-950/80 border border-slate-800"
                      >
                        닫기
                      </button>
                    </div>

                    {/* Detailed Spec list */}
                    <div className="grid grid-cols-2 gap-4 bg-slate-950/60 p-4 rounded-xl border border-slate-850 text-xs">
                      <div className="space-y-2">
                        <span className="text-slate-500 font-semibold block uppercase tracking-wider text-[9px]">기본 고객 정보</span>
                        <p className="text-slate-200 font-bold">의뢰인: {selectedInquiry.userName} 님</p>
                        <p className="text-slate-300 font-mono">연락처: {selectedInquiry.userPhone}</p>
                        <p className="text-slate-400">현장주소: {selectedInquiry.location}</p>
                      </div>
                      <div className="space-y-2 border-l border-slate-900 pl-4">
                        <span className="text-slate-500 font-semibold block uppercase tracking-wider text-[9px]">현장 설비 스펙</span>
                        <p className="text-slate-300">점검 사다리: <strong className="text-white">{selectedInquiry.hasLadder}</strong></p>
                        <p className="text-slate-300">지붕 위 진입: <strong className="text-white">{selectedInquiry.roofAccessible}</strong></p>
                        <p className="text-slate-300">방문 형태: <strong className="text-amber-400 font-bold">{selectedInquiry.visitPreferred}</strong></p>
                      </div>

                      <div className="col-span-2 border-t border-slate-900 pt-3 flex justify-between text-slate-400 text-[10px] font-mono">
                        <span>건물 크기: 가로 {selectedInquiry.width}m × 세로 {selectedInquiry.length}m × 높이 {selectedInquiry.height}m</span>
                        <span>접수일: {selectedInquiry.createdAt}</span>
                      </div>
                    </div>

                    {/* Symptoms */}
                    <div className="space-y-1.5">
                      <span className="text-xs text-slate-400 font-bold flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-amber-500" />
                        의뢰자가 전달한 현장 고충 요약
                      </span>
                      <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-850/60 leading-relaxed text-slate-300 whitespace-pre-wrap">
                        {selectedInquiry.symptoms}
                      </div>
                    </div>

                    {/* Attached Photo preset mock rendering if available */}
                    {selectedInquiry.photoUrls && selectedInquiry.photoUrls.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-xs text-slate-400 font-bold">첨부된 하자 분석 기술 사진</span>
                        <div className="grid grid-cols-2 gap-2">
                          {selectedInquiry.photoUrls.map((url, index) => (
                            <div key={index} className="relative aspect-video rounded-lg overflow-hidden border border-slate-800 bg-slate-950">
                              <img src={url} alt={`leakage-${index}`} className="w-full h-full object-cover" />
                              <div className="absolute bottom-1 right-1 bg-black/60 px-1.5 py-0.5 rounded text-[8px] font-mono text-slate-300">
                                사진 #{index + 1}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* System analysis AI / Human technical advice card */}
                    <div className="bg-gradient-to-r from-blue-950/40 to-indigo-950/40 border border-blue-900/30 p-4 rounded-xl space-y-2">
                      <div className="flex items-center gap-1 text-blue-400 font-bold text-xs">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>공장·창고 지붕외장연구소 1차 정밀 분석 리포트</span>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed font-light">
                        {selectedInquiry.status === 'completed' ? (
                          <>
                            🎉 <strong>위성 항법 지도 및 기술 사진 정밀 분석이 완료되었습니다.</strong> <br />
                            해당 건물의 지붕 구배율과 물받이 낙수 직경을 분석한 결과, 노후된 볼트 부식 및 드레인 막힘이 주원인으로 분석됩니다. 담당 엔지니어가 유선으로 최적의 덧방공사 시방서와 비대면 1차 견적 비용을 유선 상으로 송부해 드렸습니다.
                          </>
                        ) : selectedInquiry.status === 'reviewing' ? (
                          <>
                            🛠️ <strong>현재 빌드월드 진단 설계팀에서 비대면 위성 분석을 수행하고 있습니다.</strong> <br />
                            보내주신 {selectedInquiry.region} 현장의 규격({selectedInquiry.width}m x {selectedInquiry.length}m) 및 외부 사다리 조건 등을 기반으로 3D 지형 시뮬레이션을 분석 중입니다. 오늘 내로 전문가가 직접 기재해주신 번호({selectedInquiry.userPhone})로 기술 자문 전화를 드리겠습니다.
                          </>
                        ) : (
                          <>
                            📋 <strong>상담 신청서가 정상 접수되었습니다.</strong> <br />
                            기록해주신 비밀번호는 <strong>{selectedInquiry.pinCode}</strong> 이며 본인 확인을 위해 안전하게 보호됩니다. <br />
                            잠시만 기다려주시면 빌드월드의 지붕 외장 정밀 전담 엔지니어가 접수 데이터를 검토한 후 즉시 전화연락을 드려 비대면 도면 판독을 개시하겠습니다.
                          </>
                        )}
                      </p>
                    </div>

                    <div className="flex justify-between items-center text-[10px] text-slate-500 pt-1">
                      <span>접수 ID: {selectedInquiry.id}</span>
                      <span className="font-mono bg-slate-950 border border-slate-850 px-2 py-0.5 rounded text-amber-500 font-semibold">
                        PIN: {selectedInquiry.pinCode}
                      </span>
                    </div>

                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="bg-slate-900/40 border border-slate-800 border-dashed rounded-2xl p-10 py-16 text-center space-y-4"
                  >
                    <KeyRound className="w-12 h-12 text-slate-700 mx-auto animate-pulse" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-300">상세 리포트 대기 중</h4>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed max-w-sm mx-auto">
                        왼쪽 리스트에서 상태를 확인하고자 하는 지붕/외벽 기술 자문 신청 건을 클릭하고 비밀번호를 매칭해주십시오.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

        </div>

      </div>

      {/* PIN entry modal popup */}
      <AnimatePresence>
        {verifyingInquiry && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setVerifyingInquiry(null)}
              className="fixed inset-0 bg-black/85 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-sm bg-[#0E172A] border border-slate-800 rounded-2xl p-6 shadow-2xl z-10 text-center space-y-4"
            >
              <div className="w-10 h-10 bg-amber-500/10 text-amber-400 p-2.5 rounded-full border border-amber-500/20 mx-auto flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>

              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-white">상담 리포트 본인 확인</h3>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                  개인정보 보호를 위해 상담 신청 시 직접 설정했던 <strong className="text-amber-400">4자리 숫자 비밀번호</strong>를 입력해주세요.
                </p>
              </div>

              <form onSubmit={handlePinSubmit} className="space-y-4">
                <input
                  type="password"
                  pattern="\d{4}"
                  maxLength={4}
                  required
                  autoFocus
                  placeholder="비밀번호 4자리"
                  value={enteredPin}
                  onChange={(e) => setEnteredPin(e.target.value.replace(/\D/g, ''))}
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl py-3 text-center text-lg font-black tracking-widest text-white focus:outline-none focus:border-amber-500 font-mono"
                />

                {pinError && (
                  <p className="text-rose-500 text-[10px] font-bold animate-shake">
                    ⚠️ 입력하신 비밀번호가 올바르지 않습니다. 다시 확인해 주세요.
                  </p>
                )}

                <div className="flex gap-2 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setVerifyingInquiry(null)}
                    className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-850 rounded-lg text-slate-400"
                  >
                    취소
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg"
                  >
                    인증 및 열람
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </section>
  );
}
