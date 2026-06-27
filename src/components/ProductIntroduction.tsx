import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Award, 
  Layers, 
  Wrench, 
  ShieldCheck, 
  Wind, 
  Sparkles, 
  ChevronRight, 
  Search, 
  ListTodo, 
  Eye, 
  History,
  Info,
  Plus,
  Edit2,
  Trash2,
  X,
  Sliders,
  CheckCircle,
  FileText,
  Briefcase,
  Image as ImageIcon,
  Upload,
  Link,
  Check,
  UploadCloud
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, getDocs, addDoc, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import InquiryForm from './InquiryForm';

interface ProductIntroductionProps {
  isAdmin: boolean;
}

const ICON_MAP: Record<string, React.ComponentType<any>> = {
  Layers,
  Sparkles,
  Wrench,
  ShieldCheck,
  Wind,
  Award,
  Sliders,
  CheckCircle,
  FileText,
  Briefcase,
};

const ICON_LABELS: Record<string, string> = {
  Layers: '이중 패널 (Layers)',
  Sparkles: '빛남/하이엔드 (Sparkles)',
  Wrench: '공구/배수시스템 (Wrench)',
  ShieldCheck: '방수/실리콘캡 (ShieldCheck)',
  Wind: '환기/루프팬 (Wind)',
  Award: '훈장/프리미엄 (Award)',
  Sliders: '조정기/장비 (Sliders)',
  CheckCircle: '체크/완료 (CheckCircle)',
  FileText: '문서/사양 (FileText)',
  Briefcase: '가방/비즈니스 (Briefcase)',
};

const formatDate = (isoString?: string) => {
  if (!isoString) return '2026년 06월 27일';
  try {
    const d = new Date(isoString);
    return `${d.getFullYear()}년 ${String(d.getMonth() + 1).padStart(2, '0')}월 ${String(d.getDate()).padStart(2, '0')}일`;
  } catch (e) {
    return '2026년 06월 27일';
  }
};

export default function ProductIntroduction({ isAdmin }: ProductIntroductionProps) {
  const [showStatusCheck, setShowStatusCheck] = useState(false);
  const [customProducts, setCustomProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [desc, setDesc] = useState('');
  const [features, setFeatures] = useState<string[]>(['']);
  const [spec, setSpec] = useState('');
  const [iconName, setIconName] = useState('Award');
  const [imageUrl, setImageUrl] = useState('');
  const [imageInputMethod, setImageInputMethod] = useState<'upload' | 'url'>('upload');
  const [uploadProgress, setUploadProgress] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const premiumProducts = [
    {
      id: 'default_1',
      title: '고내식성 루프온루프 이중 칼라 강판 (V-115 / V-250)',
      category: '지붕 덧방용 패널',
      desc: '기존의 낡은 공장 지붕 철판을 그대로 둔 채 고성능 단열 흡음재를 깔고 그 위에 이중으로 덧방 시공하는 초내후성 강판입니다.',
      features: [
        '기동 설비 상시 무중단 시공 가동 보장',
        '고밀도 미네랄울/우레탄 내장으로 완벽 이중 단열',
        '용융아연도금 마감으로 20년 이상 영구적 내후 성능'
      ],
      spec: '두께: 0.5T ~ 0.8T | 재질: 용융아연알루미늄도금강판(GL) | 코팅: 불소도장 / 실리콘폴리에스터',
      iconName: 'Layers',
      color: 'from-blue-500/10 to-indigo-500/10'
    },
    {
      id: 'default_2',
      title: '고품격 하이엔드 메탈외벽 패널',
      category: '외장 리모델링용 패널',
      desc: '현대적인 그리드 메지 라인 설계로 세련되고 모던한 기업 외관을 연출함과 동시에 강력한 법정 준불연 단열 등급을 충족하는 외장재입니다.',
      features: [
        '구형 가설 구조물을 깔끔한 현대식 오피스 외관으로 탈바꿈',
        '건축법 준불연 등급 완벽 충족 (글라스울/준불연 우레탄)',
        '완벽한 코킹 조인트 밀봉 설계로 습기 유입 100% 차단'
      ],
      spec: '규격: 가로 폭 500mm/1000mm 자유 조립 | 단열재: 글라스울 24K / 준불연 우레탄 PIR',
      iconName: 'Sparkles',
      color: 'from-amber-500/10 to-orange-500/10'
    },
    {
      id: 'default_3',
      title: 'SUS304 고성능 대용량 스테인리스 물받이',
      category: '빗물받이 및 배수 시스템',
      desc: '부식과 산화에 영구적으로 저항하는 오리지널 SUS304 규격을 절곡 설계하여 집중 호우에도 오염이나 뒤틀림 없는 빗물 가터 세트입니다.',
      features: [
        '일반 아연도금 대비 5배 이상 높은 내산성 및 반영구 수명',
        '대형 선홈통 타공 규격 대폭 확장 (125mm -> 150mm)',
        '낙엽 및 오물 진입 방지용 특수 스테인리스 버킷 내장'
      ],
      spec: '두께: 1.0T ~ 1.5T | 재질: SUS304 정품 스테인리스 | 배수관 관경: 100Ø ~ 150Ø',
      iconName: 'Wrench',
      color: 'from-emerald-500/10 to-teal-500/10'
    },
    {
      id: 'default_4',
      title: '풍압 대응 특수 실리콘 볼트 누수방지 캡',
      category: '누수 정밀 밀봉 특수 부자재',
      desc: '태풍 및 강풍으로 지붕이 들뜨는 현상을 막아주고 피스 결속 부위 구멍에 빗물이 스며들어 녹이 쓰는 하자를 완벽 차단하는 수밀 결속 시스템입니다.',
      features: [
        '내유성, 내자외선 고성능 실리콘 고무 가스켓 일체형 설계',
        '볼트 홀 틈새를 정밀 압착하여 부식 전파 경로 전면 차단',
        '강한 외풍 압력에도 스크류 고정력 분산 보조 브래킷 동반'
      ],
      spec: '사양: 아연도 강판 고정캡 + EPDM 특수 자외선 방지 고무 패드 마감',
      iconName: 'ShieldCheck',
      color: 'from-purple-500/10 to-pink-500/10'
    },
    {
      id: 'default_5',
      title: '지붕 무동력 환기 시스템 (대형 루프팬)',
      category: '공장 환기 및 열기 배출',
      desc: '공장 내부의 유해 가스, 미세 먼지 및 상부로 밀집하는 강한 한여름 열기를 원활히 자동 순환 배출하는 자연 대류식 무동력 벤틸레이터입니다.',
      features: [
        '기계적 마모나 전기 요금 부담이 전혀 없는 100% 무동력 회전',
        '알루미늄 날개 채택으로 경량화 및 장기간 정밀 구동',
        '환기 장치 하부 지붕 판넬 조인트 삼중 플랜지 누수 방수 공사'
      ],
      spec: '규격: 직경 450Ø ~ 900Ø | 재질: 정밀 밸런싱 알루미늄 및 아연 베이스 플랜지',
      iconName: 'Wind',
      color: 'from-cyan-500/10 to-blue-500/10'
    }
  ];

  const loadProducts = async () => {
    setLoading(true);
    const path = 'products';
    try {
      const snap = await getDocs(collection(db, path));
      const list: any[] = [];
      snap.forEach((d) => {
        list.push({ id: d.id, ...d.data() });
      });
      list.sort((a, b) => {
        const tA = a.createdAt || '';
        const tB = b.createdAt || '';
        return tB.localeCompare(tA);
      });
      setCustomProducts(list);
    } catch (err) {
      console.error('Firestore load error, falling back to empty custom products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const processImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('이미지 파일만 업로드할 수 있습니다.');
      return;
    }

    setUploadProgress('이미지 분석 및 로딩 중...');
    const reader = new FileReader();
    reader.onload = (e) => {
      const originalBase64 = e.target?.result as string;
      const approxSizeBytes = (originalBase64.length * 3) / 4;

      // If under 800KB, register original high resolution image directly without any restriction or compression!
      if (approxSizeBytes < 850 * 1024) {
        setImageUrl(originalBase64);
        setUploadProgress('원본 이미지 등록 완료!');
        return;
      }

      // If it exceeds 850KB, auto-optimize high-resolution Full HD 1920px image (no strict limitation on user side)
      setUploadProgress('대용량 이미지 고화질 압축 중...');
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 1920;
        const MAX_HEIGHT = 1440;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL('image/jpeg', 0.85);
          setImageUrl(compressed);
          setUploadProgress('고화질 이미지 등록 완료!');
        }
      };
      img.src = originalBase64;
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processImageFile(files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processImageFile(files[0]);
    }
  };

  const handleOpenCreateModal = () => {
    setIsEditing(false);
    setEditingId(null);
    setTitle('');
    setCategory('');
    setDesc('');
    setFeatures(['']);
    setSpec('');
    setIconName('Award');
    setImageUrl('');
    setImageInputMethod('upload');
    setUploadProgress('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (prod: any) => {
    setIsEditing(true);
    setEditingId(prod.id);
    setTitle(prod.title || '');
    setCategory(prod.category || '');
    setDesc(prod.desc || '');
    setFeatures(prod.features && prod.features.length > 0 ? [...prod.features] : ['']);
    setSpec(prod.spec || '');
    setIconName(prod.iconName || 'Award');
    setImageUrl(prod.imageUrl || '');
    setImageInputMethod(prod.imageUrl && prod.imageUrl.startsWith('data:image/') ? 'upload' : 'url');
    setUploadProgress(prod.imageUrl && prod.imageUrl.startsWith('data:image/') ? '기존 이미지 불러옴' : '');
    setIsModalOpen(true);
  };

  const handleAddFeatureField = () => {
    setFeatures([...features, '']);
  };

  const handleRemoveFeatureField = (idx: number) => {
    if (features.length > 1) {
      setFeatures(features.filter((_, i) => i !== idx));
    } else {
      setFeatures(['']);
    }
  };

  const handleFeatureChange = (idx: number, val: string) => {
    const updated = [...features];
    updated[idx] = val;
    setFeatures(updated);
  };

  const handleDeleteProduct = async (prodId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('정말 이 제품을 삭제하시겠습니까?')) return;
    
    const path = `products/${prodId}`;
    try {
      await deleteDoc(doc(db, 'products', prodId));
      setCustomProducts(prev => prev.filter(p => p.id !== prodId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !category.trim() || !desc.trim() || !spec.trim()) {
      alert('모든 필수 항목을 입력해주세요.');
      return;
    }

    const filteredFeatures = features.map(f => f.trim()).filter(Boolean);
    if (filteredFeatures.length === 0) {
      alert('최소 한 개의 제품 성능/강점을 입력해주세요.');
      return;
    }

    setSubmitting(true);
    const payload = {
      title: title.trim(),
      category: category.trim(),
      desc: desc.trim(),
      features: filteredFeatures,
      spec: spec.trim(),
      iconName,
      imageUrl: imageUrl.trim() || '',
      createdAt: isEditing ? (customProducts.find(p => p.id === editingId)?.createdAt || new Date().toISOString()) : new Date().toISOString()
    };

    try {
      if (isEditing && editingId) {
        const path = `products/${editingId}`;
        await updateDoc(doc(db, 'products', editingId), payload);
        setCustomProducts(prev => prev.map(p => p.id === editingId ? { ...p, ...payload } : p));
      } else {
        const path = 'products';
        const docRef = await addDoc(collection(db, path), payload);
        setCustomProducts(prev => [{ id: docRef.id, ...payload }, ...prev]);
      }
      setIsModalOpen(false);
    } catch (err) {
      handleFirestoreError(err, isEditing ? OperationType.UPDATE : OperationType.CREATE, isEditing ? `products/${editingId}` : 'products');
    } finally {
      setSubmitting(false);
    }
  };

  const allProducts = [
    ...customProducts.map(cp => ({
      ...cp,
      isCustom: true
    })),
    ...premiumProducts.map(pp => ({
      ...pp,
      isCustom: false
    }))
  ];

  return (
    <div className="bg-[#0A1222] text-slate-100 min-h-screen py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Intro Header banner */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <motion.span 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs bg-amber-400/10 text-amber-400 border border-amber-400/20 px-3.5 py-1.5 rounded-full font-mono font-bold tracking-widest uppercase inline-block"
          >
            Premium construction materials & systems
          </motion.span>
          <motion.h2 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white"
          >
            빌드월드 고품격 자재 및 제품 소개
          </motion.h2>
          <p className="text-sm text-slate-400 font-light leading-relaxed max-w-2xl mx-auto">
            공장·창고의 긴 가동 수명을 보장하기 위해 빌드월드 지붕외장연구소에서 엄선하여 사용 중인 고품격 명품 자재 사양입니다. 하자가 없는 책임 공사의 기본은 검증된 우수한 프리미엄 제품입니다.
          </p>
        </div>

        {/* Action Toggle buttons between Products Showcase and Inquiries Check */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-12 border-b border-slate-800 pb-6">
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setShowStatusCheck(false)}
              className={`flex items-center space-x-2 px-5 py-3 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer border ${
                !showStatusCheck
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-lg shadow-amber-500/10'
                  : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-850'
              }`}
            >
              <Award className="w-4 h-4" />
              <span>프리미엄 지붕외장 제품 보기</span>
            </button>
            <button
              onClick={() => setShowStatusCheck(true)}
              className={`flex items-center space-x-2 px-5 py-3 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer border ${
                showStatusCheck
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-lg shadow-amber-500/10'
                  : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-850'
              }`}
            >
              <History className="w-4 h-4" />
              <span>상담·견적 신청내역 실시간 조회하기</span>
            </button>
          </div>

          {/* Admin Manual Product Registration Trigger Button */}
          {isAdmin && !showStatusCheck && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleOpenCreateModal}
              className="flex items-center space-x-2 px-5 py-3 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer border bg-blue-600 hover:bg-blue-500 text-white border-blue-500 shadow-lg shadow-blue-600/20 w-full md:w-auto justify-center"
            >
              <Plus className="w-4.5 h-4.5" />
              <span>수동 제품 등록하기</span>
            </motion.button>
          )}
        </div>

        {/* Core content switch */}
        {!showStatusCheck ? (
          <div className="space-y-10">
            {loading && (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-400 mx-auto animate-infinite"></div>
                <p className="text-slate-400 text-xs mt-3 font-mono">제품 정보를 안전하게 실시간 불러오는 중...</p>
              </div>
            )}

            {/* Main grid of products - Blog Feed Style */}
            <div className="max-w-4xl mx-auto space-y-12">
              {allProducts.map((prod, idx) => {
                const IconComponent = ICON_MAP[prod.iconName] || Award;
                const formattedDate = formatDate(prod.createdAt);
                return (
                  <motion.article
                    key={prod.id || idx}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 sm:p-10 hover:border-slate-700/60 transition-all duration-300 relative overflow-hidden group shadow-xl"
                  >
                    {/* Decorative accent gradient line on top */}
                    <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600" />

                    {/* Header info block */}
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                          <IconComponent className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="text-xs font-bold text-amber-400">{prod.category}</span>
                            {prod.isCustom && (
                              <span className="text-[9px] bg-blue-500/20 text-blue-400 border border-blue-500/30 px-1.5 py-0.5 rounded font-mono font-bold">
                                수동등록
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                            작성자: 빌드월드 연구소 | {formattedDate}
                          </p>
                        </div>
                      </div>

                      {/* Admin controls for custom products */}
                      {isAdmin && prod.isCustom && (
                        <div className="flex items-center space-x-1.5">
                          <button
                            onClick={() => handleOpenEditModal(prod)}
                            className="p-2 bg-slate-950/80 hover:bg-slate-800 text-slate-300 hover:text-amber-400 rounded-lg border border-slate-800 transition cursor-pointer text-xs flex items-center gap-1"
                            title="제품 수정"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            <span>수정</span>
                          </button>
                          <button
                            onClick={(e) => handleDeleteProduct(prod.id, e)}
                            className="p-2 bg-slate-950/80 hover:bg-red-950/50 text-slate-300 hover:text-red-400 rounded-lg border border-slate-800 transition cursor-pointer text-xs flex items-center gap-1"
                            title="제품 삭제"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>삭제</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Display image if present - Blog style massive image */}
                    {prod.imageUrl && (
                      <div className="mb-6 rounded-2xl overflow-hidden border border-slate-800 shadow-inner bg-slate-950/30">
                        <img 
                          src={prod.imageUrl} 
                          alt={prod.title} 
                          referrerPolicy="no-referrer"
                          className="w-full max-h-[480px] object-cover hover:scale-[1.01] transition-transform duration-500" 
                        />
                      </div>
                    )}

                    {/* Blog Title */}
                    <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight group-hover:text-amber-400 transition-colors duration-300">
                      {prod.title}
                    </h3>
                    
                    {/* Blog Post Content (Desc) */}
                    <p className="text-slate-300 text-sm sm:text-base leading-relaxed font-light mt-4 whitespace-pre-line border-l-2 border-amber-500/40 pl-4 py-1">
                      {prod.desc}
                    </p>

                    {/* Bullet performance highlights */}
                    <div className="bg-slate-950/60 border border-slate-850 rounded-2xl p-5 sm:p-6 mt-8 space-y-4 shadow-inner">
                      <div className="text-xs sm:text-sm text-amber-400 font-bold flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-amber-500" />
                        <span>주요 시공 특징 및 기술 경쟁력</span>
                      </div>
                      <ul className="space-y-2.5 pl-1">
                        {prod.features && prod.features.map((feature: string, fIdx: number) => (
                          <li key={fIdx} className="text-xs sm:text-sm text-slate-300 flex items-start gap-2.5 font-light leading-relaxed">
                            <span className="text-amber-500 font-extrabold mt-0.5">✓</span>
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Technical Specification details footer */}
                    <div className="border-t border-slate-800/80 pt-5 mt-8 flex flex-wrap items-center justify-between gap-4 text-xs">
                      <div className="flex items-center space-x-2 text-slate-400">
                        <Info className="w-4 h-4 text-slate-500" />
                        <span className="font-semibold text-slate-400 font-mono">기술 사양:</span>
                        <span className="text-slate-300 font-mono bg-slate-950/40 border border-slate-850 px-2.5 py-1 rounded">
                          {prod.spec}
                        </span>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>

            {/* Banner to quick-guide down to status check */}
            <div className="bg-gradient-to-r from-blue-900/10 via-[#0C1528] to-slate-900/20 border border-slate-800/80 rounded-2xl p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="space-y-1.5 text-center sm:text-left">
                <h4 className="text-sm sm:text-base font-extrabold text-white">내가 올린 상담 신청의 진행 단계를 확인하고 싶으신가요?</h4>
                <p className="text-xs text-slate-400 font-light">상담 신청 시 지정한 비밀번호 4자리만으로 본인이 등록한 상세 진단 결과를 실시간으로 확인하실 수 있습니다.</p>
              </div>
              <button
                onClick={() => setShowStatusCheck(true)}
                className="flex items-center space-x-1 bg-slate-950 hover:bg-slate-800 text-amber-400 font-bold px-5 py-3 rounded-xl border border-slate-800 transition text-xs shrink-0 cursor-pointer"
              >
                <span>내 상담 이력 조회하기</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <div className="bg-slate-900/60 border border-slate-800/60 rounded-2xl p-5 text-center max-w-2xl mx-auto text-xs text-slate-400 leading-relaxed font-light mb-8">
              🔒 <strong>개인 정보 보호 및 기밀 유지</strong> <br />
              지붕 및 외벽 하자는 회사의 보안 정보에 준하므로 비밀 보장이 생명입니다. 빌드월드는 타인에게 노출되지 않는 일대일 매칭 PIN 조회를 제공하여 철저한 프라이버시를 수호합니다.
            </div>

            {/* Load inquiry form check list */}
            <InquiryForm isAdmin={isAdmin} />
          </motion.div>
        )}
      </div>

      {/* Product Register & Edit Modal Dialog */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 sm:p-8 space-y-6"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                  <Sliders className="w-5 h-5 text-amber-400" />
                  <span>{isEditing ? '제품 사양 수정' : '새로운 우수제품 등록'}</span>
                </h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Title */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">제품명 *</label>
                  <input
                    type="text"
                    required
                    placeholder="예: 고내식성 불소코팅 이중 칼라 패널"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-amber-500 transition"
                  />
                </div>

                {/* Category & Spec */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5">카테고리/분류 *</label>
                    <input
                      type="text"
                      required
                      placeholder="예: 지붕 덧방용 패널"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-amber-500 transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5">아이콘 선택</label>
                    <select
                      value={iconName}
                      onChange={(e) => setIconName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-amber-500 transition cursor-pointer animate-none"
                    >
                      {Object.keys(ICON_MAP).map(key => (
                        <option key={key} value={key}>{ICON_LABELS[key] || key}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Spec details */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">제품 상세 스펙 (한 줄 요약) *</label>
                  <input
                    type="text"
                    required
                    placeholder="예: 두께: 0.5T ~ 0.8T | 재질: SUS304 정품 스테인리스 | 배수관 관경: 125mm"
                    value={spec}
                    onChange={(e) => setSpec(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-amber-500 transition"
                  />
                </div>

                {/* Desc */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">제품 핵심 상세설명 *</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="제품의 주요 용도 및 시공 특징을 상세하게 설명해주세요."
                    value={desc}
                    onChange={(e) => setDesc(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-amber-500 transition resize-none leading-relaxed"
                  />
                </div>

                {/* Image Upload/URL Choice */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-slate-400">제품 대표 이미지 등록 (선택)</label>
                    <div className="flex rounded-lg bg-slate-950 p-1 border border-slate-800">
                      <button
                        type="button"
                        onClick={() => {
                          setImageInputMethod('upload');
                          setUploadProgress('');
                        }}
                        className={`flex items-center space-x-1 px-3 py-1.5 rounded-md text-[11px] font-bold transition cursor-pointer ${
                          imageInputMethod === 'upload'
                            ? 'bg-amber-500 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Upload className="w-3 h-3" />
                        <span>직접 업로드</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setImageInputMethod('url');
                          setUploadProgress('');
                        }}
                        className={`flex items-center space-x-1 px-3 py-1.5 rounded-md text-[11px] font-bold transition cursor-pointer ${
                          imageInputMethod === 'url'
                            ? 'bg-amber-500 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Link className="w-3 h-3" />
                        <span>인터넷 주소(URL)</span>
                      </button>
                    </div>
                  </div>

                  {imageInputMethod === 'upload' ? (
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className={`border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-6 text-center cursor-pointer transition relative min-h-[140px] ${
                        dragOver 
                          ? 'border-amber-500 bg-amber-500/5' 
                          : 'border-slate-800 hover:border-slate-700 bg-slate-950/50'
                      }`}
                      onClick={() => document.getElementById('product-image-file-input')?.click()}
                    >
                      <input
                        id="product-image-file-input"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileChange}
                      />
                      {imageUrl && imageUrl.startsWith('data:image/') ? (
                        <div className="relative w-full flex flex-col items-center justify-center">
                          <img
                            src={imageUrl}
                            alt="Product preview"
                            className="max-h-[110px] rounded-lg shadow-sm object-cover border border-slate-800"
                          />
                          <span className="text-[10px] text-green-400 font-bold mt-2 flex items-center gap-1">
                            <Check className="w-3.5 h-3.5 text-green-500" /> 이미지 업로드 및 최적화 완료!
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setImageUrl('');
                              setUploadProgress('');
                            }}
                            className="absolute top-0 right-2 p-1 bg-slate-900/80 hover:bg-red-900/80 text-slate-400 hover:text-white rounded-full border border-slate-800 transition"
                            title="이미지 삭제"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <UploadCloud className="w-8 h-8 text-slate-500 mb-2" />
                          <p className="text-xs text-slate-300 font-bold">마우스로 이미지 파일을 드래그하여 놓으시거나</p>
                          <p className="text-[10px] text-slate-500 mt-1">이 영역을 클릭하여 시공 자재 사진을 등록하세요.</p>
                          {uploadProgress && (
                            <p className="text-[10px] text-amber-400 font-semibold mt-2">{uploadProgress}</p>
                          )}
                        </>
                      )}
                    </div>
                  ) : (
                    <div>
                      <input
                        type="url"
                        placeholder="예: https://images.unsplash.com/... 또는 기타 이미지 주소"
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-amber-500 transition"
                      />
                      <p className="text-[10px] text-slate-500 mt-1.5 pl-1">제품의 선명한 실물 사진 웹 주소를 입력하시면 제품 카드로 생성됩니다.</p>
                      
                      {imageUrl && !imageUrl.startsWith('data:image/') && (
                        <div className="mt-3 flex justify-center">
                          <img
                            src={imageUrl}
                            alt="Preview"
                            className="max-h-[110px] rounded-lg shadow-sm object-cover border border-slate-800"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Features (Bullet list) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-slate-400">제품 핵심강점 및 성능 리스트 (최소 1개) *</label>
                    <button
                      type="button"
                      onClick={handleAddFeatureField}
                      className="text-[10px] text-amber-400 hover:text-amber-300 font-bold flex items-center space-x-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>강점 필드 추가</span>
                    </button>
                  </div>
                  
                  <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                    {features.map((feature, idx) => (
                      <div key={idx} className="flex items-center space-x-2">
                        <span className="text-xs text-amber-500 font-bold font-mono">#{idx + 1}</span>
                        <input
                          type="text"
                          required
                          placeholder="예: 태풍 등 최악의 외풍 압력 분산 보조 브래킷 동반 설계"
                          value={feature}
                          onChange={(e) => handleFeatureChange(idx, e.target.value)}
                          className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-amber-500 transition"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveFeatureField(idx)}
                          className="p-2 bg-slate-950 hover:bg-slate-850 text-slate-400 hover:text-red-400 border border-slate-850 rounded-lg transition cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Submit button */}
                <div className="border-t border-slate-800 pt-5 flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-5 py-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-xs font-bold border border-slate-850 transition text-slate-400 cursor-pointer"
                  >
                    취소
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-amber-500/50 text-slate-950 text-xs font-bold transition flex items-center space-x-1 cursor-pointer"
                  >
                    {submitting ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-slate-950"></div>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        <span>{isEditing ? '수정 완료' : '새 제품 등록'}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
