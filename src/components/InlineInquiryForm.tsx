import React, { useState, useEffect } from 'react';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { images } from '../assets/images';
import { 
  FileText, 
  Building, 
  Hammer, 
  Shield, 
  Image as ImageIcon, 
  HelpCircle, 
  KeyRound, 
  CheckCircle2, 
  AlertCircle,
  Check,
  ChevronRight,
  Sparkles,
  Phone
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface InlineInquiryFormProps {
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

export default function InlineInquiryForm({ onSuccess }: InlineInquiryFormProps) {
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

  // Sync with current user if logged in
  useEffect(() => {
    if (auth.currentUser) {
      setUserName(auth.currentUser.displayName || '');
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim()) {
      setSubmitError('신청자 성함 또는 담당자명을 입력해 주세요.');
      return;
    }
    if (!userPhone.trim()) {
      setSubmitError('연락 가능한 전화번호를 입력해 주세요.');
      return;
    }
    if (!location.trim()) {
      setSubmitError('상세 주소 또는 대략적 위치는 필수 입력 사항입니다.');
      return;
    }
    if (!pinCode || pinCode.length !== 4 || !/^\d+$/.test(pinCode)) {
      setSubmitError('조회 시 사용할 4자리 숫자 비밀번호를 입력해주세요.');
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
      
      if (onSuccess) {
        onSuccess();
      }

      // Reset form on success
      setUserName('');
      setUserPhone('');
      setLocation('');
      setSymptoms('');
      setPinCode('');
      setUploadedPhotos([]);
      setConsent(false);
      setWidth(0);
      setLength(0);
      setHeight(0);
    } catch (error: any) {
      console.error('Inquiry submission failed:', error);
      setSubmitError('상담 신청 제출에 실패했습니다. 입력 정보 및 네트워크 상태를 확인 후 다시 시도해주세요.');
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
    <div className="w-full bg-[#0C1528] border border-slate-800/80 rounded-2xl shadow-2xl p-6 sm:p-8 text-slate-100 max-w-4xl mx-auto text-left relative overflow-hidden">
      {/* Decorative accent background glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center gap-3 border-b border-slate-800/80 pb-6 mb-6">
        <div className="bg-amber-500/10 p-2 rounded-xl border border-amber-500/20 text-amber-400 shrink-0">
          <FileText className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-lg sm:text-xl font-extrabold text-white tracking-tight flex items-center gap-1.5">
            간편 상담·견적 실시간 접수 신청서
          </h3>
          <p className="text-xs text-slate-400 mt-1">대략적인 현장 상태와 비밀번호 4자리를 등록하여 무료 실측 및 도면 진단을 신청하세요.</p>
        </div>
      </div>

      {submitError && (
        <div className="bg-red-950/30 border border-red-500/30 rounded-xl p-3.5 mb-5 flex gap-2 text-red-300 text-xs">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <span>{submitError}</span>
        </div>
      )}

      {submitSuccess ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-emerald-950/30 border border-emerald-500/20 rounded-xl p-8 flex flex-col items-center justify-center text-center text-emerald-300 space-y-3 my-4"
        >
          <div className="w-12 h-12 bg-emerald-500/10 rounded-full flex items-center justify-center border border-emerald-500/30">
            <CheckCircle2 className="w-7 h-7 text-emerald-400 animate-pulse" />
          </div>
          <h4 className="font-bold text-lg">상담 신청이 완벽하게 접수되었습니다!</h4>
          <p className="text-xs text-slate-400 max-w-md leading-relaxed">
            빌드월드 지붕외장연구소에서 24시간 이내에 전화를 드려 상세 안내를 진행합니다.<br />
            <strong>[제품소개]</strong> 메뉴 내에서 본인이 설정하신 비밀번호(4자리)로 신청 진행 현황을 조회할 수 있습니다.
          </p>
          <button 
            onClick={() => setSubmitSuccess(false)}
            className="mt-4 px-4 py-2 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 rounded-lg text-xs font-semibold border border-emerald-500/20 transition"
          >
            추가 상담 신청하기
          </button>
        </motion.div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6 text-xs sm:text-sm">
          {/* 1. Name & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-slate-300 mb-1.5 font-bold">신청자 성함 / 담당자명 <span className="text-amber-500">*</span></label>
              <input
                type="text"
                required
                placeholder="홍길동"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:border-amber-500 outline-none transition text-xs font-medium"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1.5 font-bold">연락처 <span className="text-amber-500">*</span></label>
              <input
                type="tel"
                required
                placeholder="010-1234-5678"
                value={userPhone}
                onChange={(e) => setUserPhone(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:border-amber-500 outline-none transition text-xs font-medium"
              />
            </div>
          </div>

          {/* 2. Password block */}
          <div className="bg-slate-950/40 border border-slate-800/60 p-4 rounded-xl space-y-2.5">
            <div className="flex items-center gap-1.5 text-amber-400 font-bold text-xs sm:text-sm">
              <KeyRound className="w-4 h-4 shrink-0" />
              <span>본인 확인 및 내역 조회용 4자리 비밀번호 등록 <span className="text-rose-500">*</span></span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              고객님의 현장 보호를 위해 상담 내역은 마스킹 처리됩니다. <br />
              접수 완료 후, <strong>[제품소개]</strong> 하단 조회 창에서 여기서 등록한 <strong>비밀번호 4자리</strong>를 입력해 진행 현황을 조회하십시오.
            </p>
            <div className="max-w-xs pt-1">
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

          {/* 3. Area & Detail Location */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className="block text-slate-300 mb-1.5 font-bold">현장 지역 <span className="text-amber-500">*</span></label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:border-amber-500 outline-none transition text-xs font-medium cursor-pointer"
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
              <label className="block text-slate-300 mb-1.5 font-bold">상세 주소 또는 대략적 위치 <span className="text-amber-500">*</span></label>
              <input
                type="text"
                required
                placeholder="예: 경기 화성시 향남읍 발안산업단지 인근"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:border-amber-500 outline-none transition text-xs font-medium"
              />
            </div>
          </div>

          {/* 4. Building Type & Inquiry Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-slate-300 mb-1.5 font-bold">건물 유형 <span className="text-amber-500">*</span></label>
              <select
                value={buildingType}
                onChange={(e) => setBuildingType(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:border-amber-500 outline-none transition text-xs font-medium cursor-pointer"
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
              <label className="block text-slate-300 mb-1.5 font-bold">주요 문의 사항 <span className="text-amber-500">*</span></label>
              <select
                value={inquiryType}
                onChange={(e) => setInquiryType(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:border-amber-500 outline-none transition text-xs font-medium cursor-pointer"
              >
                <option value="지붕 누수">지붕 누수 방수</option>
                <option value="빗물받이 문제">빗물받이·선홈통 보수</option>
                <option value="드레인 막힘">드레인 타공·배수 확장</option>
                <option value="외벽 누수">외벽 판넬 코킹</option>
                <option value="판넬 보수">노후 판넬 부분교체</option>
                <option value="지붕강판 덧방">루프온루프 강판 덧방</option>
                <option value="외벽 리모델링">외벽 현대식 메탈 리모델링</option>
                <option value="후레싱 보강">처마 마감 및 후레싱 보강</option>
                <option value="기타">기타 복합 문의</option>
              </select>
            </div>
          </div>

          {/* 5. Dimensions (Optional scale check) */}
          <div className="bg-slate-950/40 p-4 border border-slate-850 rounded-xl">
            <span className="text-[11px] text-amber-400 font-bold block mb-3 font-mono tracking-wider flex items-center gap-1.5">
              <Building className="w-4 h-4" /> 건물의 실측 규모 (정확하지 않아도 괜찮습니다)
            </span>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">가로 폭 (m)</label>
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={width || ''}
                  onChange={(e) => setWidth(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-white focus:border-amber-500 outline-none text-center font-bold text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">세로 길이 (m)</label>
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={length || ''}
                  onChange={(e) => setLength(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-white focus:border-amber-500 outline-none text-center font-bold text-xs"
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
                  className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-white focus:border-amber-500 outline-none text-center font-bold text-xs"
                />
              </div>
            </div>
          </div>

          {/* 6. Photo preset match */}
          <div>
            <label className="block text-slate-300 mb-1.5 font-bold flex justify-between items-center">
              <span>현장 손상 형태와 가장 가까운 견본 매칭 (선택 사항)</span>
            </label>
            <div className="border-2 border-dashed border-slate-800 bg-slate-950/40 p-4 rounded-xl text-center">
              <ImageIcon className="w-6 h-6 text-slate-500 mx-auto mb-1.5" />
              <p className="text-slate-400 text-[11px] mb-2">피해 형태와 비슷한 아래 견본을 클릭하시면 빠른 조기 판독에 유용합니다.</p>
              <button
                type="button"
                onClick={() => setPhotoSelectorOpen(!photoSelectorOpen)}
                className="bg-slate-850 hover:bg-slate-800 text-slate-200 px-3 py-1.5 rounded-lg border border-slate-800 transition text-[11px]"
              >
                {photoSelectorOpen ? '견본 패널 접기' : '현장 견본 사진 패널 열기'}
              </button>

              <AnimatePresence>
                {photoSelectorOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 pt-4 border-t border-slate-900 grid grid-cols-2 xs:grid-cols-4 gap-2 overflow-hidden"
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
                    <span className="text-[10px]">매칭사진 #{idx+1}</span>
                    <button
                      type="button"
                      onClick={() => setUploadedPhotos(uploadedPhotos.filter(u => u !== url))}
                      className="text-slate-500 hover:text-red-400 font-bold"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 7. Symptoms description */}
          <div>
            <label className="block text-slate-300 mb-1.5 font-bold">상세 증상 및 요구 사양 설명 <span className="text-amber-500">*</span></label>
            <textarea
              required
              rows={3}
              placeholder="폭우 시 특정 누수구간, 물받이 수평 처짐, 지붕 강판 광범위 부식 등 현장 하자의 구체적 정황이나 특별 요청사항을 기재해 주십시오."
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:border-amber-500 outline-none transition resize-none text-xs leading-relaxed"
            />
          </div>

          {/* 8. Visit Preferred & Consent */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            <div>
              <label className="block text-slate-300 mb-1.5 font-bold">선호 상담 방식 및 방문형태</label>
              <div className="grid grid-cols-2 gap-2">
                {['현장 방문 희망', '전화 상담 먼저', '사진 확인 후 결정', '아직 미정'].map(item => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setVisitPreferred(item)}
                    className={`py-2 text-[11px] rounded-xl border transition ${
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

            <div className="flex flex-col justify-end space-y-3">
              <div className="flex items-start space-x-2.5">
                <input
                  type="checkbox"
                  id="privacy-consent-inline"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-1 w-4 h-4 accent-amber-500 rounded border-slate-850 bg-slate-950 cursor-pointer"
                />
                <label htmlFor="privacy-consent-inline" className="text-slate-400 text-[11px] leading-relaxed cursor-pointer select-none">
                  개인정보 수집 및 이용 동의 <span className="text-amber-400 font-bold">[필수]</span><br />
                  상담용 연락처 및 주소지는 외장 진단 서비스 목적 외에는 절대 사용되지 않으며, 안전히 보호됩니다.
                </label>
              </div>
            </div>
          </div>

          {/* 9. Submit Button */}
          <div className="pt-4 border-t border-slate-800/80">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-extrabold py-4 rounded-xl transition-all shadow-lg shadow-amber-500/10 cursor-pointer text-sm"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
              ) : (
                <Hammer className="w-5 h-5" />
              )}
              <span>무료 1차 진단 및 상세 간편 상담 신청 완료하기</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
