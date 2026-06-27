import React, { useState, useEffect } from 'react';
import { Case, ActiveTab, CaseBlock } from '../types';
import { INITIAL_CASES } from '../data/mockData';
import { images } from '../assets/images';
import { db, auth, OperationType, handleFirestoreError } from '../firebase';
import { collection, addDoc, getDocs, query, orderBy, serverTimestamp, deleteDoc, doc } from 'firebase/firestore';
import { 
  Search, Plus, Filter, Tag, Hash, RefreshCw, X, Building, MapPin, Eye, 
  CheckCircle, ArrowRight, Upload, FileText, Edit3, Trash2, BookOpen, Sparkles, Image as ImageIcon,
  Grid
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const compressImage = (base64Str: string, maxWidth = 800, maxHeight = 800): Promise<string> => {
  return new Promise((resolve) => {
    if (!base64Str || !base64Str.startsWith('data:image/')) {
      resolve(base64Str);
      return;
    }
    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height);
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
        resolve(compressedBase64);
      } else {
        resolve(base64Str);
      }
    };
    img.onerror = () => {
      resolve(base64Str);
    };
  });
};

const BLOG_TEMPLATES = {
  empty: '',
  basic: `## 1. 현장 개요 및 결함 진단
- **현장 위치**: 안산 시화공단 내 제조 공장
- **하자 증상**: 공장 지붕 강판 이음새 부식으로 인한 집중 강우 시 내부 천장 물고임 및 기계 오염 발생.

## 2. 정밀 기술 분석
- **원인 분석**: 노후화된 볼트 캡 산화 및 이음부 틈새 발생. 기온 변화에 따른 금속 수축 팽창으로 코킹 마감 균열 확인.
- **연구소 진단**: 전체 교체 대비 가용 예산을 1/3로 절감하기 위해 칼라강판 루프온루프 덧방 공법 및 특수 이음매 보강 제안.

## 3. 맞춤형 시공 과정
1. **고압 세척 및 표면 정리**: 지붕 노후 부식 슬러지 완전 제거.
2. **이음매 실란트 충진**: 특수 우레탄 코킹 및 기밀 테이프 부착.
3. **지붕 강판 덧방**: 고내식성 칼라 강판 덧씌우기 작업 및 빗물받이 대용량 배수 드레인 신설.

## 4. 최종 결과 및 마감 이력 보존
- **시공 결과**: 폭우 테스트 검증 완료, 누수율 0% 달성.
- **보증 계획**: 연구소 기술 마감 보증서 발행 및 5년 무상 사후 관리 보존 조치 완료.`,

  academic: `## ■ 지붕 공학 기술 논고: 누수 모니터링 및 방수 설계안

### 1. 서론 (대상 건물 검토)
- 본 보고서는 대형 창고시설의 지붕 노후에 따른 접합 기술 및 이음부 마감 공법의 구조적 무결성을 평가하고, 이에 적합한 맞춤 보수 솔루션을 수록합니다.

### 2. 구배 설계 및 배수 하중 산정
- **배수 한계**: 기존 빗물받이 규격이 일 강우량 200mm 수준의 첨두 유출량을 충분히 소화하지 못해 수위 역류 현상 유발.
- **공학적 개량**: 선홈통 드레인 지름을 Ø100에서 Ø150로 증설 개량하고 수위 역류 방지용 드레인을 신설함.

### 3. 특수 시공 자재 및 절차
- **방습 자재**: 내화성 및 신장률이 우수한 하이클래스 TPO 시트 마감 적용.
- **밀폐 기밀**: 볼트 고정용 기밀 와셔 및 내열 고탄성 실리콘 충진을 병행하여 수축 팽창 피로 저항력 극대화.

### 4. 품질 검수 및 학술 평가
- 열화상 카메라 및 기압식 기밀 탐지를 통한 검수 결과, 하자 발생 확률을 제로에 수렴시킴. 5개년 하자 보증 이력 카드 발급.`,

  troubleshooting: `## 🚨 긴급 문제 해결: 창고 선홈통 물넘침 및 판넬 접합부 누수

### 1. 긴급 접수 상황
- **결함 내용**: 창고동 외벽 판넬 틈새와 물받이 선홈통 이음부에서 기습적인 비가 올 때마다 분출 누수 발생.

### 2. 현장 급습 원인 조사
- 낙엽 및 공장 먼지 고형물로 인한 드레인 홈통 입구 폐쇄.
- 지붕의 물길 구배 편차로 일부 영역에 5cm 깊이의 물고임 현상(Ponding) 만성화.

### 3. 가용 시나리오 처방
1. **홈통 고압 석션 클리닝**: 배수로 적체 낙엽 및 이물질 즉시 완화.
2. **외벽 판넬 코킹 코팅**: 열화된 기존 실란트 스크래핑 후 고신율 코킹 마감.
3. **구배 보완판 설치**: 물고임 구역 물흐름 유도 아연판 보강.

### 4. 시공 완료 결과 및 재발 방지책
- 기습 폭우 및 수압 부하 테스트 정상 완료.
- 연 2회 정기 처마 물받이 배수로 무상 세척 서비스 계약 안내.`
};

export function BlogContentRenderer({ content, blocks }: { content: string; blocks?: CaseBlock[] }) {
  if (blocks && blocks.length > 0) {
    return (
      <div className="space-y-6">
        {blocks.map((block) => {
          if (block.type === 'text') {
            if (!block.content.trim()) return null;
            const lines = block.content.split('\n');
            return (
              <div key={block.id} className="space-y-3 text-slate-300 text-xs sm:text-sm leading-relaxed font-light">
                {lines.map((line, idx) => {
                  const trimmed = line.trim();
                  
                  // Headers
                  if (trimmed.startsWith('###')) {
                    return (
                      <h5 key={idx} className="text-sm sm:text-base font-bold text-amber-400 mt-5 mb-2 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        {trimmed.replace(/^###\s*/, '')}
                      </h5>
                    );
                  }
                  if (trimmed.startsWith('##')) {
                    return (
                      <h4 key={idx} className="text-base sm:text-lg font-extrabold text-white mt-6 mb-3 border-l-4 border-amber-500 pl-2.5 pb-0.5">
                        {trimmed.replace(/^##\s*/, '')}
                      </h4>
                    );
                  }
                  if (trimmed.startsWith('#')) {
                    return (
                      <h3 key={idx} className="text-lg sm:text-xl font-black text-white mt-8 mb-4 border-b border-slate-800 pb-2">
                        {trimmed.replace(/^#\s*/, '')}
                      </h3>
                    );
                  }
                  
                  // Bullet points
                  if (trimmed.startsWith('-') || trimmed.startsWith('*')) {
                    const contentText = trimmed.replace(/^[-*]\s*/, '');
                    return (
                      <ul key={idx} className="list-disc pl-5 space-y-1.5 text-slate-300">
                        <li className="font-light">
                          {parseBoldText(contentText)}
                        </li>
                      </ul>
                    );
                  }
                  
                  // Empty lines
                  if (trimmed === '') {
                    return <div key={idx} className="h-2" />;
                  }
                  
                  // Default paragraph
                  return (
                    <p key={idx} className="font-light text-slate-300 whitespace-pre-wrap">
                      {parseBoldText(line)}
                    </p>
                  );
                })}
              </div>
            );
          } else {
            return (
              <div key={block.id} className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 p-2 space-y-2 max-w-2xl mx-auto shadow-xl group">
                <img
                  src={block.content}
                  alt="현장 시공 사진"
                  className="w-full max-h-[500px] object-contain rounded-xl mx-auto bg-slate-900"
                  referrerPolicy="no-referrer"
                />
                {block.isRepresentative && (
                  <span className="absolute top-4 left-4 bg-emerald-500 text-slate-950 font-black text-[10px] px-3 py-1 rounded-full shadow-lg flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" />
                    대표 이미지
                  </span>
                )}
              </div>
            );
          }
        })}
      </div>
    );
  }

  if (!content) return null;
  
  const lines = content.split('\n');
  return (
    <div className="space-y-3.5 text-slate-300 text-xs sm:text-sm leading-relaxed font-light">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        
        // Headers
        if (trimmed.startsWith('###')) {
          return (
            <h5 key={idx} className="text-sm sm:text-base font-bold text-amber-400 mt-5 mb-2 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              {trimmed.replace(/^###\s*/, '')}
            </h5>
          );
        }
        if (trimmed.startsWith('##')) {
          return (
            <h4 key={idx} className="text-base sm:text-lg font-extrabold text-white mt-6 mb-3 border-l-4 border-amber-500 pl-2.5 pb-0.5">
              {trimmed.replace(/^##\s*/, '')}
            </h4>
          );
        }
        if (trimmed.startsWith('#')) {
          return (
            <h3 key={idx} className="text-lg sm:text-xl font-black text-white mt-8 mb-4 border-b border-slate-800 pb-2">
              {trimmed.replace(/^#\s*/, '')}
            </h3>
          );
        }
        
        // Bullet points
        if (trimmed.startsWith('-') || trimmed.startsWith('*')) {
          const contentText = trimmed.replace(/^[-*]\s*/, '');
          return (
            <ul key={idx} className="list-disc pl-5 space-y-1.5 text-slate-300">
              <li className="font-light">
                {parseBoldText(contentText)}
              </li>
            </ul>
          );
        }
        
        // Empty lines
        if (trimmed === '') {
          return <div key={idx} className="h-2" />;
        }
        
        // Default paragraph
        return (
          <p key={idx} className="font-light text-slate-300 whitespace-pre-wrap">
            {parseBoldText(line)}
          </p>
        );
      })}
    </div>
  );
}

function parseBoldText(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g);
  return parts.map((part, index) => {
    if (index % 2 === 1) {
      return <strong key={index} className="font-bold text-amber-300">{part}</strong>;
    }
    return part;
  });
}

interface CasesGridProps {
  onQuoteClick: (prefilledInfo?: any) => void;
  selectedFilterFromService?: string;
  setSelectedFilterFromService?: (filter: string) => void;
  limit?: number; // For preview mode on home page
  isAdmin?: boolean;
}

export default function CasesGrid({
  onQuoteClick,
  selectedFilterFromService,
  setSelectedFilterFromService,
  limit,
  isAdmin = false
}: CasesGridProps) {
  // States
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedWorkType, setSelectedWorkType] = useState<string>('all');
  const [selectedBuildingType, setSelectedBuildingType] = useState<string>('all');
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedHashtag, setSelectedHashtag] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'feed'>('grid');

  // Admin / Add case states
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newRegion, setNewRegion] = useState('안산');
  const [newBuildingType, setNewBuildingType] = useState('공장');
  const [newWorkType, setNewWorkType] = useState('누수보수');
  const [newStatus, setNewStatus] = useState('누수');
  const [newDescription, setNewDescription] = useState('');
  const [newTagsString, setNewTagsString] = useState('#공장지붕누수');
  const [newImageUrl, setNewImageUrl] = useState(images.roofLeakageRepair);
  
  // SEO & List Sorting states
  const [focusKeyword, setFocusKeyword] = useState('지붕누수');
  const [sortType, setSortType] = useState('latest');
  
  // Blog-writing & Image-upload specific states
  const [editorTab, setEditorTab] = useState<'write' | 'preview'>('write');
  const [blogTemplate, setBlogTemplate] = useState<string>('empty');
  const [dragActive, setDragActive] = useState(false);
  const [imageFileName, setImageFileName] = useState('');
  
  // Custom structured Naver Blog style blocks state
  const [blogBlocks, setBlogBlocks] = useState<CaseBlock[]>([
    { id: 'init-text-1', type: 'text', content: '' }
  ]);

  // Case detail modal states
  const [activeDetailCase, setActiveDetailCase] = useState<Case | null>(null);

  // File drag & drop and change handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Representative/Thumbnail Image Upload Handlers
  const handleRepDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleRepImageUpload(e.dataTransfer.files);
    }
  };

  const handleRepImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleRepImageUpload(e.target.files);
    }
  };

  const handleRepImageUpload = (files: FileList) => {
    const file = files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert(`"${file.name}" 이미지 크기가 너무 큽니다. 10MB 이하로 업로드해주세요.`);
        return;
      }
      const reader = new FileReader();
      reader.onloadend = async () => {
        const rawImgUrl = reader.result as string;
        try {
          const compressedUrl = await compressImage(rawImgUrl);
          setNewImageUrl(compressedUrl);
          setImageFileName(file.name);
        } catch (err) {
          console.error("Image compression error:", err);
          setNewImageUrl(rawImgUrl);
          setImageFileName(file.name);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Blog Body Editor Content Image Handlers
  const handleBodyDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleBodyImageUpload(e.dataTransfer.files);
    }
  };

  const handleBodyImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleBodyImageUpload(e.target.files);
    }
  };

  const handleBodyImageUpload = (files: FileList) => {
    Array.from(files).forEach((file) => {
      if (file.size > 10 * 1024 * 1024) {
        alert(`"${file.name}" 이미지 크기가 너무 큽니다. 10MB 이하로 업로드해주세요.`);
        return;
      }
      const reader = new FileReader();
      reader.onloadend = async () => {
        const rawImgUrl = reader.result as string;
        try {
          const compressedUrl = await compressImage(rawImgUrl);
          const newImgBlockId = 'img-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
          const newTextBlockId = 'text-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
          
          setBlogBlocks(prev => {
            const hasRep = prev.some(b => b.type === 'image' && b.isRepresentative);
            return [
              ...prev,
              { 
                id: newImgBlockId, 
                type: 'image', 
                content: compressedUrl, 
                isRepresentative: !hasRep 
              },
              {
                id: newTextBlockId,
                type: 'text',
                content: ''
              }
            ];
          });
        } catch (err) {
          console.error("Image compression error:", err);
          const newImgBlockId = 'img-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
          const newTextBlockId = 'text-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
          
          setBlogBlocks(prev => {
            const hasRep = prev.some(b => b.type === 'image' && b.isRepresentative);
            return [
              ...prev,
              { 
                id: newImgBlockId, 
                type: 'image', 
                content: rawImgUrl, 
                isRepresentative: !hasRep 
              },
              {
                id: newTextBlockId,
                type: 'text',
                content: ''
              }
            ];
          });
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const loadTemplate = (templateType: string) => {
    setBlogTemplate(templateType);
    if (templateType === 'empty') {
      setNewDescription('');
      setBlogBlocks([{ id: 'block-empty-1', type: 'text', content: '' }]);
      setNewImageUrl(images.roofLeakageRepair);
      setImageFileName('');
    } else if (templateType === 'basic') {
      setNewDescription(BLOG_TEMPLATES.basic);
      setBlogBlocks([
        { id: 'block-basic-1', type: 'text', content: `## 1. 현장 개요 및 결함 진단\n- **현장 위치**: 안산 시화공단 내 제조 공장\n- **하자 증상**: 공장 지붕 강판 이음새 부식으로 인한 집중 강우 시 내부 천장 물고임 및 기계 오염 발생.` },
        { id: 'block-basic-2', type: 'image', content: images.roofLeakageRepair, isRepresentative: true },
        { id: 'block-basic-3', type: 'text', content: `## 2. 정밀 기술 분석\n- **원인 분석**: 노후화된 볼트 캡 산화 및 이음부 틈새 발생. 기온 변화에 따른 금속 수축 팽창으로 코킹 마감 균열 확인.\n- **연구소 진단**: 전체 교체 대비 가용 예산을 1/3로 절감하기 위해 칼라강판 루프온루프 덧방 공법 및 특수 이음매 보강 제안.` },
        { id: 'block-basic-4', type: 'image', content: images.metalRoofOverlay, isRepresentative: false },
        { id: 'block-basic-5', type: 'text', content: `## 3. 맞춤형 시공 과정\n1. **고압 세척 및 표면 정리**: 지붕 노후 부식 슬러지 완전 제거.\n2. **이음매 실란트 충진**: 특수 우레탄 코킹 및 기밀 테이프 부착.\n3. **지붕 강판 덧방**: 고내식성 칼라 강판 덧씌우기 작업 및 빗물받이 대용량 배수 드레인 신설.\n\n## 4. 최종 결과 및 마감 이력 보존\n- **시공 결과**: 폭우 테스트 검증 완료, 누수율 0% 달성.\n- **보증 계획**: 연구소 기술 마감 보증서 발행 및 5년 무상 사후 관리 보존 조치 완료.` }
      ]);
      setNewImageUrl(images.roofLeakageRepair);
      setImageFileName('지붕 누수 수리 기본 프리셋');
    } else if (templateType === 'academic') {
      setNewDescription(BLOG_TEMPLATES.academic);
      setBlogBlocks([
        { id: 'block-acad-1', type: 'text', content: `## ■ 지붕 공학 기술 논고: 누수 모니터링 및 방수 설계안\n\n### 1. 서론 (대상 건물 검토)\n- 본 보고서는 대형 창고시설의 지붕 노후에 따른 접합 기술 및 이음부 마감 공법의 구조적 무결성을 평가하고, 이에 적합한 맞춤 보수 솔루션을 수록합니다.` },
        { id: 'block-acad-2', type: 'image', content: images.claddingRenovation, isRepresentative: true },
        { id: 'block-acad-3', type: 'text', content: `### 2. 구배 설계 및 배수 하중 산정\n- **배수 한계**: 기존 빗물받이 규격이 일 강우량 200mm 수준의 첨두 유출량을 충분히 소화하지 못해 수위 역류 현상 유발.\n- **공학적 개량**: 선홈통 드레인 지름을 Ø100에서 Ø150로 증설 개량하고 수위 역류 방지용 드레인을 신설함.` },
        { id: 'block-acad-4', type: 'image', content: images.gutterReplacement, isRepresentative: false },
        { id: 'block-acad-5', type: 'text', content: `### 3. 특수 시공 자재 및 절차\n- **방습 자재**: 내화성 및 신장률이 우수한 하이클래스 TPO 시트 마감 적용.\n- **밀폐 기밀**: 볼트 고정용 기밀 와셔 및 내열 고탄성 실리콘 충진을 병행하여 수축 팽창 피로 저항력 극대화.\n\n### 4. 품질 검수 및 학술 평가\n- 열화상 카메라 및 기압식 기밀 탐지를 통한 검수 결과, 하자 발생 확률을 제로에 수렴시킴. 5개년 하자 보증 이력 카드 발급.` }
      ]);
      setNewImageUrl(images.claddingRenovation);
      setImageFileName('외벽 시공 기본 프리셋');
    } else if (templateType === 'troubleshooting') {
      setNewDescription(BLOG_TEMPLATES.troubleshooting);
      setBlogBlocks([
        { id: 'block-tr-1', type: 'text', content: `## 🚨 긴급 문제 해결: 창고 선홈통 물넘침 및 판넬 접합부 누수\n\n### 1. 긴급 접수 상황\n- **결함 내용**: 창고동 외벽 판넬 틈새와 물받이 선홈통 이음부에서 기습적인 비가 올 때마다 분출 누수 발생.` },
        { id: 'block-tr-2', type: 'image', content: images.gutterReplacement, isRepresentative: true },
        { id: 'block-tr-3', type: 'text', content: `### 2. 현장 급습 원인 조사\n- 낙엽 및 공장 먼지 고형물로 인한 드레인 홈통 입구 폐쇄.\n- 지붕의 물길 구배 편차로 일부 영역에 5cm 깊이의 물고임 현상(Ponding) 만성화.` },
        { id: 'block-tr-4', type: 'text', content: `### 3. 가용 시나리오 처방\n1. **홈통 고압 석션 클리닝**: 배수로 적체 낙엽 및 이물질 즉시 완화.\n2. **외벽 판넬 코킹 코팅**: 열화된 기존 실란트 스크래핑 후 고신율 코킹 마감.\n3. **구배 보완판 설치**: 물고임 구역 물흐름 유도 아연판 보강.` },
        { id: 'block-tr-5', type: 'image', content: images.roofLeakageRepair, isRepresentative: false },
        { id: 'block-tr-6', type: 'text', content: `### 4. 시공 완료 결과 및 재발 방지책\n- 기습 폭우 및 수압 부하 테스트 정상 완료. \n- 연 2회 정기 처마 물받이 배수로 무상 세척 서비스 계약 안내.` }
      ]);
      setNewImageUrl(images.gutterReplacement);
      setImageFileName('빗물받이 설치 기본 프리셋');
    }
  };

  const updateBlockContent = (blockId: string, value: string) => {
    setBlogBlocks(prev => prev.map(b => b.id === blockId ? { ...b, content: value } : b));
  };

  const toggleRepresentative = (blockId: string) => {
    setBlogBlocks(prev => prev.map(b => {
      if (b.type === 'image') {
        const isRep = b.id === blockId;
        if (isRep) {
          setNewImageUrl(b.content);
          setImageFileName('본문 지정 이미지');
        }
        return { ...b, isRepresentative: isRep };
      }
      return b;
    }));
  };

  const deleteBlock = (blockId: string) => {
    setBlogBlocks(prev => {
      const filtered = prev.filter(b => b.id !== blockId);
      const wasRep = prev.find(b => b.id === blockId)?.isRepresentative;
      if (wasRep) {
        const firstImg = filtered.find(b => b.type === 'image');
        if (firstImg) {
          firstImg.isRepresentative = true;
          setNewImageUrl(firstImg.content);
          setImageFileName('본문 지정 이미지');
        } else {
          setNewImageUrl(images.roofLeakageRepair);
          setImageFileName('');
        }
      }
      return filtered;
    });
  };

  const moveBlock = (index: number, direction: 'up' | 'down') => {
    setBlogBlocks(prev => {
      const next = [...prev];
      const targetIdx = direction === 'up' ? index - 1 : index + 1;
      if (targetIdx < 0 || targetIdx >= next.length) return prev;
      
      const temp = next[index];
      next[index] = next[targetIdx];
      next[targetIdx] = temp;
      return next;
    });
  };

  const addTextBlock = () => {
    const newId = 'text-' + Date.now() + '-' + Math.floor(Math.random() * 100);
    setBlogBlocks(prev => [...prev, { id: newId, type: 'text', content: '' }]);
  };

  // Constants
  const workTypes = ['지붕', '외벽', '물받이', '드레인', '덧방공사', '판넬교체', '누수보수', '리모델링'];
  const buildingTypes = ['공장', '창고', '물류센터', '근린생활시설', '지식산업센터'];
  const regions = ['안산', '시흥', '화성', '파주', '양주', '인천', '경기권'];
  const statuses = ['누수', '부식', '변형', '노후', '물고임', '외관개선', '부분보수', '전체보수'];

  const allHashtags = [
    '#공장지붕누수', '#창고지붕보수', '#빗물받이보수', '#드레인보수', '#외벽판넬보수',
    '#지붕강판덧방', '#후레싱보강', '#외벽리모델링', '#공장유지보수', '#안산공장지붕',
    '#시흥창고보수', '#화성공장공사', '#파주공장보수', '#판넬누수', '#물받이교체'
  ];

  // Sync external filters if set
  useEffect(() => {
    if (selectedFilterFromService) {
      setSelectedWorkType(selectedFilterFromService);
      setSelectedHashtag('all');
      setSelectedBuildingType('all');
      setSelectedRegion('all');
      setSelectedStatus('all');
    }
  }, [selectedFilterFromService]);

  // Load cases from Firestore with local fallback
  const loadCases = async () => {
    setLoading(true);
    const path = 'cases';
    try {
      const q = query(collection(db, path), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      const fetchedCases: Case[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        let dateVal = '';
        if (data.createdAt) {
          if (typeof data.createdAt.toDate === 'function') {
            const d = data.createdAt.toDate();
            const yyyy = d.getFullYear();
            const mm = String(d.getMonth() + 1).padStart(2, '0');
            const dd = String(d.getDate()).padStart(2, '0');
            dateVal = `${yyyy}-${mm}-${dd}`;
          } else if (data.createdAt.seconds) {
            const d = new Date(data.createdAt.seconds * 1000);
            const yyyy = d.getFullYear();
            const mm = String(d.getMonth() + 1).padStart(2, '0');
            const dd = String(d.getDate()).padStart(2, '0');
            dateVal = `${yyyy}-${mm}-${dd}`;
          } else {
            dateVal = data.createdAt;
          }
        }
        fetchedCases.push({
          id: doc.id,
          title: data.title,
          region: data.region,
          buildingType: data.buildingType,
          workType: data.workType,
          status: data.status,
          description: data.description,
          tags: Array.isArray(data.tags) ? data.tags : [],
          imageUrl: data.imageUrl || images.roofLeakageRepair,
          createdAt: dateVal,
          blocks: Array.isArray(data.blocks) ? data.blocks : [],
          authorId: data.authorId || '',
          authorName: data.authorName || ''
        });
      });

      let finalCases = fetchedCases.length === 0 ? [...INITIAL_CASES] : [...fetchedCases];
      finalCases.sort((a, b) => {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return timeB - timeA;
      });
      setCases(finalCases);
    } catch (error) {
      console.warn("Could not load from Firestore, using mock fallback: ", error);
      const sortedFallback = [...INITIAL_CASES].sort((a, b) => {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return timeB - timeA;
      });
      setCases(sortedFallback);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCase = async (caseId: string, title: string) => {
    if (!window.confirm(`정말로 이 시공사례를 삭제하시겠습니까?\n제목: ${title}`)) {
      return;
    }
    const path = 'cases';
    try {
      await deleteDoc(doc(db, path, caseId));
      loadCases();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${path}/${caseId}`);
    }
  };

  useEffect(() => {
    loadCases();
  }, []);

  // Handle adding new Case to Firestore
  const handleAddCase = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const tagArray = newTagsString
      .split(',')
      .map(t => t.trim())
      .filter(t => t.startsWith('#') && t.length > 1);

    if (tagArray.length === 0) {
      alert('태그는 #공장지붕누수 형식으로 쉼표로 분할하여 최소 하나 이상 입력해야 합니다.');
      return;
    }

    const finalImageUrl = newImageUrl;

    const compiledDescription = blogBlocks
      .filter(b => b.type === 'text')
      .map(b => b.content)
      .filter(Boolean)
      .join('\n\n');

    if (!compiledDescription.trim() && !newDescription.trim()) {
      alert('상세 블로그 시공 내용을 입력해주세요.');
      return;
    }

    const path = 'cases';
    try {
      const newCaseData = {
        title: newTitle,
        region: newRegion,
        buildingType: newBuildingType,
        workType: newWorkType,
        status: newStatus,
        description: compiledDescription || newDescription,
        tags: tagArray,
        imageUrl: finalImageUrl,
        blocks: blogBlocks,
        createdAt: serverTimestamp(),
        authorId: auth.currentUser ? auth.currentUser.uid : 'guest_anonymous',
        authorName: auth.currentUser ? auth.currentUser.displayName || '현장점검팀' : '방문자'
      };

      await addDoc(collection(db, path), newCaseData);
      setShowAddForm(false);
      setNewTitle('');
      setNewDescription('');
      setNewTagsString('#공장지붕누수');
      setImageFileName('');
      setBlogTemplate('empty');
      setEditorTab('write');
      setBlogBlocks([{ id: 'init-text-1', type: 'text', content: '' }]);
      loadCases();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  // SEO optimization checklists
  const getSeoMetrics = () => {
    const kw = focusKeyword.trim();
    if (!kw) {
      return {
        score: 0,
        checks: {
          titleHasKw: false,
          bodyKwCount: 0,
          bodyKwOk: false,
          firstParagraphHasKw: false,
          hasImage: false,
          hasRepImage: false,
          tagsHasKw: false,
          lengthOk: false,
          headingHasKw: false,
        }
      };
    }

    // compile body content
    const bodyTexts = blogBlocks
      .filter(b => b.type === 'text')
      .map(b => b.content);
    
    const combinedContent = bodyTexts.join('\n');
    const firstParagraph = bodyTexts[0] || '';

    // Count occurrences helper
    const countOccurrences = (str: string, term: string) => {
      if (!term) return 0;
      const cleanTerm = term.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
      const reg = new RegExp(cleanTerm, 'gi');
      return (str.match(reg) || []).length;
    };

    // 1. Is keyword in title?
    const titleHasKw = newTitle.toLowerCase().includes(kw.toLowerCase());

    // 2. Keyword density in content body (Count)
    const bodyKwCount = countOccurrences(combinedContent, kw);
    const bodyKwOk = bodyKwCount >= 3; // SEO best practice: at least 3 times

    // 3. First paragraph includes focus keyword?
    const firstParagraphHasKw = firstParagraph.toLowerCase().includes(kw.toLowerCase());

    // 4. Has image in blocks?
    const hasImage = blogBlocks.some(b => b.type === 'image');

    // 5. Has representative image set?
    const hasRepImage = blogBlocks.some(b => b.type === 'image' && b.isRepresentative) || (newImageUrl && imageFileName !== '');

    // 6. Focus keyword in tags?
    const tagsHasKw = newTagsString.toLowerCase().includes(kw.toLowerCase());

    // 7. Content length sufficient? (At least 300 characters in combined content)
    const lengthOk = combinedContent.replace(/\s/g, '').length >= 300;

    // 8. Focus keyword in header text block? (e.g. lines starting with ## or ### containing the keyword)
    const headingHasKw = bodyTexts.some(text => {
      const lines = text.split('\n');
      return lines.some(line => line.trim().startsWith('#') && line.toLowerCase().includes(kw.toLowerCase()));
    });

    // Compute overall score
    const items = [
      titleHasKw,
      bodyKwOk,
      firstParagraphHasKw,
      hasImage,
      hasRepImage,
      tagsHasKw,
      lengthOk,
      headingHasKw
    ];
    const passedCount = items.filter(Boolean).length;
    const score = Math.round((passedCount / items.length) * 100);

    return {
      score,
      checks: {
        titleHasKw,
        bodyKwCount,
        bodyKwOk,
        firstParagraphHasKw,
        hasImage,
        hasRepImage,
        tagsHasKw,
        lengthOk,
        headingHasKw,
      }
    };
  };

  const seoMetrics = getSeoMetrics();

  // Reset all filters
  const resetFilters = () => {
    setSelectedWorkType('all');
    setSelectedBuildingType('all');
    setSelectedRegion('all');
    setSelectedStatus('all');
    setSelectedHashtag('all');
    setSearchQuery('');
    setSortType('latest');
    if (setSelectedFilterFromService) {
      setSelectedFilterFromService('');
    }
  };

  // Filter logic
  const filteredCases = cases.filter(c => {
    const matchesWork = selectedWorkType === 'all' || c.workType === selectedWorkType;
    const matchesBuilding = selectedBuildingType === 'all' || c.buildingType === selectedBuildingType;
    const matchesRegion = selectedRegion === 'all' || c.region === selectedRegion;
    const matchesStatus = selectedStatus === 'all' || c.status === selectedStatus;
    const matchesHashtag = selectedHashtag === 'all' || c.tags.includes(selectedHashtag);
    const matchesSearch = searchQuery.trim() === '' ||
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesWork && matchesBuilding && matchesRegion && matchesStatus && matchesHashtag && matchesSearch;
  });

  // Sort logic on filtered cases
  const sortedCases = [...filteredCases].sort((a, b) => {
    if (sortType === 'latest') {
      return b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id);
    } else if (sortType === 'oldest') {
      return a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id);
    } else if (sortType === 'titleAsc') {
      return a.title.localeCompare(b.title);
    } else if (sortType === 'titleDesc') {
      return b.title.localeCompare(a.title);
    }
    return 0;
  });

  const displayedCases = limit ? sortedCases.slice(0, limit) : sortedCases;

  return (
    <div className="bg-[#0B1528] text-slate-100 min-h-screen py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Banner header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
          <div>
            <span className="text-xs bg-amber-400/10 text-amber-400 border border-amber-400/20 px-3 py-1 rounded-full font-mono">
              PORTFOLIO DATABASE
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mt-3">
              실제 시공 및 점검 진단사례
            </h2>
            <p className="text-sm text-slate-400 mt-1 font-light max-w-2xl">
              연구소의 실제 공장·창고 공사 포트폴리오입니다. 클릭하여 원인과 시공 방법을 투명하게 분석하고, 동일 상황에 적합한 공법을 파악해보세요.
            </p>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <button
              onClick={resetFilters}
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2.5 rounded-lg text-xs font-semibold transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>필터 초기화</span>
            </button>
            
            {isAdmin && (
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="flex items-center space-x-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2.5 rounded-lg text-xs font-bold transition shadow-lg shadow-amber-500/10"
              >
                <Plus className="w-4 h-4" />
                <span>시공사례 신규등록 (블로그/이미지 지원)</span>
              </button>
            )}
          </div>
        </div>

        {/* View Mode Switcher (Grid vs Expanded Feed) */}
        {!limit && (
          <div className="flex flex-col sm:flex-row items-center justify-between bg-[#0E1B2F] border border-slate-800/80 rounded-2xl p-4 mb-8 shadow-md gap-3">
            <div className="text-xs text-slate-300">
              보기 방식 선택: <strong className="text-amber-400">{viewMode === 'grid' ? '시공 요약 목록' : '전체글 상세 피드'}</strong> (필터 검색 결과 {displayedCases.length}건)
            </div>
            <div className="flex bg-slate-950/80 border border-slate-800 rounded-xl p-1 shadow-sm w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  viewMode === 'grid'
                    ? 'bg-amber-500 text-slate-950 shadow'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/30'
                }`}
              >
                <Grid className="w-3.5 h-3.5" />
                <span>목록 카드형 보기</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('feed')}
                className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  viewMode === 'feed'
                    ? 'bg-amber-500 text-slate-950 shadow'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/30'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>블로그 모든글 보기</span>
              </button>
            </div>
          </div>
        )}

        {/* Dynamic add form popup */}
        <AnimatePresence>
          {showAddForm && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8 shadow-2xl space-y-6"
            >
              <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-base font-bold text-amber-400 flex items-center gap-2">
                    <Sparkles className="w-4.5 h-4.5 text-amber-500 animate-pulse" /> 
                    시공사례 신규 기고 & 기술 블로그 등록
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    현장에서 찍은 실제 하자 사진을 등록하고 전문적인 지붕/외벽 공학 블로그 형식의 글을 작성해보세요.
                  </p>
                </div>
                <button 
                  onClick={() => setShowAddForm(false)}
                  className="text-slate-400 hover:text-white p-1 rounded-lg bg-slate-950/60 border border-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleAddCase} className="space-y-6">
                {/* 1. Basic Metadata Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">공사명 / 포스팅 제목</label>
                    <input
                      type="text"
                      required
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="예: 안산 시화공단 공장 지붕 누수 마감 보강"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:border-amber-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">공사유형</label>
                    <select
                      value={newWorkType}
                      onChange={(e) => setNewWorkType(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:border-amber-500 outline-none"
                    >
                      {workTypes.map(w => <option key={w} value={w}>{w}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">건물유형</label>
                    <select
                      value={newBuildingType}
                      onChange={(e) => setNewBuildingType(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:border-amber-500 outline-none"
                    >
                      {buildingTypes.map(b => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">지역</label>
                    <select
                      value={newRegion}
                      onChange={(e) => setNewRegion(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:border-amber-500 outline-none"
                    >
                      {regions.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">상태 (하자원인)</label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:border-amber-500 outline-none"
                    >
                      {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">해시태그 (쉼표구분)</label>
                    <input
                      type="text"
                      required
                      value={newTagsString}
                      onChange={(e) => setNewTagsString(e.target.value)}
                      placeholder="예: #공장지붕누수, #안산공장지붕"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:border-amber-500 outline-none"
                    />
                  </div>
                </div>

                {/* 2. Interactive Image Registration Zone */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 border-t border-b border-slate-800/80 py-5">
                  <div className="lg:col-span-2">
                    <label className="block text-xs font-bold text-slate-300 mb-2 flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-amber-500" />
                      대표 현장사진 등록 (파일 업로드 및 드래그 지원)
                    </label>
                    
                    {/* Drag and Drop Zone */}
                    <div
                      onDragEnter={handleDrag}
                      onDragOver={handleDrag}
                      onDragLeave={handleDrag}
                      onDrop={handleRepDrop}
                      onClick={() => document.getElementById('case-image-upload')?.click()}
                      className={`relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                        dragActive 
                          ? 'border-amber-500 bg-amber-500/10 scale-[1.01]' 
                          : 'border-slate-800 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-950'
                      }`}
                    >
                      <input
                        type="file"
                        id="case-image-upload"
                        accept="image/*"
                        onChange={handleRepImageChange}
                        className="hidden"
                      />
                      <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2 animate-bounce" />
                      <p className="text-xs font-semibold text-slate-200">
                        여기에 지붕/외벽 시공 사진을 드래그하거나 클릭하여 업로드하세요.
                      </p>
                      <p className="text-[10px] text-slate-500 mt-1 font-mono">
                        PNG, JPG, JPEG, WEBP 형식 (최대 2MB)
                      </p>
                      {imageFileName && (
                        <div className="mt-3 inline-flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-full px-3 py-1 text-[11px] text-amber-400">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{imageFileName}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Preset Options & Instant Live Preview */}
                  <div className="flex flex-col justify-between">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-2">기존 연구소 우수 이미지 프리셋 선택</label>
                      <div className="grid grid-cols-2 gap-2 mb-3">
                        <button
                          type="button"
                          onClick={() => {
                            setNewImageUrl(images.roofLeakageRepair);
                            setImageFileName('지붕 누수 수리 기본 프리셋');
                          }}
                          className={`border rounded-lg overflow-hidden p-1 bg-slate-950/80 transition ${
                            newImageUrl === images.roofLeakageRepair ? 'border-amber-500 scale-[1.03]' : 'border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <img src={images.roofLeakageRepair} alt="Preset 1" className="w-full h-10 object-cover rounded" />
                          <span className="text-[9px] text-slate-400 block mt-1 text-center truncate">지붕 누수 수리</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setNewImageUrl(images.gutterReplacement);
                            setImageFileName('빗물받이 설치 기본 프리셋');
                          }}
                          className={`border rounded-lg overflow-hidden p-1 bg-slate-950/80 transition ${
                            newImageUrl === images.gutterReplacement ? 'border-amber-500 scale-[1.03]' : 'border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <img src={images.gutterReplacement} alt="Preset 2" className="w-full h-10 object-cover rounded" />
                          <span className="text-[9px] text-slate-400 block mt-1 text-center truncate">빗물받이 교체</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setNewImageUrl(images.claddingRenovation);
                            setImageFileName('외벽 판넬 시공 기본 프리셋');
                          }}
                          className={`border rounded-lg overflow-hidden p-1 bg-slate-950/80 transition ${
                            newImageUrl === images.claddingRenovation ? 'border-amber-500 scale-[1.03]' : 'border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <img src={images.claddingRenovation} alt="Preset 3" className="w-full h-10 object-cover rounded" />
                          <span className="text-[9px] text-slate-400 block mt-1 text-center truncate">외벽 시공</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setNewImageUrl(images.metalRoofOverlay);
                            setImageFileName('루프온루프 덧방 기본 프리셋');
                          }}
                          className={`border rounded-lg overflow-hidden p-1 bg-slate-950/80 transition ${
                            newImageUrl === images.metalRoofOverlay ? 'border-amber-500 scale-[1.03]' : 'border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <img src={images.metalRoofOverlay} alt="Preset 4" className="w-full h-10 object-cover rounded" />
                          <span className="text-[9px] text-slate-400 block mt-1 text-center truncate">덧방 루프온루프</span>
                        </button>
                      </div>
                    </div>

                    {/* Image Thumbnail Preview */}
                    <div className="bg-slate-950 rounded-xl p-3 border border-slate-800/80 flex items-center space-x-3">
                      <div className="relative w-16 h-12 rounded overflow-hidden bg-slate-900 flex-shrink-0">
                        {newImageUrl ? (
                          <img src={newImageUrl} alt="Uploaded thumbnail" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-slate-900 text-slate-600 text-xs">사진없음</div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-[10px] text-slate-500 font-mono block">등록 이미지 프리뷰</span>
                        <span className="text-xs text-white font-bold block truncate">
                          {imageFileName ? imageFileName : '기본 지정 지붕 사진'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. Rich Blog Post Editor and Real-Time Preview Area */}
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <label className="block text-xs font-bold text-slate-300 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-amber-500" />
                      기술 블로그 본문 작성 & 실시간 컴파일러
                    </label>

                    {/* Professional Template Select */}
                    <div className="flex items-center space-x-2 w-full sm:w-auto">
                      <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap">블로그 포맷 로드:</span>
                      <select
                        value={blogTemplate}
                        onChange={(e) => loadTemplate(e.target.value)}
                        className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-[11px] text-amber-400 outline-none focus:border-amber-500 max-w-[150px] sm:max-w-[200px]"
                      >
                        <option value="empty">직접 작성하기 (빈 본문)</option>
                        <option value="basic">기본 현장사례 분석형 기사</option>
                        <option value="academic">지붕 공학 기술 논고 양식</option>
                        <option value="troubleshooting">긴급 결함 대응/조치 양식</option>
                      </select>
                    </div>
                  </div>

                  {/* Mode Toggles */}
                  <div className="flex border-b border-slate-800">
                    <button
                      type="button"
                      onClick={() => setEditorTab('write')}
                      className={`px-4 py-2 text-xs font-bold transition flex items-center gap-1.5 border-b-2 ${
                        editorTab === 'write' 
                          ? 'border-amber-500 text-amber-400 bg-slate-950/20' 
                          : 'border-transparent text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>에디터 작성창</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorTab('preview')}
                      className={`px-4 py-2 text-xs font-bold transition flex items-center gap-1.5 border-b-2 ${
                        editorTab === 'preview' 
                          ? 'border-amber-500 text-amber-400 bg-slate-950/20' 
                          : 'border-transparent text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>블로그 기사 미리보기 (실시간 렌더링)</span>
                    </button>
                  </div>

                  {/* Editor Input / Compiled Rendering Preview Tab Content */}
                  <div className="min-h-[220px]">
                    <AnimatePresence mode="wait">
                      {editorTab === 'write' ? (
                        <motion.div
                          key="write"
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -5 }}
                          className="grid grid-cols-1 lg:grid-cols-3 gap-6 align-start"
                        >
                          {/* Left: Interactive Block-Editor Canvas (Col span 2) */}
                          <div className="lg:col-span-2 space-y-4">
                            <div
                              onDragEnter={handleDrag}
                              onDragOver={handleDrag}
                              onDragLeave={handleDrag}
                              onDrop={handleBodyDrop}
                              className={`border-2 rounded-2xl p-6 transition-all ${
                                dragActive 
                                  ? 'border-amber-500 bg-amber-500/10 scale-[1.005]' 
                                  : 'border-slate-800 bg-slate-950/40'
                              }`}
                            >
                              {/* Drag & Drop Instruction Box */}
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 mb-5 gap-3">
                                <div>
                                  <span className="text-amber-400 font-bold text-xs flex items-center gap-1.5">
                                    <Sparkles className="w-4.5 h-4.5 text-amber-500 animate-pulse" />
                                    네이버 블로그형 원시트 기술 블로그 편집기
                                  </span>
                                  <p className="text-[11px] text-slate-400 mt-0.5">
                                    컴퓨터에서 촬영된 공사/하자 사진들을 여기에 직접 **드래그 앤 드롭**하면 자동으로 문단 중간에 무제한 삽입됩니다.
                                  </p>
                                </div>
                                <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-lg text-[10px] text-amber-400 font-mono">
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                                  드래그 업로드 가능
                                </div>
                              </div>

                              {/* Sequential Blocks Render */}
                              <div className="space-y-4 max-h-[550px] overflow-y-auto pr-2 custom-scrollbar">
                                {blogBlocks.map((block, index) => {
                                  if (block.type === 'text') {
                                    return (
                                      <div key={block.id} className="relative group bg-slate-950/90 border border-slate-800/80 rounded-xl p-4 hover:border-slate-700 hover:shadow-lg transition">
                                        <div className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-lg p-1 z-10">
                                          <button
                                            type="button"
                                            disabled={index === 0}
                                            onClick={() => moveBlock(index, 'up')}
                                            className="text-slate-400 hover:text-white disabled:opacity-20 p-1 text-[10px] rounded transition"
                                            title="위로 이동"
                                          >
                                            ▲
                                          </button>
                                          <button
                                            type="button"
                                            disabled={index === blogBlocks.length - 1}
                                            onClick={() => moveBlock(index, 'down')}
                                            className="text-slate-400 hover:text-white disabled:opacity-20 p-1 text-[10px] rounded transition"
                                            title="아래로 이동"
                                          >
                                            ▼
                                          </button>
                                          <button
                                            type="button"
                                            disabled={blogBlocks.length <= 1}
                                            onClick={() => deleteBlock(block.id)}
                                            className="text-red-400 hover:text-red-300 p-1 rounded transition"
                                            title="글상자 삭제"
                                          >
                                            <Trash2 className="w-3.5 h-3.5" />
                                          </button>
                                        </div>
                                        
                                        <span className="text-[10px] text-slate-500 font-mono block mb-1">문단 글쓰기 텍스트 블록 #{index + 1}</span>
                                        <textarea
                                          value={block.content}
                                          onChange={(e) => updateBlockContent(block.id, e.target.value)}
                                          placeholder="이곳에 내용을 입력하세요. (마크다운 지원: # 대제목, ## 소제목, - 리스트, **굵게**)"
                                          rows={4}
                                          className="w-full bg-transparent border-none text-slate-200 text-xs sm:text-sm focus:outline-none resize-y placeholder-slate-700 leading-relaxed font-sans"
                                        />
                                      </div>
                                    );
                                  } else {
                                    return (
                                      <div key={block.id} className="relative group bg-slate-950/90 border border-slate-800/80 rounded-xl p-4 hover:border-slate-700 transition flex flex-col md:flex-row gap-4 items-center">
                                        {/* Image preview area */}
                                        <div className="relative w-full md:w-48 h-32 rounded-lg overflow-hidden bg-slate-900 flex-shrink-0 border border-slate-800">
                                          <img src={block.content} alt="현장 시공 사진" className="w-full h-full object-cover" />
                                          
                                          {block.isRepresentative && (
                                            <div className="absolute top-2 left-2 bg-emerald-500 text-slate-950 font-black text-[9px] px-2 py-0.5 rounded shadow flex items-center gap-1">
                                              <CheckCircle className="w-3 h-3" />
                                              대표 지정됨
                                            </div>
                                          )}
                                        </div>

                                        {/* Controls area */}
                                        <div className="flex-1 flex flex-col justify-between h-full w-full space-y-3">
                                          <div>
                                            <div className="text-xs text-slate-300 font-bold flex items-center gap-1">
                                              <span>🖼️ 첨부 이미지 블록 #{index + 1}</span>
                                            </div>
                                            <p className="text-[10px] text-slate-500 mt-1">
                                              사례 리스트의 메인 썸네일로 활용하고 싶으시면 대표 설정을 활성화해 주세요.
                                            </p>
                                          </div>

                                          <div className="flex flex-wrap gap-2">
                                            <button
                                              type="button"
                                              onClick={() => toggleRepresentative(block.id)}
                                              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition flex items-center gap-1 ${
                                                block.isRepresentative
                                                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                                                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-300'
                                              }`}
                                            >
                                              <CheckCircle className="w-3.5 h-3.5" />
                                              {block.isRepresentative ? '대표 지정 해제 (현재 대표)' : '대표 사진으로 지정'}
                                            </button>
                                            
                                            <button
                                              type="button"
                                              onClick={() => deleteBlock(block.id)}
                                              className="px-3 py-1.5 bg-red-950/40 text-red-400 border border-red-900/30 rounded-lg text-xs font-semibold hover:bg-red-950/80 transition flex items-center gap-1"
                                            >
                                              <Trash2 className="w-3.5 h-3.5" />
                                              <span>삭제</span>
                                            </button>
                                          </div>

                                          <div className="flex gap-1 pt-1">
                                            <button
                                              type="button"
                                              disabled={index === 0}
                                              onClick={() => moveBlock(index, 'up')}
                                              className="bg-slate-900 border border-slate-800 text-slate-400 px-2 py-1 rounded text-[10px] hover:bg-slate-800 disabled:opacity-20 transition"
                                            >
                                              ▲ 위로 이동
                                            </button>
                                            <button
                                              type="button"
                                              disabled={index === blogBlocks.length - 1}
                                              onClick={() => moveBlock(index, 'down')}
                                              className="bg-slate-900 border border-slate-800 text-slate-400 px-2 py-1 rounded text-[10px] hover:bg-slate-800 disabled:opacity-20 transition"
                                            >
                                              ▼ 아래로 이동
                                            </button>
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  }
                                })}
                              </div>

                              {/* Block Appending Buttons Row */}
                              <div className="flex flex-wrap gap-2.5 mt-5 pt-4 border-t border-slate-800/80">
                                <button
                                  type="button"
                                  onClick={addTextBlock}
                                  className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold transition shadow-sm"
                                >
                                  <Plus className="w-3.5 h-3.5 text-amber-400" />
                                  <span>+ 글상자(텍스트) 추가</span>
                                </button>
                                
                                <button
                                  type="button"
                                  onClick={() => document.getElementById('blog-add-photo-block')?.click()}
                                  className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold transition shadow-sm"
                                >
                                  <ImageIcon className="w-3.5 h-3.5 text-amber-400" />
                                  <span>+ 본문 사진 추가 (무제한)</span>
                                </button>
                                <input
                                  type="file"
                                  id="blog-add-photo-block"
                                  accept="image/*"
                                  multiple
                                  onChange={handleBodyImageChange}
                                  className="hidden"
                                />

                                <div className="ml-auto text-[10px] text-slate-500 font-mono self-center">
                                  본문 구성 요소: 총 {blogBlocks.length}개 블록
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Right: SEO Advisor Dashboard (Col span 1) */}
                          <div className="space-y-4">
                            {/* Focus Keyword Set Box */}
                            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
                              <h4 className="text-xs font-bold text-amber-400 flex items-center gap-1.5 mb-3">
                                <Sparkles className="w-4 h-4 text-amber-400" />
                                <span>SEO 포커스 키워드 설정</span>
                              </h4>
                              <p className="text-[10px] text-slate-400 mb-3 leading-relaxed">
                                노출을 원하는 네이버 블로그 핵심 검색어(키워드)를 입력하시면 본문과 태그를 정밀 분석하여 최적화 점수를 실시간 채점합니다.
                              </p>
                              
                              <div className="relative">
                                <input
                                  type="text"
                                  value={focusKeyword}
                                  onChange={(e) => setFocusKeyword(e.target.value)}
                                  placeholder="예: 지붕누수, 빗물받이교체"
                                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-3 pr-8 py-2.5 text-xs text-white focus:border-amber-500 outline-none font-bold"
                                />
                                {focusKeyword && (
                                  <button
                                    type="button"
                                    onClick={() => setFocusKeyword('')}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* SEO Score Gauge Card */}
                            <div className={`border rounded-2xl p-5 shadow-lg transition-all ${
                              seoMetrics.score >= 80 
                                ? 'bg-emerald-950/15 border-emerald-500/30' 
                                : seoMetrics.score >= 50 
                                  ? 'bg-amber-950/15 border-amber-500/30' 
                                  : 'bg-red-950/15 border-red-500/20'
                            }`}>
                              <div className="flex justify-between items-center mb-3">
                                <span className="text-xs font-bold text-slate-300">실시간 SEO 최적화 지수</span>
                                <span className={`text-[10px] font-black px-2 py-0.5 rounded ${
                                  seoMetrics.score >= 80 
                                    ? 'bg-emerald-500/20 text-emerald-400' 
                                    : seoMetrics.score >= 50 
                                      ? 'bg-amber-500/20 text-amber-400' 
                                      : 'bg-red-500/20 text-red-400'
                                }`}>
                                  {seoMetrics.score >= 80 ? '최적화 우수' : seoMetrics.score >= 50 ? '보통' : '최적화 미흡'}
                                </span>
                              </div>
                              
                              {/* Progress bar */}
                              <div className="flex items-end gap-3">
                                <div className="flex-1">
                                  <div className="flex justify-between text-[10px] font-mono text-slate-500 mb-1">
                                    <span>검사 만족도</span>
                                    <span>{seoMetrics.score}%</span>
                                  </div>
                                  <div className="h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-900">
                                    <div 
                                      className={`h-full transition-all duration-500 ${
                                        seoMetrics.score >= 80 
                                          ? 'bg-gradient-to-r from-emerald-500 to-teal-400' 
                                          : seoMetrics.score >= 50 
                                            ? 'bg-gradient-to-r from-amber-500 to-yellow-400' 
                                            : 'bg-gradient-to-r from-red-500 to-rose-400'
                                      }`}
                                      style={{ width: `${seoMetrics.score}%` }}
                                    />
                                  </div>
                                </div>
                                <span className="text-2xl font-black font-mono tracking-tight text-white">{seoMetrics.score}<span className="text-xs text-slate-400 font-light">%</span></span>
                              </div>
                            </div>

                            {/* SEO Checklist Rules */}
                            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3.5">
                              <h4 className="text-xs font-bold text-slate-300 border-b border-slate-800/80 pb-2 flex items-center gap-1.5 justify-between">
                                <span className="flex items-center gap-1">🎯 네이버 상위노출 8대 체크리스트</span>
                                <span className="text-[10px] text-slate-500 font-normal">만족: {Object.values(seoMetrics.checks).filter(Boolean).length}/8</span>
                              </h4>
                              
                              <div className="space-y-2.5 text-xs">
                                {/* Rule 1 */}
                                <div className="flex items-start gap-2">
                                  <CheckCircle className={`w-4 h-4 mt-0.5 flex-shrink-0 transition-colors ${
                                    seoMetrics.checks.titleHasKw ? 'text-emerald-400' : 'text-slate-600'
                                  }`} />
                                  <div>
                                    <p className={`font-semibold ${seoMetrics.checks.titleHasKw ? 'text-slate-200' : 'text-slate-400'}`}>제목 내 키워드 포함</p>
                                    <p className="text-[10px] text-slate-500">포스팅 제목에 키워드 "{focusKeyword}"가 포함되어야 합니다.</p>
                                  </div>
                                </div>

                                {/* Rule 2 */}
                                <div className="flex items-start gap-2">
                                  <CheckCircle className={`w-4 h-4 mt-0.5 flex-shrink-0 transition-colors ${
                                    seoMetrics.checks.bodyKwOk ? 'text-emerald-400' : 'text-slate-600'
                                  }`} />
                                  <div>
                                    <p className={`font-semibold ${seoMetrics.checks.bodyKwOk ? 'text-slate-200' : 'text-slate-400'}`}>
                                      본문 내 키워드 반복 (3회 이상)
                                      <span className="ml-1 text-[10px] bg-slate-900 border border-slate-800 px-1.5 py-0.2 rounded text-amber-400 font-mono">현재 {seoMetrics.checks.bodyKwCount}회</span>
                                    </p>
                                    <p className="text-[10px] text-slate-500">지붕 기술자료로서 신뢰감을 주기 위해 키워드를 최소 3회 사용하세요.</p>
                                  </div>
                                </div>

                                {/* Rule 3 */}
                                <div className="flex items-start gap-2">
                                  <CheckCircle className={`w-4 h-4 mt-0.5 flex-shrink-0 transition-colors ${
                                    seoMetrics.checks.firstParagraphHasKw ? 'text-emerald-400' : 'text-slate-600'
                                  }`} />
                                  <div>
                                    <p className={`font-semibold ${seoMetrics.checks.firstParagraphHasKw ? 'text-slate-200' : 'text-slate-400'}`}>첫 문단에 키워드 배치</p>
                                    <p className="text-[10px] text-slate-500">블로그 첫 단락(서론부) 내에 키워드가 들어가면 크롤러 가산점을 얻습니다.</p>
                                  </div>
                                </div>

                                {/* Rule 4 */}
                                <div className="flex items-start gap-2">
                                  <CheckCircle className={`w-4 h-4 mt-0.5 flex-shrink-0 transition-colors ${
                                    seoMetrics.checks.hasImage ? 'text-emerald-400' : 'text-slate-600'
                                  }`} />
                                  <div>
                                    <p className={`font-semibold ${seoMetrics.checks.hasImage ? 'text-slate-200' : 'text-slate-400'}`}>본문 내 시공 사진 1개 이상</p>
                                    <p className="text-[10px] text-slate-500">체류 시간을 유지하기 위해 실제 시공 전후 사진을 1개 이상 첨부해야 합니다.</p>
                                  </div>
                                </div>

                                {/* Rule 5 */}
                                <div className="flex items-start gap-2">
                                  <CheckCircle className={`w-4 h-4 mt-0.5 flex-shrink-0 transition-colors ${
                                    seoMetrics.checks.hasRepImage ? 'text-emerald-400' : 'text-slate-600'
                                  }`} />
                                  <div>
                                    <p className={`font-semibold ${seoMetrics.checks.hasRepImage ? 'text-slate-200' : 'text-slate-400'}`}>대표(썸네일) 이미지 지정</p>
                                    <p className="text-[10px] text-slate-500">리스트 검색 결과의 썸네일로 활용될 대표 이미지가 설정되어 있습니다.</p>
                                  </div>
                                </div>

                                {/* Rule 6 */}
                                <div className="flex items-start gap-2">
                                  <CheckCircle className={`w-4 h-4 mt-0.5 flex-shrink-0 transition-colors ${
                                    seoMetrics.checks.tagsHasKw ? 'text-emerald-400' : 'text-slate-600'
                                  }`} />
                                  <div>
                                    <p className={`font-semibold ${seoMetrics.checks.tagsHasKw ? 'text-slate-200' : 'text-slate-400'}`}>해시태그 키워드 일치</p>
                                    <p className="text-[10px] text-slate-500">쉼표 구분 해시태그 목록에 키워드 "{focusKeyword}"가 태그 형태로 들어가야 합니다.</p>
                                  </div>
                                </div>

                                {/* Rule 7 */}
                                <div className="flex items-start gap-2">
                                  <CheckCircle className={`w-4 h-4 mt-0.5 flex-shrink-0 transition-colors ${
                                    seoMetrics.checks.lengthOk ? 'text-emerald-400' : 'text-slate-600'
                                  }`} />
                                  <div>
                                    <p className={`font-semibold ${seoMetrics.checks.lengthOk ? 'text-slate-200' : 'text-slate-400'}`}>본문 내용 분량 (300자 이상)</p>
                                    <p className="text-[10px] text-slate-500">정보성 글로서의 품질을 지키기 위해 공백 제외 최소 300글자 작성을 권장합니다.</p>
                                  </div>
                                </div>

                                {/* Rule 8 */}
                                <div className="flex items-start gap-2">
                                  <CheckCircle className={`w-4 h-4 mt-0.5 flex-shrink-0 transition-colors ${
                                    seoMetrics.checks.headingHasKw ? 'text-emerald-400' : 'text-slate-600'
                                  }`} />
                                  <div>
                                    <p className={`font-semibold ${seoMetrics.checks.headingHasKw ? 'text-slate-200' : 'text-slate-400'}`}>소제목(#)에 키워드 매칭</p>
                                    <p className="text-[10px] text-slate-500">문맥 구조화를 위해 소제목(# 대제목 또는 ## 소제목)에 키워드를 배치하십시오.</p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="preview"
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -5 }}
                          className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-5 overflow-y-auto max-h-[480px] space-y-4"
                        >
                          <div className="border-b border-slate-800/60 pb-3 flex items-center justify-between">
                            <span className="text-[10px] text-amber-500 font-bold bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-full font-mono uppercase tracking-wider">
                              Preview Rendered Output (블로그 뷰어)
                            </span>
                            <span className="text-[10px] text-slate-500 font-mono">총 블록 개수: {blogBlocks.length}개</span>
                          </div>
                          
                          <BlogContentRenderer content="" blocks={blogBlocks} />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Submit Buttons */}
                <div className="flex justify-end gap-3 border-t border-slate-800 pt-4 mt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-5 py-2.5 rounded-xl text-xs font-semibold transition"
                  >
                    취소
                  </button>
                  <button
                    type="submit"
                    className="bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 px-6 py-2.5 rounded-xl text-xs font-bold transition shadow-lg shadow-amber-500/10 flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>블로그 시공사례 등록하기</span>
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Detailed filters row - (Moved to bottom) */}


        {/* Loading Spinner */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <RefreshCw className="w-8 h-8 text-amber-400 animate-spin mb-4" />
            <p className="text-sm text-slate-400">데이터를 실시간 동기화 중입니다...</p>
          </div>
        ) : (
          <>
            {viewMode === 'grid' ? (
              /* Grid display */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {displayedCases.map((c) => (
                  <motion.div
                    key={c.id}
                    whileHover={{ y: -8 }}
                    transition={{ duration: 0.3 }}
                    className="bg-slate-900 border border-slate-800/80 rounded-2xl overflow-hidden group shadow-lg flex flex-col justify-between"
                  >
                    {/* Card Image and Hover Overlay */}
                    <div 
                      onClick={() => setActiveDetailCase(c)}
                      className="relative aspect-[4/3] overflow-hidden cursor-pointer"
                    >
                      <img
                        src={c.imageUrl}
                        alt={c.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      
                      {/* Dark gradient mask on bottom of image */}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/10 to-transparent" />

                      {/* Regional & Building Type Tag Pill */}
                      <div className="absolute top-4 left-4 flex gap-1.5 z-10" onClick={(e) => e.stopPropagation()}>
                        <span className="bg-slate-950/80 text-white border border-slate-700/60 backdrop-blur-md px-2.5 py-1 rounded text-[10px] font-bold flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-red-400" /> {c.region}
                        </span>
                        <span className="bg-slate-950/80 text-amber-400 border border-slate-700/60 backdrop-blur-md px-2.5 py-1 rounded text-[10px] font-bold flex items-center gap-1">
                          <Building className="w-3 h-3" /> {c.buildingType}
                        </span>
                      </div>

                      <div className="absolute bottom-4 left-4 z-10" onClick={(e) => e.stopPropagation()}>
                        <span className="bg-blue-600 text-white font-bold text-[10px] px-2 py-0.5 rounded uppercase">
                          {c.workType}
                        </span>
                      </div>
                    </div>

                    {/* Card Content */}
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="text-base font-bold text-white group-hover:text-amber-400 transition-colors duration-200 line-clamp-2 leading-snug">
                          {c.title}
                        </h4>
                        <p className="text-xs text-slate-400 font-light mt-3 line-clamp-3 leading-relaxed">
                          {c.description}
                        </p>
                      </div>

                      {/* Tags row */}
                      <div className="mt-6 pt-4 border-t border-slate-800/80">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex flex-wrap gap-1">
                            {c.tags.map((tag) => (
                              <button
                                key={tag}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedHashtag(tag);
                                  if (setSelectedFilterFromService) {
                                    setSelectedFilterFromService('');
                                  }
                                }}
                                className="text-[10px] text-slate-400 bg-slate-950/60 hover:text-amber-300 hover:bg-slate-950 px-2 py-0.5 rounded font-mono transition"
                              >
                                {tag}
                              </button>
                            ))}
                          </div>

                          {isAdmin && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteCase(c.id, c.title);
                              }}
                              className="text-[10px] text-red-400 bg-red-950/20 hover:bg-red-950/60 hover:text-red-300 border border-red-900/20 px-2 py-1 rounded transition flex items-center gap-1 cursor-pointer"
                              title="사례 삭제"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>삭제</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              /* Feed View: All cases fully expanded as beautiful, readable blog posts */
              <div className="space-y-12 max-w-4xl mx-auto">
                {displayedCases.map((c) => (
                  <motion.article
                    key={c.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl"
                  >
                    {/* Header Image of the Expanded Blog */}
                    <div className="relative h-64 sm:h-80 w-full">
                      <img
                        src={c.imageUrl}
                        alt={c.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/10 to-transparent" />
                      
                      <div className="absolute bottom-6 left-6 right-6">
                        <div className="flex flex-wrap gap-2 mb-2">
                          <span className="bg-amber-400 text-slate-950 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                            {c.workType} · {c.buildingType}
                          </span>
                          <span className="bg-slate-950/80 text-white border border-slate-800 px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-red-400" /> {c.region}권
                          </span>
                        </div>
                        <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
                          {c.title}
                        </h3>
                        <p className="text-xs text-slate-400 mt-1 font-mono">게시일: {c.createdAt}</p>
                      </div>
                    </div>

                    {/* Blog Content Renderer */}
                    <div className="p-6 sm:p-8 space-y-6">
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-amber-400 border-b border-slate-800 pb-2 flex items-center gap-2">
                          <BookOpen className="w-4 h-4 text-amber-500" />
                          시공 및 조치 상세 보고서 (기술 블로그)
                        </h4>
                        <BlogContentRenderer content={c.description} blocks={c.blocks} />
                      </div>

                      <div className="space-y-2 border-t border-slate-800/60 pt-6">
                        <span className="text-[10px] text-slate-500 font-mono block">TAGS</span>
                        <div className="flex flex-wrap gap-1.5">
                          {c.tags.map(tag => (
                            <span key={tag} className="text-xs bg-slate-950 px-2.5 py-1 rounded font-mono text-slate-400 border border-slate-900">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Consultation action */}
                      <div className="bg-[#0A1221] border border-slate-800/80 rounded-xl p-5 mt-8 flex flex-col sm:flex-row gap-4 sm:items-center justify-between">
                        <div>
                          <h5 className="text-xs font-bold text-slate-200">이 시공 사례와 동일한 결함 및 증상이 있으신가요?</h5>
                          <p className="text-[11px] text-slate-400 font-light mt-1">
                            동일 조건 현장 사진을 첨부하여 문의하시면 즉시 무료로 비대면 도면 분석 및 해법을 설계해 드립니다.
                          </p>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          {isAdmin && (
                            <button
                              onClick={() => handleDeleteCase(c.id, c.title)}
                              className="flex items-center justify-center space-x-1.5 bg-red-950/40 hover:bg-red-900/60 text-red-400 border border-red-900/30 px-4 py-2.5 rounded-xl text-xs font-bold transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>사례 삭제</span>
                            </button>
                          )}
                          <button
                            onClick={() => {
                              onQuoteClick({
                                region: c.region,
                                buildingType: c.buildingType,
                                inquiryType: c.workType === '누수보수' ? '지붕 누수' : c.workType === '물받이' ? '빗물받이 문제' : '기타',
                                symptoms: `[${c.title}] 사례 블로그 글을 상세히 확인하고 문의드립니다.\n유사한 시공 사양과 견적으로 분석 부탁드립니다.`
                              });
                            }}
                            className="flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-md whitespace-nowrap"
                          >
                            <span>동일조건 간편 상담</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}

            {/* Empty filter message */}
            {filteredCases.length === 0 && (
              <div className="text-center bg-slate-900 border border-slate-800 rounded-2xl py-16 px-4">
                <p className="text-slate-400 text-sm">해당 조건에 부합하는 시공사례가 존재하지 않습니다.</p>
                <button
                  onClick={resetFilters}
                  className="mt-4 bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-lg text-xs font-semibold transition"
                >
                  전체보기로 복원
                </button>
              </div>
            )}
          </>
        )}

        {/* Detailed filters row - (Placed at the bottom of the content) */}
        {!limit && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mt-12 mb-4 shadow-md">
            <h3 className="text-xs text-amber-400 font-mono tracking-widest font-bold mb-4 flex items-center gap-1.5 uppercase">
              <Filter className="w-3.5 h-3.5" /> 시공 사례 상세 다중 필터링
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              {/* Work Type Filter */}
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">공사 유형</label>
                <select
                  value={selectedWorkType}
                  onChange={(e) => setSelectedWorkType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:border-amber-500 outline-none"
                >
                  <option value="all">전체 공사유형 ({cases.length})</option>
                  {workTypes.map(w => (
                    <option key={w} value={w}>{w}</option>
                  ))}
                </select>
              </div>

              {/* Building Type Filter */}
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">건물 유형</label>
                <select
                  value={selectedBuildingType}
                  onChange={(e) => setSelectedBuildingType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:border-amber-500 outline-none"
                >
                  <option value="all">전체 건물유형 ({cases.length})</option>
                  {buildingTypes.map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              {/* Region Filter */}
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">지역권</label>
                <select
                  value={selectedRegion}
                  onChange={(e) => setSelectedRegion(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:border-amber-500 outline-none"
                >
                  <option value="all">전체 지역권 ({cases.length})</option>
                  {regions.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>

              {/* Status Filter */}
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">현장 상태 (원인)</label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:border-amber-500 outline-none"
                >
                  <option value="all">전체 상태/결함 ({cases.length})</option>
                  {statuses.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Keyword Search and Sorting Row */}
            <div className="flex flex-col sm:flex-row gap-4 items-center">
              <div className="relative w-full sm:flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="공사 내용, 건물명 또는 상세 태그 검색..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-xs text-white outline-none focus:border-amber-500"
                />
              </div>
              
              <div className="w-full sm:w-48 flex-shrink-0">
                <select
                  value={sortType}
                  onChange={(e) => setSortType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:border-amber-500 outline-none cursor-pointer font-semibold"
                >
                  <option value="latest">최신 등록순</option>
                  <option value="oldest">과거 등록순</option>
                  <option value="titleAsc">제목 가나다순</option>
                  <option value="titleDesc">제목 역순</option>
                </select>
              </div>
            </div>

            {/* Hot Hashtags */}
            <div className="mt-4 border-t border-slate-800/80 pt-4">
              <span className="text-[10px] text-slate-400 font-semibold block mb-2 uppercase font-mono tracking-wider flex items-center gap-1">
                <Tag className="w-3 h-3 text-amber-500" /> 해시태그 즉시 검색 필터
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setSelectedHashtag('all')}
                  className={`px-2 py-1 rounded text-[11px] border font-mono transition-colors ${
                    selectedHashtag === 'all'
                      ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold'
                      : 'bg-slate-950 hover:bg-slate-800 text-slate-300 border-slate-800'
                  }`}
                >
                  #전체태그
                </button>
                {allHashtags.map(tag => (
                  <button
                    key={tag}
                    onClick={() => setSelectedHashtag(tag)}
                    className={`px-2 py-1 rounded text-[11px] border font-mono transition-colors ${
                      selectedHashtag === tag
                        ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold'
                        : 'bg-slate-950 hover:bg-slate-800 text-slate-300 border-slate-800'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Case detail dialog / modal */}
        <AnimatePresence>
          {activeDetailCase && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="bg-[#0E1A2D] border border-slate-800 w-full max-w-3xl rounded-2xl overflow-hidden shadow-2xl text-slate-100 flex flex-col"
              >
                {/* Header image */}
                <div className="relative h-64 sm:h-80 w-full">
                  <img
                    src={activeDetailCase.imageUrl}
                    alt={activeDetailCase.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E1A2D] to-transparent" />
                  
                  {/* Close button */}
                  <button
                    onClick={() => setActiveDetailCase(null)}
                    className="absolute top-4 right-4 bg-slate-950/80 hover:bg-slate-950 text-white p-2 rounded-full border border-slate-800 transition"
                  >
                    <X className="w-5 h-5" />
                  </button>

                  <div className="absolute bottom-4 left-6 right-6">
                    <span className="bg-amber-400 text-slate-950 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                      {activeDetailCase.workType} · {activeDetailCase.buildingType}
                    </span>
                    <h3 className="text-lg sm:text-xl font-extrabold text-white mt-2 leading-snug">
                      {activeDetailCase.title}
                    </h3>
                  </div>
                </div>

                {/* Content body */}
                <div className="p-6 sm:p-8 space-y-6 max-h-[50vh] overflow-y-auto">
                  <div className="flex flex-wrap gap-4 text-xs text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-amber-500" />
                      <span>위치: <strong>{activeDetailCase.region}권</strong></span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle className="w-4 h-4 text-emerald-500" />
                      <span>원인: <strong>{activeDetailCase.status}</strong></span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Eye className="w-4 h-4 text-blue-400" />
                      <span>유형: <strong>{activeDetailCase.buildingType}</strong></span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-amber-400 border-b border-slate-800 pb-2 flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-amber-500" />
                      시공 및 조치 상세 보고서 (기술 블로그)
                    </h4>
                    <BlogContentRenderer content={activeDetailCase.description} blocks={activeDetailCase.blocks} />
                  </div>

                  <div className="space-y-2">
                    <span className="text-[10px] text-slate-500 font-mono block">TAGS</span>
                    <div className="flex flex-wrap gap-1.5">
                      {activeDetailCase.tags.map(tag => (
                        <span key={tag} className="text-xs bg-slate-950 px-2.5 py-1 rounded font-mono text-slate-400 border border-slate-900">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* CTA actions on bottom */}
                <div className="bg-[#0A1221] border-t border-slate-800/80 p-6 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
                  <div className="text-xs text-slate-400 font-light">
                    유사한 문제로 누수나 하자가 진행 중이신가요?
                  </div>
                  <button
                    onClick={() => {
                      onQuoteClick({
                        region: activeDetailCase.region,
                        buildingType: activeDetailCase.buildingType,
                        inquiryType: activeDetailCase.workType === '누수보수' ? '지붕 누수' : activeDetailCase.workType === '물받이' ? '빗물받이 문제' : '기타',
                        symptoms: `${activeDetailCase.title} 사례를 보고 문의합니다.\n비슷한 공사 비용 및 방향을 검토해주시기 바랍니다.`
                      });
                      setActiveDetailCase(null);
                    }}
                    className="flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-5 py-3 rounded-xl text-xs font-bold shadow-lg shadow-indigo-950/50"
                  >
                    <span>유사 조건 간편 상담 신청</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
