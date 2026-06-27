import React, { useState, useEffect } from 'react';
import { db, auth, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import { signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { collection, addDoc, getDocs, query, where, orderBy, deleteDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Inquiry } from '../types';
import { LogIn, LogOut, CheckSquare, Sparkles, Building, Hammer, FileText, ChevronRight, Check, Trash2, Shield, Image as ImageIcon, HelpCircle, PhoneCall, History } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface InquiryFormProps {
  prefilledInfo?: any;
}

const playSuccessSound = () => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const now = ctx.currentTime;
    
    // Play a friendly arpeggio chime (C5 -> E5 -> G5 -> C6)
    const playTone = (freq: number, start: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      
      gainNode.gain.setValueAtTime(0, start);
      gainNode.gain.linearRampToValueAtTime(0.2, start + 0.03); // rapid fade-in
      gainNode.gain.exponentialRampToValueAtTime(0.001, start + duration); // exponential decay
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc.start(start);
      osc.stop(start + duration);
    };

    playTone(523.25, now, 0.4);       // C5
    playTone(659.25, now + 0.08, 0.4); // E5
    playTone(783.99, now + 0.16, 0.4); // G5
    playTone(1046.50, now + 0.24, 0.6); // C6
  } catch (err) {
    console.warn('Could not play success sound:', err);
  }
};

export default function InquiryForm({ prefilledInfo }: InquiryFormProps) {
  // Auth state
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Form fields
  const [userName, setUserName] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [region, setRegion] = useState('안산');
  const [location, setLocation] = useState('');
  const [buildingType, setBuildingType] = useState('공장');
  const [width, setWidth] = useState<number>(0);
  const [length, setLength] = useState<number>(0);
  const [height, setHeight] = useState<number>(0);
  const [hasLadder, setHasLadder] = useState('모르겠음');
  const [roofAccessible, setRoofAccessible] = useState('현장 확인 필요');
  const [inquiryType, setInquiryType] = useState('지붕 누수');
  const [symptoms, setSymptoms] = useState('');
  const [visitPreferred, setVisitPreferred] = useState('전화 상담 먼저');
  const [consent, setConsent] = useState(false);

  // Simulated uploads
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const [photoSelectorOpen, setPhotoSelectorOpen] = useState(false);

  // List of historical submissions
  const [myInquiries, setMyInquiries] = useState<Inquiry[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // 4 high-quality industrial damage preset mock images to let users play with simulated uploads
  const damagePresets = [
    { name: '지붕 볼트 부식', url: '/src/assets/images/roof_leakage_repair_1782569128508.jpg' },
    { name: '물받이 녹/오염', url: '/src/assets/images/gutter_replacement_1782569148800.jpg' },
    { name: '판넬 균열/벌어짐', url: '/src/assets/images/cladding_renovation_1782569164220.jpg' },
    { name: '지붕 판넬 부식', url: '/src/assets/images/metal_roof_overlay_1782569180031.jpg' }
  ];

  // Monitor auth state change
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
      if (currentUser) {
        setUserName(currentUser.displayName || '');
        loadMyInquiries(currentUser.uid);
      } else {
        setMyInquiries([]);
      }
    });
    return () => unsubscribe();
  }, []);

  // Handle pre-filled parameters from portfolio card click
  useEffect(() => {
    if (prefilledInfo) {
      if (prefilledInfo.region) setRegion(prefilledInfo.region);
      if (prefilledInfo.buildingType) setBuildingType(prefilledInfo.buildingType);
      if (prefilledInfo.inquiryType) setInquiryType(prefilledInfo.inquiryType);
      if (prefilledInfo.symptoms) setSymptoms(prefilledInfo.symptoms);
      
      // Auto scroll to form
      const element = document.getElementById('consultation-form-section');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [prefilledInfo]);

  // Load inquiries of the authenticated user from Firestore
  const loadMyInquiries = async (uid: string) => {
    setLoadingHistory(true);
    const path = 'inquiries';
    try {
      // Query without orderBy to completely bypass complex composite index requirement
      const q = query(
        collection(db, path),
        where('userId', '==', uid)
      );
      const querySnapshot = await getDocs(q);
      const fetched: Inquiry[] = [];
      querySnapshot.forEach((doc) => {
        const d = doc.data();
        fetched.push({
          id: doc.id,
          userId: d.userId,
          userName: d.userName,
          userPhone: d.userPhone,
          region: d.region,
          location: d.location,
          buildingType: d.buildingType,
          width: d.width,
          length: d.length,
          height: d.height,
          hasLadder: d.hasLadder,
          roofAccessible: d.roofAccessible,
          inquiryType: d.inquiryType,
          symptoms: d.symptoms,
          photoUrls: Array.isArray(d.photoUrls) ? d.photoUrls : [],
          visitPreferred: d.visitPreferred,
          consent: d.consent,
          status: d.status || 'submitted',
          createdAt: d.createdAt ? (d.createdAt.seconds ? new Date(d.createdAt.seconds * 1000).toLocaleDateString() : d.createdAt) : '',
          rawCreatedAt: d.createdAt // save raw timestamp for client sorting
        } as any);
      });

      // Sort client-side by createdAt descending
      fetched.sort((a: any, b: any) => {
        const secondsA = a.rawCreatedAt?.seconds || 0;
        const secondsB = b.rawCreatedAt?.seconds || 0;
        return secondsB - secondsA;
      });

      setMyInquiries(fetched);
    } catch (error) {
      console.warn("Error loading inquiry history: ", error);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Sign-in failed: ', error);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Sign-out failed: ', error);
    }
  };

  // Submit consultation to Firestore
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.trim()) {
      setSubmitError('상세 주소 또는 대략적 위치는 필수 입력 사항입니다.');
      return;
    }
    if (!consent) {
      setSubmitError('개인정보 수집 및 이용에 동의해주셔야 제출할 수 있습니다.');
      return;
    }

    setSubmitSuccess(false);
    setSubmitError(null);

    const path = 'inquiries';
    try {
      const userIdToSave = user ? user.uid : 'guest_anonymous';
      const payload = {
        userId: userIdToSave,
        userName,
        userPhone,
        region,
        location,
        buildingType,
        width: Number(width) || 0,
        length: Number(length) || 0,
        height: Number(height) || 0,
        hasLadder,
        roofAccessible,
        inquiryType,
        symptoms,
        photoUrls: uploadedPhotos,
        visitPreferred,
        consent,
        status: 'submitted',
        createdAt: serverTimestamp()
      };

      await addDoc(collection(db, path), payload);
      setSubmitSuccess(true);
      playSuccessSound();
      
      // Reset input fields
      setUserName(user ? user.displayName || '' : '');
      setUserPhone('');
      setLocation('');
      setWidth(0);
      setLength(0);
      setHeight(0);
      setSymptoms('');
      setUploadedPhotos([]);
      setConsent(false);

      if (user) {
        loadMyInquiries(user.uid);
      }

      setTimeout(() => {
        setSubmitSuccess(false);
      }, 5000);
    } catch (error: any) {
      console.error('Inquiry submission failed:', error);
      setSubmitError('상담 신청 제출에 실패했습니다. 입력 정보 및 네트워크 상태를 확인 후 다시 시도해주세요.');
      try {
        handleFirestoreError(error, OperationType.CREATE, path);
      } catch (e) {
        // Log custom structured firestore error to terminal/agent context
      }
    }
  };

  // Delete an inquiry
  const handleDeleteInquiry = async (inquiryId: string) => {
    if (!window.confirm('정말 이 상담 신청 내역을 취소하시겠습니까?')) return;
    const path = `inquiries/${inquiryId}`;
    try {
      await deleteDoc(doc(db, 'inquiries', inquiryId));
      if (user) {
        loadMyInquiries(user.uid);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const selectPhotoPreset = (url: string) => {
    if (uploadedPhotos.includes(url)) {
      setUploadedPhotos(uploadedPhotos.filter(p => p !== url));
    } else {
      setUploadedPhotos([...uploadedPhotos, url]);
    }
  };

  return (
    <section id="consultation-form-section" className="bg-[#0A1222] py-20 text-slate-200 border-b border-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="text-xs bg-blue-500/10 text-blue-400 px-3 py-1 rounded-full border border-blue-500/20 font-mono">
            CONSULTATION PLATFORM
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mt-4">
            전문 지붕외장 정밀 가용성 검토 상담
          </h2>
          <p className="text-sm text-slate-400 mt-2 font-light">
            아래 세부 사항을 남겨주시면 빌드월드 공장·창고 지붕외장연구소의 전문 검토팀이 위성 지도 및 보내주신 기술 사진으로 가용한 솔루션 시나리오를 1차 판독합니다.
          </p>
        </div>

        {/* Login alert with google auth */}
        <div className="max-w-4xl mx-auto mb-10 bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-lg">
          <div className="flex items-center space-x-4">
            <div className="bg-amber-400/10 text-amber-400 p-3 rounded-xl border border-amber-400/20 hidden xs:block">
              <Shield className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-100">
                {user ? `${user.displayName}님 반갑습니다` : '구글 계정으로 로그인하여 상담 내역을 실시간 관리해보세요'}
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                {user ? '아래 신청 내역(History) 탭에서 검토 진행 상황을 투명하게 확인하실 수 있습니다.' : '로그인하지 않고도 비회원 자격으로 상담 신청 제출이 가능합니다.'}
              </p>
            </div>
          </div>
          <div>
            {user ? (
              <button
                onClick={handleSignOut}
                className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2.5 rounded-lg text-xs font-semibold transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>구글 로그아웃</span>
              </button>
            ) : (
              <button
                onClick={handleSignIn}
                className="flex items-center space-x-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-5 py-2.5 rounded-lg text-xs font-bold transition shadow-md shadow-blue-900/40"
              >
                <LogIn className="w-4 h-4" />
                <span>구글 계정 연동·로그인</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 max-w-6xl mx-auto">
          {/* Left Consultation form */}
          <div className="lg:col-span-8 bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 sm:p-8 shadow-md">
            <h3 className="text-base font-extrabold text-white border-b border-slate-800 pb-4 mb-6 flex items-center gap-2">
              <FileText className="w-5 h-5 text-amber-400" /> 신규 상담·견적서 작성
            </h3>

            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Name & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">신청자 성함/담당자명 <span className="text-amber-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="홍길동"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 focus:border-amber-500 outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">직통 연락처 <span className="text-amber-500">*</span></label>
                  <input
                    type="tel"
                    required
                    placeholder="010-1234-5678"
                    value={userPhone}
                    onChange={(e) => setUserPhone(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 focus:border-amber-500 outline-none transition"
                  />
                </div>
              </div>

              {/* Area & Detail Location */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">현장 지역권 <span className="text-amber-500">*</span></label>
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 focus:border-amber-500 outline-none transition"
                  >
                    <option value="안산">안산권</option>
                    <option value="시흥">시흥권</option>
                    <option value="화성">화성권</option>
                    <option value="파주">파주권</option>
                    <option value="양주">양주권</option>
                    <option value="인천">인천권</option>
                    <option value="경기권">기타 경기권</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-slate-400 mb-1.5">상세 주소 또는 대략적 위치 <span className="text-amber-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="예: 경기 화성시 향남읍 발안산업단지 인근"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 focus:border-amber-500 outline-none transition"
                  />
                </div>
              </div>

              {/* Building Type & Inquiry Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">건물 유형 <span className="text-amber-500">*</span></label>
                  <select
                    value={buildingType}
                    onChange={(e) => setBuildingType(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 focus:border-amber-500 outline-none transition"
                  >
                    <option value="공장">공장</option>
                    <option value="창고">창고</option>
                    <option value="물류센터">물류센터</option>
                    <option value="근린생활시설">근린생활시설</option>
                    <option value="지식산업센터">지식산업센터</option>
                    <option value="기타">기타</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">하자 문의 유형 <span className="text-amber-500">*</span></label>
                  <select
                    value={inquiryType}
                    onChange={(e) => setInquiryType(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 focus:border-amber-500 outline-none transition"
                  >
                    <option value="지붕 누수">지붕 누수</option>
                    <option value="빗물받이 문제">빗물받이 문제</option>
                    <option value="드레인 막힘">드레인 막힘</option>
                    <option value="외벽 누수">외벽 누수</option>
                    <option value="판넬 보수">판넬 보수</option>
                    <option value="지붕강판 덧방">지붕강판 덧방</option>
                    <option value="외벽 리모델링">외벽 리모델링</option>
                    <option value="후레싱 보강">후레싱 보강</option>
                    <option value="기타">기타</option>
                  </select>
                </div>
              </div>

              {/* Building Scale Measurements (가로, 세로, 높이) */}
              <div className="bg-slate-950/60 p-5 rounded-xl border border-slate-800/80">
                <span className="text-[11px] text-amber-400 font-bold block mb-3 font-mono tracking-wider flex items-center gap-1">
                  <Building className="w-3.5 h-3.5" /> 건물의 실측 규모 (근사 수치 가능)
                </span>
                
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">건물 가로 폭 (m)</label>
                    <input
                      type="number"
                      min="0"
                      placeholder="0"
                      value={width || ''}
                      onChange={(e) => setWidth(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-xs text-white focus:border-amber-500 outline-none text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">건물 세로 길이 (m)</label>
                    <input
                      type="number"
                      min="0"
                      placeholder="0"
                      value={length || ''}
                      onChange={(e) => setLength(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-xs text-white focus:border-amber-500 outline-none text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">건물 높이 (m)</label>
                    <input
                      type="number"
                      min="0"
                      placeholder="0"
                      value={height || ''}
                      onChange={(e) => setHeight(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-xs text-white focus:border-amber-500 outline-none text-center"
                    />
                  </div>
                </div>
                <span className="text-[10px] text-slate-500 leading-relaxed block mt-3">
                  💡 건물의 가로·세로·높이와 아래 항목을 알려주시면 지붕 점검 가능 여부와 장비 필요 여부를 더 빠르게 검토할 수 있습니다.
                </span>
              </div>

              {/* Ladder & Roof Accessibility */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">외부 점검사다리 유무</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['있음', '없음', '모르겠음'].map(item => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setHasLadder(item)}
                        className={`py-2 text-xs rounded border transition ${
                          hasLadder === item
                            ? 'bg-amber-500 border-amber-500 text-slate-950 font-bold'
                            : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-900'
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">지붕 위 직접 접근 가용 여부</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['가능', '불가능', '현장 확인 필요'].map(item => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setRoofAccessible(item)}
                        className={`py-2 text-xs rounded border transition ${
                          roofAccessible === item
                            ? 'bg-amber-500 border-amber-500 text-slate-950 font-bold'
                            : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-900'
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Image Upload preset block */}
              <div>
                <label className="block text-xs text-slate-400 mb-1.5 flex justify-between items-center">
                  <span>누수 및 하자 상태 사진 첨부</span>
                  <span className="text-[10px] text-amber-400">시뮬레이션 등록</span>
                </label>
                
                <div className="border-2 border-dashed border-slate-800 bg-slate-950/40 p-5 rounded-xl text-center">
                  <div className="flex flex-col items-center justify-center">
                    <ImageIcon className="w-8 h-8 text-slate-500 mb-2" />
                    <p className="text-xs text-slate-300">누수 위치, 지붕 외부, 외벽 상태, 빗물받이, 드레인 등 기술 사진 첨부</p>
                    <p className="text-[10px] text-slate-500 mt-1">
                      누수 위치, 지붕 외부, 외벽 상태, 빗물받이, 드레인, 실내 피해 부위 사진을 첨부해주시면 상담에 도움이 됩니다.
                    </p>
                    <button
                      type="button"
                      onClick={() => setPhotoSelectorOpen(!photoSelectorOpen)}
                      className="mt-3 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded text-xs transition"
                    >
                      {photoSelectorOpen ? '모의 업로드 닫기' : '현장 견본 사진 첨부하기'}
                    </button>
                  </div>

                  {/* Photo selector mock */}
                  <AnimatePresence>
                    {photoSelectorOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="mt-4 pt-4 border-t border-slate-900 grid grid-cols-4 gap-2"
                      >
                        {damagePresets.map((preset, idx) => {
                          const isSelected = uploadedPhotos.includes(preset.url);
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => selectPhotoPreset(preset.url)}
                              className={`relative rounded overflow-hidden border aspect-video group transition ${
                                isSelected ? 'border-amber-400 ring-1 ring-amber-400' : 'border-slate-800'
                              }`}
                            >
                              <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                <span className="text-[10px] text-white font-semibold">{preset.name}</span>
                              </div>
                              {isSelected && (
                                <div className="absolute top-1 right-1 bg-amber-400 text-slate-950 rounded-full p-0.5">
                                  <Check className="w-2.5 h-2.5 font-bold" />
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Uploaded files chips */}
                {uploadedPhotos.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {uploadedPhotos.map((url, idx) => (
                      <div key={idx} className="flex items-center space-x-1.5 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded text-xs">
                        <span className="text-[10px] text-slate-400">첨부사진 #{idx+1}</span>
                        <button
                          type="button"
                          onClick={() => setUploadedPhotos(uploadedPhotos.filter(u => u !== url))}
                          className="text-slate-500 hover:text-red-400"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Symptoms / Description */}
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">간단한 증상 및 상세 기술 요약 <span className="text-amber-500">*</span></label>
                <textarea
                  required
                  rows={4}
                  placeholder="예: 폭우가 올 때 물받이가 넘쳐 내부 창고 박스 적치대로 물이 흐릅니다. 지붕 볼트에 녹이 올라오기 시작했습니다..."
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 focus:border-amber-500 outline-none transition resize-none"
                />
              </div>

              {/* Visit Preference */}
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">현장 정밀 실사방문 희망 여부</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {['현장 방문 희망', '전화 상담 먼저', '사진 확인 후 결정', '아직 미정'].map(item => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setVisitPreferred(item)}
                      className={`py-2 px-1 text-xs rounded border transition text-center ${
                        visitPreferred === item
                          ? 'bg-amber-500 border-amber-500 text-slate-950 font-bold'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-900'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              {/* Consent to privacy */}
              <div className="space-y-1.5 pt-2">
                <div className="flex items-start space-x-2.5">
                  <input
                    type="checkbox"
                    id="privacy-consent"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-1 w-4 h-4 accent-amber-500 rounded border-slate-800 bg-slate-950"
                  />
                  <label htmlFor="privacy-consent" className="text-xs text-slate-400 leading-relaxed cursor-pointer select-none">
                    개인정보 수집 및 이용에 관한 안내에 동의합니다. (성함, 연락처, 현장 주소지는 지붕/외벽 분석 및 정밀 상담 업무 수행 이외의 어떤 마케팅 용도로도 활용되지 않으며 완료 시 자동 폐기됩니다.) <span className="text-amber-400 font-bold">[필수]</span>
                  </label>
                </div>
                {!consent && (
                  <p className="text-amber-500 text-[11px] font-medium pl-7 flex items-center gap-1.5 animate-pulse">
                    ⚠️ 개인정보 수집 및 이용에 동의해주셔야 상담을 신청하실 수 있습니다.
                  </p>
                )}
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  className="flex-1 flex items-center justify-center space-x-2 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold py-4 rounded-xl shadow-lg shadow-amber-500/10 transition-all duration-300 text-sm"
                >
                  <Hammer className="w-5 h-5" />
                  <span>상담등록</span>
                </button>
              </div>

              {/* Submit success alert */}
              <AnimatePresence>
                {submitSuccess && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-xl p-4 text-xs leading-relaxed text-center"
                  >
                    🎉 상담 및 견적 문의 접수가 완료되었습니다! 구글 계정이 연동된 상태이시면 우측 히스토리 영역에서 실시간 진행 현황을 체크해 보실 수 있습니다. 정확한 견적은 현장 사진 확인 혹은 유선 기술 상담을 통해 정밀 안내드리겠습니다.
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit error alert */}
              <AnimatePresence>
                {submitError && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="bg-rose-500/10 border border-rose-500/30 text-rose-400 rounded-xl p-4 text-xs leading-relaxed text-center"
                  >
                    ❌ {submitError}
                  </motion.div>
                )}
              </AnimatePresence>

            </form>
          </div>

          {/* Right inquiry histories */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md">
              <h3 className="text-sm font-extrabold text-white mb-4 uppercase font-mono tracking-wider flex items-center gap-1.5 border-b border-slate-800 pb-3">
                <History className="w-4 h-4 text-amber-500" /> 나의 상담 접수 내역
              </h3>

              {!user ? (
                <div className="text-center py-10">
                  <p className="text-xs text-slate-500 leading-relaxed mb-4">
                    구글 계정으로 로그인하시면 이 기기뿐만 아니라 어디서든 본인이 신청하신 지붕·외벽 하자 점검 리포트 및 상담 기록을 추적하실 수 있습니다.
                  </p>
                  <button
                    onClick={handleSignIn}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded text-xs font-semibold transition"
                  >
                    로그인하고 내역 확인하기
                  </button>
                </div>
              ) : (
                <>
                  {loadingHistory ? (
                    <div className="text-center py-10">
                      <div className="w-5 h-5 border-2 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                      <p className="text-xs text-slate-500">신청 정보를 조회 중입니다...</p>
                    </div>
                  ) : myInquiries.length === 0 ? (
                    <div className="text-center py-10">
                      <p className="text-xs text-slate-500">제출된 상담 내역이 없습니다.</p>
                    </div>
                  ) : (
                    <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
                      {myInquiries.map((inq) => (
                        <div key={inq.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3 relative group">
                          
                          {/* Cancel button */}
                          <button
                            onClick={() => handleDeleteInquiry(inq.id)}
                            className="absolute top-3 right-3 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-slate-900"
                            title="상담신청 취소"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>

                          <div className="flex justify-between items-start">
                            <span className="text-[10px] bg-slate-900 border border-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-mono">
                              {inq.createdAt || '방금 전'}
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              inq.status === 'completed'
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : inq.status === 'reviewing'
                                ? 'bg-blue-500/20 text-blue-400 animate-pulse'
                                : 'bg-amber-500/20 text-amber-400'
                            }`}>
                              {inq.status === 'completed' ? '검토 완료' : inq.status === 'reviewing' ? '정밀 검토중' : '접수 완료'}
                            </span>
                          </div>

                          <div>
                            <h4 className="text-xs font-bold text-slate-200 line-clamp-1">{inq.inquiryType}</h4>
                            <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 font-light">{inq.symptoms}</p>
                          </div>

                          <div className="border-t border-slate-900 pt-2 grid grid-cols-2 gap-2 text-[10px] text-slate-500 font-mono">
                            <div>건물: {inq.buildingType}</div>
                            <div>구역: {inq.region}</div>
                            <div className="col-span-2">
                              규모: {inq.width}m × {inq.length}m × {inq.height}m
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md text-xs leading-relaxed space-y-4">
              <h4 className="text-sm font-bold text-white flex items-center gap-1">
                <Shield className="w-4 h-4 text-amber-400" /> 연구소 기술 제안 안내
              </h4>
              <p className="text-slate-400 font-light">
                건물의 가로·세로·높이와 점검사다리 유무를 알려주시면 지붕 점검 가능 여부와 장비 필요 여부를 더 빠르게 검토할 수 있습니다.
              </p>
              <p className="text-slate-400 font-light">
                보내주신 고해상도 하자 사진을 위성 항법 지도와 비교 분석하여 유선으로 1차 진단 가능성을 설명해 드립니다. 정확한 시공 견적과 공사 방향은 실제 현장 구조물 안정성 파악 및 엔지니어 정밀 현장 확인 후 최종 안내드립니다.
              </p>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
