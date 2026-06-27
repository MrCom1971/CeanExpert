import React, { useState, useEffect } from 'react';
import { db, auth, OperationType, handleFirestoreError } from '../firebase';
import { collection, addDoc, getDocs, deleteDoc, doc, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { images } from '../assets/images';
import { 
  Camera, Plus, Image as ImageIcon, Trash2, X, Filter, 
  Search, Calendar, Eye, FileText, Check, UploadCloud, AlertCircle 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface GalleryItem {
  id: string;
  title: string;
  category: string;
  description: string;
  imageUrl: string;
  createdAt: any;
  authorName?: string;
}

export default function Gallery({ isAdmin }: { isAdmin: boolean }) {
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('전체');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);

  // Add Item states
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('지붕방수');
  const [newDescription, setNewDescription] = useState('');
  const [imageInputMethod, setImageInputMethod] = useState<'upload' | 'preset'>('upload');
  const [uploadedBase64, setUploadedBase64] = useState<string>('');
  const [selectedPresetKey, setSelectedPresetKey] = useState<string>('roofLeakageRepair');
  const [dragOver, setDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string>('');

  const categories = [
    '지붕방수',
    '물받이',
    '덧방공사',
    '판넬보수',
    '외벽공사',
    '기타'
  ];

  const presetImagesList = [
    { key: 'roofLeakageRepair', label: '지붕 누수 보수공사', url: images.roofLeakageRepair },
    { key: 'claddingRenovation', label: '외벽 리모델링', url: images.claddingRenovation },
    { key: 'gutterReplacement', label: '빗물받이 교체공사', url: images.gutterReplacement },
    { key: 'metalRoofOverlay', label: '칼라강판 덧방공사', url: images.metalRoofOverlay },
    { key: 'reconstructedRoof', label: '지붕판넬 보수교체', url: images.reconstructedRoof },
    { key: 'roofInspection', label: '열화상 정밀 진단', url: images.roofInspection },
  ];

  const DEFAULT_GALLERY: GalleryItem[] = [
    {
      id: 'preset-1',
      title: '시화공단 화학공장 노후 지붕 방수 보수',
      category: '지붕방수',
      description: '기존 우레탄 방수층 박리 부위를 전면 그라인딩 제거 후 고탄성 친환경 방수재로 볼트 홀 및 이음새 정밀 보강 시공하였습니다.',
      imageUrl: images.roofLeakageRepair,
      createdAt: '2026-05-15',
    },
    {
      id: 'preset-2',
      title: '반월공단 금속 가공 창고 외벽 리모델링',
      category: '외벽공사',
      description: '기존 노후 샌드위치 판넬 외벽에 고강도 외장 메탈패널 및 코킹 씰링을 덧씌우는 외벽 리모델링을 설계 시공하였습니다.',
      imageUrl: images.claddingRenovation,
      createdAt: '2026-05-28',
    },
    {
      id: 'preset-3',
      title: '화성 바이오밸리 제약공장 빗물받이 및 선홈통 전면 교체',
      category: '물받이',
      description: '집중호우 시 배수 용량 부족으로 넘치던 PVC 물받이를 내식성이 우수한 알루미늄 대용량 물받이 및 드레인으로 전면 개량 시공하였습니다.',
      imageUrl: images.gutterReplacement,
      createdAt: '2026-06-02',
    },
    {
      id: 'preset-4',
      title: '시화공단 도금공장 노후 칼라강판 루프온루프 덧방공사',
      category: '덧방공사',
      description: '지붕 철거 없이 즉시 단열재 보강 후 고내식성 갈바륨 골강판을 이중 덧씌우는 하이브리드 공법을 적용하여 가동 중단 없이 완공하였습니다.',
      imageUrl: images.metalRoofOverlay,
      createdAt: '2026-06-10',
    },
    {
      id: 'preset-5',
      title: '남동공단 조립식 창고 파손 지붕판넬 교체 보수',
      category: '판넬보수',
      description: '겨울철 눈 하중으로 국부 함몰 및 변형이 온 유리에스판넬 지붕재를 부분 철거 후 신형 내화 우레탄 지붕 판넬로 안전하게 맞춤 교체하였습니다.',
      imageUrl: images.reconstructedRoof,
      createdAt: '2026-06-18',
    },
    {
      id: 'preset-6',
      title: '화성 마도면 식품제조공장 기밀 열화상 지붕 정밀 진단',
      category: '기타',
      description: '눈에 보이지 않는 미세한 미세 균열 및 흡습 부위를 열화상 카메라와 드론 촬영 기술을 융합하여 기밀 진단 및 지도화 작업을 진행했습니다.',
      imageUrl: images.roofInspection,
      createdAt: '2026-06-25',
    }
  ];

  const loadGallery = async () => {
    setLoading(true);
    const path = 'gallery';
    try {
      const q = query(collection(db, path), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      const fetched: GalleryItem[] = [];
      querySnapshot.forEach((doc) => {
        const d = doc.data();
        fetched.push({
          id: doc.id,
          title: d.title || '',
          category: d.category || '지붕방수',
          description: d.description || '',
          imageUrl: d.imageUrl || '',
          createdAt: d.createdAt ? (d.createdAt.seconds ? new Date(d.createdAt.seconds * 1000).toLocaleDateString() : d.createdAt) : '',
          authorName: d.authorName || '연구소'
        });
      });

      // Combine preset items and user uploaded items
      if (fetched.length === 0) {
        setGalleryItems(DEFAULT_GALLERY);
      } else {
        // Put uploaded ones first, then presets to keep the gallery looking rich and beautiful
        setGalleryItems([...fetched, ...DEFAULT_GALLERY]);
      }
    } catch (error) {
      console.warn("Could not load from Firestore, using mock fallback: ", error);
      setGalleryItems(DEFAULT_GALLERY);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGallery();
  }, []);

  // Image resizing to base64 using canvas
  const processImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('이미지 파일만 업로드할 수 있습니다.');
      return;
    }

    setUploadProgress('이미지 최적화 중...');
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 800;
        const MAX_HEIGHT = 600;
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
          const compressed = canvas.toDataURL('image/jpeg', 0.8);
          setUploadedBase64(compressed);
          setUploadProgress('최적화 완료!');
        }
      };
      img.src = e.target?.result as string;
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
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processImageFile(e.target.files[0]);
    }
  };

  const handleAddGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalImageUrl = imageInputMethod === 'upload' ? uploadedBase64 : presetImagesList.find(p => p.key === selectedPresetKey)?.url;

    if (!finalImageUrl) {
      alert('시공 이미지를 업로드하거나 권장 시공 이미지를 선택해 주세요.');
      return;
    }

    const path = 'gallery';
    try {
      const payload = {
        title: newTitle,
        category: newCategory,
        description: newDescription,
        imageUrl: finalImageUrl,
        authorName: auth.currentUser ? '빌드월드 관리자' : '방문자',
        createdAt: serverTimestamp()
      };
      await addDoc(collection(db, path), payload);
      setShowAddForm(false);
      setNewTitle('');
      setNewDescription('');
      setUploadedBase64('');
      setUploadProgress('');
      loadGallery();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const handleDeleteItem = async (itemId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (itemId.startsWith('preset-')) {
      alert('기본 추천 포트폴리오 이미지는 삭제할 수 없습니다.');
      return;
    }

    if (!confirm('해당 시공 갤러리 이미지를 정말 삭제하시겠습니까?')) {
      return;
    }

    const path = `gallery/${itemId}`;
    try {
      await deleteDoc(doc(db, 'gallery', itemId));
      if (activeItem?.id === itemId) {
        setActiveItem(null);
      }
      loadGallery();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const filteredItems = galleryItems.filter(item => {
    const matchesCat = selectedCategory === '전체' || item.category === selectedCategory;
    const matchesSearch = searchQuery.trim() === '' ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <section className="bg-slate-50 min-h-screen py-16 text-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Banner header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6 border-b border-slate-200 pb-8">
          <div>
            <span className="text-xs bg-amber-500/10 text-amber-700 border border-amber-500/20 px-3 py-1 rounded-full font-bold font-mono">
              BUILDWORLD CONSTRUCTION PORTFOLIO
            </span>
            <h2 className="text-3xl font-black tracking-tight text-slate-900 mt-3 flex items-center gap-2">
              <Camera className="w-7 h-7 text-amber-600" /> 시공현장 갤러리
            </h2>
            <p className="text-sm text-slate-600 mt-2 font-medium max-w-2xl">
              빌드월드가 시공하고 있는 생생한 전국의 공장·창고 현장 사진 앨범입니다. 직접 시공 사례를 앨범 형식으로 편리하게 등록하고 둘러보실 수 있습니다.
            </p>
          </div>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center space-x-2 bg-amber-600 hover:bg-amber-500 text-white px-5 py-3 rounded-xl text-sm font-bold transition shadow-md shadow-amber-900/10 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>시공 이미지 등록</span>
          </button>
        </div>

        {/* Gallery register form */}
        <AnimatePresence>
          {showAddForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 mb-12 shadow-lg overflow-hidden"
            >
              <h3 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-2 border-b border-slate-100 pb-3">
                <Camera className="w-5 h-5 text-amber-600" /> 시공현장 사진 등록
              </h3>
              <form onSubmit={handleAddGalleryItem} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left fields */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">시공 명칭 / 제목</label>
                      <input
                        type="text"
                        required
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="예: 시화공단 철강제조공장 빗물받이 및 볼트방수"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-900 focus:border-amber-500 focus:bg-white outline-none transition"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">시공 분류</label>
                      <select
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-900 focus:border-amber-500 focus:bg-white outline-none transition"
                      >
                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">현장 공법 및 설명</label>
                      <textarea
                        required
                        value={newDescription}
                        onChange={(e) => setNewDescription(e.target.value)}
                        placeholder="시공 현장의 자재 정보, 문제 원인, 그리고 해결 방안에 대해 간단히 입력해 주세요."
                        rows={4}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-900 focus:border-amber-500 focus:bg-white outline-none resize-none transition"
                      />
                    </div>
                  </div>

                  {/* Right Image upload block */}
                  <div className="flex flex-col space-y-4">
                    <div>
                      <span className="block text-xs font-bold text-slate-700 mb-2">이미지 등록 방식</span>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setImageInputMethod('upload')}
                          className={`py-2 rounded-xl text-xs font-bold border transition ${
                            imageInputMethod === 'upload'
                              ? 'bg-amber-600 border-amber-600 text-white shadow-sm'
                              : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-600'
                          }`}
                        >
                          내 사진 직접 업로드
                        </button>
                        <button
                          type="button"
                          onClick={() => setImageInputMethod('preset')}
                          className={`py-2 rounded-xl text-xs font-bold border transition ${
                            imageInputMethod === 'preset'
                              ? 'bg-amber-600 border-amber-600 text-white shadow-sm'
                              : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-600'
                          }`}
                        >
                          추천 포트폴리오 이미지 선택
                        </button>
                      </div>
                    </div>

                    {imageInputMethod === 'upload' ? (
                      <div
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`flex-1 min-h-[160px] border-2 border-dashed rounded-2xl flex flex-col items-center justify-center p-6 text-center cursor-pointer transition ${
                          dragOver ? 'border-amber-500 bg-amber-50/50' : 'border-slate-200 hover:border-slate-300 bg-slate-50'
                        }`}
                        onClick={() => document.getElementById('gallery-file-input')?.click()}
                      >
                        <input
                          id="gallery-file-input"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleFileChange}
                        />
                        {uploadedBase64 ? (
                          <div className="relative w-full h-full max-h-[160px] flex flex-col items-center justify-center">
                            <img
                              src={uploadedBase64}
                              alt="Uploaded preview"
                              className="max-h-[110px] rounded-lg shadow-sm object-cover border border-slate-200"
                            />
                            <span className="text-[10px] text-green-600 font-bold mt-2 flex items-center gap-1">
                              <Check className="w-3.5 h-3.5" /> 시공 사진 최적화 준비 완료!
                            </span>
                          </div>
                        ) : (
                          <>
                            <UploadCloud className="w-10 h-10 text-slate-400 mb-2" />
                            <p className="text-xs text-slate-700 font-bold">마우스로 사진 파일을 드래그하여 놓으시거나</p>
                            <p className="text-[11px] text-slate-400 mt-1">이 영역을 클릭하여 시공 사진을 등록하세요.</p>
                            {uploadProgress && (
                              <p className="text-[10px] text-amber-600 font-semibold mt-2">{uploadProgress}</p>
                            )}
                          </>
                        )}
                      </div>
                    ) : (
                      <div className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl p-4 overflow-y-auto max-h-[180px] grid grid-cols-2 gap-2">
                        {presetImagesList.map(preset => (
                          <button
                            key={preset.key}
                            type="button"
                            onClick={() => setSelectedPresetKey(preset.key)}
                            className={`flex flex-col items-center p-2 rounded-xl border text-center transition ${
                              selectedPresetKey === preset.key
                                ? 'bg-amber-50 border-amber-400 text-amber-700 shadow-sm'
                                : 'bg-white border-slate-100 hover:bg-slate-50 text-slate-600'
                            }`}
                          >
                            <img
                              src={preset.url}
                              alt={preset.label}
                              className="w-full h-12 rounded object-cover mb-1 border border-slate-100"
                            />
                            <span className="text-[9px] font-bold leading-tight line-clamp-1">{preset.label}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm(false);
                      setUploadedBase64('');
                    }}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-5 py-2.5 rounded-xl text-xs font-bold transition"
                  >
                    취소
                  </button>
                  <button
                    type="submit"
                    className="bg-amber-600 hover:bg-amber-500 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition shadow-sm"
                  >
                    갤러리 등록 완료
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Filter and search bar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">
          {/* Categories Horizontal Pills */}
          <div className="flex flex-wrap gap-1.5 self-start md:self-auto w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
            <button
              onClick={() => setSelectedCategory('전체')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition shrink-0 cursor-pointer ${
                selectedCategory === '전체'
                  ? 'bg-slate-900 text-white shadow-sm font-extrabold'
                  : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200'
              }`}
            >
              전체 보기
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-amber-600 text-white shadow-sm font-extrabold'
                    : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Input Box */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="앨범 제목 및 설명 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 outline-none focus:border-amber-500 transition shadow-sm"
            />
          </div>
        </div>

        {/* Album-style grid view */}
        {loading ? (
          <div className="flex flex-col justify-center items-center py-24">
            <div className="w-8 h-8 border-3 border-amber-600 border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-xs text-slate-500 font-semibold">시공 사진첩을 불러오는 중입니다...</p>
          </div>
        ) : (
          <div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredItems.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.4) }}
                  className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md group flex flex-col justify-between cursor-pointer"
                  onClick={() => setActiveItem(item)}
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3.5 left-3.5 flex gap-1.5">
                      <span className="text-[10px] font-bold bg-slate-900/80 backdrop-blur-md text-white px-2.5 py-1 rounded-md">
                        {item.category}
                      </span>
                    </div>
                    {/* Hover eye icon */}
                    <div className="absolute inset-0 bg-slate-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <div className="bg-white/90 p-3 rounded-full text-slate-900 shadow shadow-slate-950/20 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                        <Eye className="w-5 h-5 text-amber-700" />
                      </div>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 line-clamp-1 group-hover:text-amber-700 transition-colors leading-snug">
                        {item.title}
                      </h4>
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mt-2 font-medium">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 mt-4 pt-3 text-[10px] text-slate-400 font-mono">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        <span>{item.createdAt || '연구소 검수'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-500 font-sans font-semibold">
                          {item.authorName || '빌드월드'}
                        </span>
                        {isAdmin && (
                          <button
                            onClick={(e) => handleDeleteItem(item.id, e)}
                            className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 transition cursor-pointer"
                            title="사진 삭제"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {filteredItems.length === 0 && (
              <div className="text-center bg-white border border-slate-200 rounded-2xl py-16 px-4 shadow-sm">
                <p className="text-slate-500 text-sm font-medium">해당 분류나 검색어와 일치하는 시공 갤러리 이미지가 없습니다.</p>
              </div>
            )}
          </div>
        )}

        {/* Lightbox Overlay Detail Modal */}
        <AnimatePresence>
          {activeItem && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="bg-white w-full max-w-3xl rounded-3xl overflow-hidden shadow-2xl text-slate-800 flex flex-col max-h-[90vh]"
              >
                {/* Header */}
                <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                  <div className="flex items-center space-x-2.5">
                    <span className="bg-amber-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-md">
                      {activeItem.category}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      등록일: {activeItem.createdAt || '검수 완료'}
                    </span>
                  </div>
                  <button
                    onClick={() => setActiveItem(null)}
                    className="bg-white hover:bg-slate-100 text-slate-500 p-2 rounded-full border border-slate-200 transition shadow-sm cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Content */}
                <div className="overflow-y-auto flex-1">
                  <div className="aspect-[16/10] bg-slate-950 w-full overflow-hidden flex items-center justify-center">
                    <img
                      src={activeItem.imageUrl}
                      alt={activeItem.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="p-6 md:p-8 space-y-4">
                    <h3 className="text-lg md:text-xl font-black text-slate-900 leading-snug">
                      {activeItem.title}
                    </h3>

                    <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-xl">
                      <span className="text-[10px] font-bold text-amber-800 uppercase block tracking-wider font-mono mb-1">
                        CONSTRUCTION METHOD DETAILS
                      </span>
                      <p className="text-xs md:text-sm text-slate-700 font-medium leading-relaxed">
                        {activeItem.description}
                      </p>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-1">
                      <div className="flex justify-between items-center text-[11px] text-slate-500">
                        <span className="font-bold">시공 책임 브랜드</span>
                        <span className="font-semibold text-slate-800">빌드월드 전문 외장 엔지니어링 연구소</span>
                      </div>
                      <div className="flex justify-between items-center text-[11px] text-slate-500 border-t border-slate-200 pt-1.5 mt-1.5">
                        <span className="font-bold">현장 점검 관리자</span>
                        <span className="font-semibold text-slate-800">{activeItem.authorName || '빌드월드 연구원'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer action */}
                <div className="bg-slate-50 border-t border-slate-100 p-4 flex justify-end">
                  <button
                    onClick={() => setActiveItem(null)}
                    className="bg-slate-800 hover:bg-slate-700 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
                  >
                    사진첩 목록으로 돌아가기
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </section>
  );
}
