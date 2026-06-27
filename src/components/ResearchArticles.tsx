import React, { useState, useEffect } from 'react';
import { Article } from '../types';
import { INITIAL_ARTICLES } from '../data/mockData';
import { db, auth, OperationType, handleFirestoreError } from '../firebase';
import { collection, addDoc, getDocs, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { BookOpen, Search, Filter, Calendar, Award, CheckCircle, ChevronRight, X, AlertTriangle, Plus, Landmark } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function ResearchArticles() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeArticle, setActiveArticle] = useState<Article | null>(null);

  // Categories
  const categories = [
    '누수 원인 가이드',
    '지붕 보수 방법 비교',
    '물받이·드레인 관리',
    '판넬 규격·자재 정보',
    '외벽 리모델링 정보',
    '공장 유지보수 체크포인트',
    '현장 사례 해설'
  ];

  // Admin / Add article states
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('누수 원인 가이드');
  const [newSummary, setNewSummary] = useState('');
  const [newContent, setNewContent] = useState('');

  const loadArticles = async () => {
    setLoading(true);
    const path = 'articles';
    try {
      const q = query(collection(db, path), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      const fetched: Article[] = [];
      querySnapshot.forEach((doc) => {
        const d = doc.data();
        fetched.push({
          id: doc.id,
          title: d.title,
          category: d.category,
          summary: d.summary,
          content: d.content,
          createdAt: d.createdAt ? (d.createdAt.seconds ? new Date(d.createdAt.seconds * 1000).toLocaleDateString() : d.createdAt) : ''
        });
      });

      if (fetched.length === 0) {
        setArticles(INITIAL_ARTICLES);
      } else {
        setArticles(fetched);
      }
    } catch (error) {
      console.warn("Could not load from Firestore, using mock fallback: ", error);
      setArticles(INITIAL_ARTICLES);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadArticles();
  }, []);

  const handleAddArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) {
      alert('관리자 로그인이 필요한 기능입니다.');
      return;
    }

    const path = 'articles';
    try {
      const payload = {
        title: newTitle,
        category: newCategory,
        summary: newSummary,
        content: newContent,
        createdAt: serverTimestamp()
      };
      await addDoc(collection(db, path), payload);
      setShowAddForm(false);
      setNewTitle('');
      setNewSummary('');
      setNewContent('');
      loadArticles();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const filteredArticles = articles.filter(art => {
    const matchesCat = selectedCategory === 'all' || art.category === selectedCategory;
    const matchesSearch = searchQuery.trim() === '' ||
      art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <section className="bg-[#0B1528] text-slate-100 min-h-screen py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Banner header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
          <div>
            <span className="text-xs bg-amber-400/10 text-amber-400 border border-amber-400/20 px-3 py-1 rounded-full font-mono">
              BUILDWORLD KNOWLEDGE LAB
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mt-3">
              지붕외장 정보연구소
            </h2>
            <p className="text-sm text-slate-400 mt-1 font-light max-w-2xl">
              단순 광고성 홍보가 아닌 실제 현장에서 구르고 깨지며 기록한 지붕 보수 공정 및 방수 엔지니어링 지식들을 투명하게 공유합니다.
            </p>
          </div>

          <div className="flex gap-2">
            {auth.currentUser && (
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="flex items-center space-x-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2.5 rounded-lg text-xs font-bold transition shadow-md shadow-amber-500/10"
              >
                <Plus className="w-4 h-4" />
                <span>기술 칼럼 작성</span>
              </button>
            )}
          </div>
        </div>

        {/* Column write form */}
        <AnimatePresence>
          {showAddForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-8 shadow-2xl"
            >
              <h3 className="text-base font-bold text-amber-400 mb-4 flex items-center gap-2">
                <Plus className="w-4 h-4" /> 기술 칼럼 신규 작성 (관리자 권한)
              </h3>
              <form onSubmit={handleAddArticle} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs text-slate-400 mb-1">칼럼 제목</label>
                    <input
                      type="text"
                      required
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="예: 지붕 볼트 캡의 유효수명과 교체 주기"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:border-amber-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">카테고리</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:border-amber-500 outline-none"
                    >
                      {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">요약 설명</label>
                  <input
                    type="text"
                    required
                    value={newSummary}
                    onChange={(e) => setNewSummary(e.target.value)}
                    placeholder="검색 리스트에 보일 2-3줄 요약을 적어주세요."
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:border-amber-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">본문 내용 (마크다운 지원)</label>
                  <textarea
                    required
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    placeholder="하자 발생 배경, 공학적 문제 분석, 그리고 권장 공법에 대해 아주 상세하게 작성해주세요."
                    rows={8}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:border-amber-500 outline-none resize-none"
                  />
                </div>
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-lg text-xs font-semibold"
                  >
                    취소
                  </button>
                  <button
                    type="submit"
                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2 rounded-lg text-xs font-bold"
                  >
                    칼럼 등록
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Filter and search row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          {/* Categories Sidebar */}
          <div className="lg:col-span-3 space-y-2">
            <span className="text-[10px] text-slate-400 font-bold font-mono tracking-wider block mb-3 uppercase flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5" /> 칼럼 카테고리
            </span>
            <button
              onClick={() => setSelectedCategory('all')}
              className={`w-full text-left px-4 py-3 rounded-xl text-xs font-semibold transition ${
                selectedCategory === 'all'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-md'
                  : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800/80'
              }`}
            >
              전체 칼럼 보기
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`w-full text-left px-4 py-3 rounded-xl text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-md'
                    : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800/80'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search bar & list */}
          <div className="lg:col-span-9 space-y-6">
            
            {/* Search inputs */}
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4.5 h-4.5" />
              <input
                type="text"
                placeholder="칼럼 제목, 키워드, 내용 등 자유롭게 입력..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-2xl pl-11 pr-4 py-3.5 text-xs text-slate-100 outline-none focus:border-amber-500 transition"
              />
            </div>

            {loading ? (
              <div className="flex justify-center items-center py-20">
                <div className="w-6 h-6 border-2 border-amber-400 border-t-transparent rounded-full animate-spin mr-3" />
                <p className="text-xs text-slate-400">학술 칼럼 자료를 로드 중입니다...</p>
              </div>
            ) : (
              <div className="space-y-6">
                {filteredArticles.map(art => (
                  <motion.div
                    key={art.id}
                    whileHover={{ scale: 1.01 }}
                    transition={{ duration: 0.2 }}
                    className="bg-slate-900 border border-slate-800/80 rounded-2xl p-6 hover:border-slate-700 transition flex flex-col justify-between cursor-pointer"
                    onClick={() => setActiveArticle(art)}
                  >
                    <div>
                      <div className="flex items-center space-x-2 text-[10px] text-slate-400 font-mono mb-3">
                        <span className="bg-slate-950 border border-slate-800 px-2 py-0.5 rounded text-amber-400 font-semibold">
                          {art.category}
                        </span>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-500" />
                          <span>{art.createdAt || '연구소 기고'}</span>
                        </div>
                      </div>

                      <h4 className="text-base sm:text-lg font-bold text-white hover:text-amber-400 transition-colors leading-snug">
                        {art.title}
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-400 font-light mt-3 leading-relaxed">
                        {art.summary}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-800/60 text-xs font-semibold text-amber-400 hover:text-amber-300">
                      <span className="flex items-center gap-1 font-mono uppercase tracking-wider text-[10px]">
                        <BookOpen className="w-3.5 h-3.5" /> Full Article Read
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </motion.div>
                ))}

                {filteredArticles.length === 0 && (
                  <div className="text-center bg-slate-900 border border-slate-800 rounded-2xl py-16 px-4">
                    <p className="text-slate-400 text-sm">해당 조건에 만족하는 정보 칼럼이 존재하지 않습니다.</p>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>

        {/* Article Full Details Modal */}
        <AnimatePresence>
          {activeArticle && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="bg-[#0E1A2D] border border-slate-800 w-full max-w-3xl rounded-2xl overflow-hidden shadow-2xl text-slate-100 flex flex-col"
              >
                {/* Header */}
                <div className="p-6 bg-slate-950/40 border-b border-slate-800/80 flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <span className="bg-amber-400 text-slate-950 text-[9px] font-bold px-2 py-0.5 rounded uppercase font-mono">
                      {activeArticle.category}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {activeArticle.createdAt || '연구소 기고'}
                    </span>
                  </div>
                  <button
                    onClick={() => setActiveArticle(null)}
                    className="bg-slate-900 hover:bg-slate-800 text-white p-2 rounded-full border border-slate-800 transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Body scrollable content */}
                <div className="p-6 sm:p-8 space-y-6 max-h-[65vh] overflow-y-auto">
                  <h3 className="text-lg sm:text-xl font-extrabold text-white leading-snug">
                    {activeArticle.title}
                  </h3>

                  <div className="bg-slate-950/40 border-l-2 border-amber-500 p-4 rounded-r-xl text-xs sm:text-sm text-slate-300 italic font-light">
                    {activeArticle.summary}
                  </div>

                  {/* Body Text (rendered cleanly with beautiful line spacing and headers) */}
                  <div className="text-xs sm:text-sm text-slate-300 leading-relaxed font-light space-y-4 whitespace-pre-line border-t border-slate-800/60 pt-6">
                    {activeArticle.content}
                  </div>

                  {/* Scientific disclaimer notice */}
                  <div className="bg-slate-950 border border-slate-800/60 p-5 rounded-xl space-y-3">
                    <div className="flex items-center space-x-2 text-amber-500 font-bold text-xs">
                      <AlertTriangle className="w-4 h-4" />
                      <span>중요 기술 고지</span>
                    </div>
                    <p className="text-[11px] text-slate-400 font-light leading-relaxed">
                      본문에서 언급된 공법 비교, 예상 수명, 성능 효과는 일반적인 공장 건축 규격 및 기후 변수를 기반으로 구성되었습니다. 실제 공장 구조의 처짐 강도, 기존 우레탄 피막 두께, 지역 풍하중 안전 계수 등에 따라 실제 최적 공법 및 견적 범위는 크게 달라질 수 있으므로, 반드시 정밀 안전 점검을 선행하여 진행해주시길 당부드립니다.
                    </p>
                  </div>
                </div>

                {/* Footer close */}
                <div className="bg-slate-950/40 border-t border-slate-800 p-4 flex justify-end">
                  <button
                    onClick={() => setActiveArticle(null)}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-5 py-2 rounded-lg text-xs font-semibold transition"
                  >
                    칼럼 닫기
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
