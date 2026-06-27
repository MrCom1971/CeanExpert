import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check, FileText, Building, Hammer, Shield, Image as ImageIcon, HelpCircle, KeyRound, CheckCircle2, AlertCircle } from 'lucide-react';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { images } from '../assets/images';

interface InquiryCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  prefilledInfo?: any;
  onSuccess?: () => void;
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

export default function InquiryCreateModal({ isOpen, onClose, prefilledInfo, onSuccess }: InquiryCreateModalProps) {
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
  const [pinCode, setPinCode] = useState(''); // 4-digit PIN for tracking
  const [consent, setConsent] = useState(false);

  // Simulated uploads
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const [photoSelectorOpen, setPhotoSelectorOpen] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const damagePresets = [
    { name: '지붕 볼트 부식', url: images.roofLeakageRepair },
    { name: '물받이 녹/오염', url: images.gutterReplacement },
    { name: '판넬 균열/벌어짐', url: images.claddingRenovation },
    { name: '지붕 판넬 부식', url: images.metalRoofOverlay }
  ];

  // Sync with prefilledInfo and current user
  useEffect(() => {
    if (isOpen) {
      // Clear states
      setSubmitSuccess(false);
      setSubmitError(null);
      setIsLoading(false);

      if (auth.currentUser) {
        setUserName(auth.currentUser.displayName || '');
      } else {
        setUserName('');
      }
      setUserPhone('');
      setLocation('');
      setWidth(0);
      setLength(0);
      setHeight(0);
      setSymptoms('');
      setUploadedPhotos([]);
      setConsent(false);
      setPinCode('');
      setHasLadder('모르겠음');
      setRoofAccessible('현장 확인 필요');
      setVisitPreferred('전화 상담 먼저');

      if (prefilledInfo) {
        if (prefilledInfo.region) setRegion(prefilledInfo.region);
        if (prefilledInfo.buildingType) setBuildingType(prefilledInfo.buildingType);
        if (prefilledInfo.inquiryType) setInquiryType(prefilledInfo.inquiryType);
        if (prefilledInfo.symptoms) setSymptoms(prefilledInfo.symptoms);
      }
    }
  }, [isOpen, prefilledInfo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.trim()) {
      setSubmitError('상세 주소 또는 대략적 위치는 필수 입력 사항입니다.');
      return;
    }
    if (!pinCode || pinCode.length !== 4 || !/^\d+$/.test(pinCode)) {
      setSubmitError('본인 확인용 4자리 숫자 비밀번호를 정확히 입력해주세요.');
      return;
    }
    if (!consent) {
      setSubmitError('개인정보 수집 및 이용에 동의해주셔야 제출할 수 있습니다.');
      return;
    }

    setIsLoading(true);
    setSubmitSuccess(false);
    setSubmitError(null);

    const path = 'inquiries';
    try {
      const userIdToSave = auth.currentUser ? auth.currentUser.uid : 'guest_anonymous';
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
        pinCode: pinCode, // Store 4-digit PIN
        createdAt: serverTimestamp()
      };

      await addDoc(collection(db, path), payload);
      setSubmitSuccess(true);
      playSuccessSound();
      
      setTimeout(() => {
        if (onSuccess) {
          onSuccess();
        }
        onClose();
      }, 2000);
    } catch (error: any) {
      console.error('Inquiry submission failed:', error);
      setSubmitError('상담 신청 제출에 실패했습니다. 입력 정보 및 네트워크 상태를 확인 후 다시 시도해주세요.');
      try {
        handleFirestoreError(error, OperationType.CREATE, path);
      } catch (e) {
        // quiet fail on log structured
      }
    } finally {
      setIsLoading(false);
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
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#040812]/90 backdrop-blur-md"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-2xl bg-[#0C1528] border border-slate-800 rounded-2xl shadow-2xl z-10 p-6 sm:p-8 text-slate-100 my-8 overflow-hidden max-h-[90vh] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 shrink-0">
              <div className="flex items-center gap-2">
                <div className="bg-amber-500/10 p-1.5 rounded-lg border border-amber-500/20 text-amber-400">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white tracking-tight flex items-center gap-1.5">
                    전문 지붕외장 정밀 간편 상담·견적 신청
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">대략적인 현장 규격과 비밀번호 4자리를 등록하여 원클릭 접수</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-850 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <div className="flex-1 overflow-y-auto py-5 pr-1 space-y-5 text-xs">
              {submitError && (
                <div className="bg-red-950/30 border border-red-500/30 rounded-xl p-3 flex gap-2 text-red-300">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              {submitSuccess && (
                <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-xl p-4 flex flex-col items-center justify-center text-center text-emerald-300 space-y-1.5">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 animate-bounce" />
                  <p className="font-bold text-sm">상담 신청이 정상적으로 접수되었습니다!</p>
                  <p className="text-[10px] text-slate-400">상담·견적문의 메뉴 탭에서 설정하신 비밀번호(4자리)로 실시간 진행 상태를 확인할 수 있습니다.</p>
                </div>
              )}

              {!submitSuccess && (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Name & Phone */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-400 mb-1.5 font-semibold">신청자 성함 / 담당자명 <span className="text-amber-500">*</span></label>
                      <input
                        type="text"
                        required
                        placeholder="홍길동"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:border-amber-500 outline-none transition"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1.5 font-semibold">직통 연락처 <span className="text-amber-500">*</span></label>
                      <input
                        type="tel"
                        required
                        placeholder="010-1234-5678"
                        value={userPhone}
                        onChange={(e) => setUserPhone(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:border-amber-500 outline-none transition"
                      />
                    </div>
                  </div>

                  {/* Password block (Critical demand) */}
                  <div className="bg-slate-950/50 border border-slate-800/80 p-4 rounded-xl space-y-3">
                    <div className="flex items-center gap-1.5 text-amber-400 font-bold">
                      <KeyRound className="w-4 h-4 shrink-0" />
                      <span>목록 열람용 4자리 비밀번호 등록 <span className="text-rose-500">*</span></span>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-relaxed">
                      작성하신 상담 내역은 개인정보 보호를 위해 목록에서 즉시 노출되지 않고 마스킹 처리됩니다. <br />
                      신청 완료 후, <strong>[상담·견적문의]</strong> 메뉴에서 본인이 설정한 비밀번호 4자리를 입력해야 정밀 진단 결과를 조회할 수 있습니다.
                    </p>
                    <div className="max-w-xs">
                      <input
                        type="password"
                        pattern="\d{4}"
                        maxLength={4}
                        required
                        placeholder="비밀번호 4자리 (예: 1234)"
                        value={pinCode}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, '');
                          setPinCode(val);
                        }}
                        className="w-full bg-slate-900 border border-slate-850 rounded-lg p-2.5 text-center text-sm font-extrabold tracking-widest text-white focus:border-amber-500 outline-none font-mono"
                      />
                    </div>
                  </div>

                  {/* Area & Detail Location */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-slate-400 mb-1.5 font-semibold">현장 지역권 <span className="text-amber-500">*</span></label>
                      <select
                        value={region}
                        onChange={(e) => setRegion(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:border-amber-500 outline-none transition"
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
                      <label className="block text-slate-400 mb-1.5 font-semibold">상세 주소 또는 대략적 위치 <span className="text-amber-500">*</span></label>
                      <input
                        type="text"
                        required
                        placeholder="예: 경기 화성시 향남읍 발안산업단지 인근"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:border-amber-500 outline-none transition"
                      />
                    </div>
                  </div>

                  {/* Building Type & Inquiry Type */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-400 mb-1.5 font-semibold">건물 유형 <span className="text-amber-500">*</span></label>
                      <select
                        value={buildingType}
                        onChange={(e) => setBuildingType(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:border-amber-500 outline-none transition"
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
                      <label className="block text-slate-400 mb-1.5 font-semibold">하자 문의 유형 <span className="text-amber-500">*</span></label>
                      <select
                        value={inquiryType}
                        onChange={(e) => setInquiryType(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:border-amber-500 outline-none transition"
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

                  {/* Dimensions */}
                  <div className="bg-slate-950/40 p-4 border border-slate-850 rounded-xl">
                    <span className="text-[10px] text-amber-400 font-bold block mb-3 font-mono tracking-wider flex items-center gap-1">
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
                          className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-white focus:border-amber-500 outline-none text-center font-bold"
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
                          className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-white focus:border-amber-500 outline-none text-center font-bold"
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
                          className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-white focus:border-amber-500 outline-none text-center font-bold"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Ladder & Roof Accessibility */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-400 mb-1.5 font-semibold">외부 점검사다리 유무</label>
                      <div className="grid grid-cols-3 gap-2">
                        {['있음', '없음', '모르겠음'].map(item => (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setHasLadder(item)}
                            className={`py-2 text-xs rounded-xl border transition ${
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
                      <label className="block text-slate-400 mb-1.5 font-semibold">지붕 위 접근 가용성</label>
                      <div className="grid grid-cols-3 gap-2">
                        {['가능', '불가능', '현장 확인 필요'].map(item => (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setRoofAccessible(item)}
                            className={`py-2 text-xs rounded-xl border transition ${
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

                  {/* Image Upload preset */}
                  <div>
                    <label className="block text-slate-400 mb-1.5 font-semibold flex justify-between items-center">
                      <span>누수 및 하자 기술 사진 첨부 (견본 선택 가능)</span>
                    </label>
                    <div className="border-2 border-dashed border-slate-800 bg-slate-950/40 p-5 rounded-xl text-center">
                      <ImageIcon className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                      <p className="text-slate-300">지붕 피해 부위, 드레인 막힘, 실내 피해 등의 사진을 등록해 주세요.</p>
                      <button
                        type="button"
                        onClick={() => setPhotoSelectorOpen(!photoSelectorOpen)}
                        className="mt-3 bg-slate-850 hover:bg-slate-800 text-slate-200 px-3 py-1.5 rounded-lg border border-slate-800 transition"
                      >
                        {photoSelectorOpen ? '견본 패널 닫기' : '현장 견본 사진 매칭하기'}
                      </button>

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

                    {uploadedPhotos.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {uploadedPhotos.map((url, idx) => (
                          <div key={idx} className="flex items-center space-x-1.5 bg-slate-900 border border-slate-850 px-2.5 py-1 rounded text-slate-300">
                            <span className="text-[10px]">첨부사진 #{idx+1}</span>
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

                  {/* Symptoms */}
                  <div>
                    <label className="block text-slate-400 mb-1.5 font-semibold">간단한 증상 및 상세 설명 <span className="text-amber-500">*</span></label>
                    <textarea
                      required
                      rows={3}
                      placeholder="폭우 시 지붕 골조에서 물이 떨어지거나, 빗물받이가 오염 및 이물질로 역류하는 등 증상을 자유롭게 설명해주세요."
                      value={symptoms}
                      onChange={(e) => setSymptoms(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:border-amber-500 outline-none transition resize-none"
                    />
                  </div>

                  {/* Visit Preferred */}
                  <div>
                    <label className="block text-slate-400 mb-1.5 font-semibold font-sans">방문 희망 일자 / 선호 형태</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {['현장 방문 희망', '전화 상담 먼저', '사진 확인 후 결정', '아직 미정'].map(item => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setVisitPreferred(item)}
                          className={`py-2 text-xs rounded-xl border transition ${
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

                  {/* Consent */}
                  <div className="space-y-2.5 pt-2">
                    <div className="flex items-start space-x-2.5">
                      <input
                        type="checkbox"
                        id="privacy-consent-modal"
                        checked={consent}
                        onChange={(e) => setConsent(e.target.checked)}
                        className="mt-1 w-4 h-4 accent-amber-500 rounded border-slate-850 bg-slate-950"
                      />
                      <label htmlFor="privacy-consent-modal" className="text-slate-400 leading-relaxed cursor-pointer select-none">
                        개인정보 수집 및 이용 동의 (상담용 연락처 및 주소지는 외장 진단 서비스 목적 외 마케팅에 사용되지 않으며 최종 종료 후 안전히 삭제됩니다.) <span className="text-amber-400 font-bold">[필수]</span>
                      </label>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-4 border-t border-slate-850 flex gap-3">
                    <button
                      type="button"
                      onClick={onClose}
                      className="flex-1 py-3.5 bg-slate-900 hover:bg-slate-850 text-slate-300 font-bold rounded-xl transition text-center"
                    >
                      취소
                    </button>
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="flex-1 flex items-center justify-center space-x-2 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-amber-500/10"
                    >
                      {isLoading ? (
                        <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Hammer className="w-4.5 h-4.5" />
                      )}
                      <span>상담등록 및 접수완료</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
