import React, { useState } from 'react';
import { 
  Sparkles, ShieldCheck, ChevronRight, Activity, Thermometer, 
  Layers, HardHat, Compass, FileText, CheckCircle, ArrowRight, Zap, RefreshCw
} from 'lucide-react';
import { motion } from 'motion/react';
import { images } from '../assets/images';

interface ExteriorRemodelingProps {
  onQuoteClick: () => void;
}

export default function ExteriorRemodeling({ onQuoteClick }: ExteriorRemodelingProps) {
  const [activeTab, setActiveTab] = useState<'methods' | 'benefits' | 'process'>('methods');
  const [beforeAfterActive, setBeforeAfterActive] = useState<'before' | 'after'>('after');

  const coreMethods = [
    {
      title: '고성능 메탈 패널 덧방 공법 (Metal Panel Overlay)',
      desc: '기존 노후 샌드위치 패널 위에 고강도 갈바륨 메탈패널을 이중으로 덧씌워 철거 없이 단열 성능을 극대화하고, 세련된 현대식 디자인 빌딩으로 탈바꿈시킵니다.',
      features: ['가동 중단 없는 무중단 시공', '이중 단열층 형성으로 냉난방비 절감', '내식성 및 구조적 강성 향상'],
      icon: Layers,
      color: 'amber'
    },
    {
      title: '고내후성 구조용 실란트 전면 재코킹',
      desc: '자외선 및 신축 운동으로 손상된 기존 실리콘 메지를 완전히 제거하고, 공장 외장재 수축 팽창에 최적화된 고신율 우레탄/실리콘 실란트로 정밀 코킹을 전면 시공합니다.',
      features: ['외벽 조인트 누수 원천 차단', '강한 자외선 노출에도 갈라짐 없음', '고밀도 접착력 확보'],
      icon: ShieldCheck,
      color: 'blue'
    },
    {
      title: '알루미늄 복합패널 및 고품격 마감 공사',
      desc: '공장 사무동, 연구동 또는 본사 건물의 이미지를 격상하기 위해 정밀 가공된 알루미늄 복합 패널과 정밀 후레싱 마감을 적용하여 하이테크 기업 이미지를 완성합니다.',
      features: ['초경량, 고강도 외장재 적용', '반영구적인 색상 보존력', '세련되고 균일한 외벽 라인'],
      icon: Sparkles,
      color: 'emerald'
    }
  ];

  const benefits = [
    {
      title: '에너지 효율 35% 향상',
      desc: '이중 단열 시스템 적용으로 공장 내부 온도를 일정하게 유지하고 열 손실을 방지합니다.',
      icon: Thermometer,
      detail: '겨울철 난방비와 여름철 냉방비를 획기적으로 낮추어 연간 고정 관리비를 대폭 절감합니다.'
    },
    {
      title: '완벽한 기밀 및 영구 방수',
      desc: '외벽 판넬 연결 틈새와 창틀 틈새를 정밀 밀봉하여 강풍을 동반한 폭우에도 누수를 원천 차단합니다.',
      icon: ShieldCheck,
      detail: '제품 보관 창고 및 정밀 가공 기계 설비실의 습기 문제를 완전히 예방하여 생산성을 지킵니다.'
    },
    {
      title: '공장 정상 가동 (무중단 시공)',
      desc: '기존 외장재를 철거하지 않고 시공하므로, 내부 가동 중단이나 자재 이동 없이 정상 영업이 가능합니다.',
      icon: Zap,
      detail: '공사로 인한 조업 중단 손실이 없기 때문에 기업 고객 만족도가 가장 높은 공법입니다.'
    },
    {
      title: '기업 브랜드 가치 상승',
      desc: '노후되고 노화된 건물을 신축 건물 수준의 세련되고 트렌디한 디자인으로 탈바꿈합니다.',
      icon: Compass,
      detail: '바이어 방문이나 임직원 리쿠르팅 시 기업 신뢰도와 브랜드 인지도를 획기적으로 향상시킵니다.'
    }
  ];

  const processes = [
    { step: '01', title: '무료 현장 정밀 실측', desc: '외벽 노후도, 단열 상태, 크랙 및 누수 취약 부위를 전문 엔지니어가 직접 실측 및 진단합니다.' },
    { step: '02', title: '맞춤형 외장 설계 및 견적', desc: '하중 구조적 안전성 검토 후, 최적의 패널 디자인 매칭 및 정직하고 합리적인 상세 견적서를 작성합니다.' },
    { step: '03', title: '외벽 고압 세척 및 크랙 보강', desc: '본 시공 전 고압 세척으로 유분과 먼지를 깨끗이 날려버리고, 노후 조인트 부위를 사전 메움 처리합니다.' },
    { step: '04', title: '패널 하지 프레임 및 마감재 시공', desc: '강풍에 흔들림 없도록 정밀 아연도금 프레임을 골조에 고정한 후 메탈 패널 및 고성능 단열재를 밀착 시공합니다.' },
    { step: '05', title: '실링 코킹 및 정밀 후레싱 마감', desc: '틈새 누수가 없도록 친환경 고무 실란트로 메지 코킹을 완벽히 잡고 창문 주변 후레싱을 밀봉 마감합니다.' },
    { step: '06', title: '최종 안전 검수 및 품질 보증', desc: '기밀 진단 및 세밀한 외관 검수 후 시공 인증 및 철저한 하자보증서(A/S)를 발급하여 마감합니다.' }
  ];

  return (
    <section className="bg-slate-50 min-h-screen py-16 text-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Banner header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6 border-b border-slate-200 pb-8">
          <div>
            <span className="text-xs bg-amber-500/10 text-amber-700 border border-amber-500/20 px-3 py-1 rounded-full font-bold font-mono">
              PREMIUM EXTERIOR RENOVATION
            </span>
            <h2 className="text-3xl font-black tracking-tight text-slate-900 mt-3 flex items-center gap-2">
              <Sparkles className="w-7 h-7 text-amber-600" /> 공장·창고 외장 리모델링
            </h2>
            <p className="text-sm text-slate-600 mt-2 font-medium max-w-2xl">
              노후된 샌드위치 패널 및 외벽에 신축급 단열 성능과 압도적인 모던 디자인을 더해 드립니다. 철거 없는 무중단 공법으로 가동률 손실 없이 완벽한 성능을 보장합니다.
            </p>
          </div>

          <button
            onClick={onQuoteClick}
            className="flex items-center space-x-2 bg-amber-600 hover:bg-amber-500 text-white px-5 py-3 rounded-xl text-sm font-bold transition shadow-md shadow-amber-900/10 cursor-pointer"
          >
            <span>리모델링 견적 문의하기</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Dynamic Interactive Before & After Visual Component */}
        <div className="bg-slate-900 rounded-3xl p-6 md:p-10 mb-16 shadow-xl border border-slate-800 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full filter blur-3xl" />
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            <div className="lg:col-span-5 space-y-6">
              <span className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2.5 py-1 rounded-md font-bold font-mono">
                VISUAL COMPARISON
              </span>
              <h3 className="text-2xl font-black text-white leading-tight">
                노후 공장 외벽의 극적인 변화<br />
                <span className="text-amber-400">비교 시뮬레이션</span>
              </h3>
              <p className="text-xs md:text-sm text-slate-400 leading-relaxed font-light">
                색이 바래고 부식된 샌드위치 판넬, 실리콘 탈락으로 비만 오면 내부 장비 위로 스며들던 조인트 누수 외벽이 빌드월드의 고강도 메탈 패널 리모델링을 통해 세련되고 현대적인 기업의 메인 오피스 형태로 완전히 재탄생합니다.
              </p>

              {/* Before/After Select Buttons */}
              <div className="flex gap-2">
                <button
                  onClick={() => setBeforeAfterActive('before')}
                  className={`flex-1 py-3 px-4 rounded-xl text-xs font-bold border transition duration-300 ${
                    beforeAfterActive === 'before'
                      ? 'bg-red-500/20 border-red-500 text-red-300 shadow'
                      : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  <span className="block text-[10px] opacity-75">기존 노후 외벽</span>
                  <span className="text-xs">시공 전 (Before)</span>
                </button>
                <button
                  onClick={() => setBeforeAfterActive('after')}
                  className={`flex-1 py-3 px-4 rounded-xl text-xs font-bold border transition duration-300 ${
                    beforeAfterActive === 'after'
                      ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow'
                      : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  <span className="block text-[10px] opacity-75">프리미엄 리모델링</span>
                  <span className="text-xs">시공 후 (After)</span>
                </button>
              </div>

              <div className="border-t border-slate-800 pt-4 space-y-2">
                <div className="flex items-center gap-2 text-xs text-slate-300 font-medium">
                  <CheckCircle className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>초경량 칼라 갈바륨 패널 적용으로 건물의 하중 부담 제로</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-300 font-medium">
                  <CheckCircle className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>내부 가동 설비 중단 없이 외관 레이아웃만 변경 가능</span>
                </div>
              </div>
            </div>

            {/* Before After Image Display Frame */}
            <div className="lg:col-span-7">
              <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden border border-slate-800 shadow-2xl bg-slate-950">
                <img
                  src={images.claddingRenovation}
                  alt="외벽 리모델링 시공"
                  className={`w-full h-full object-cover transition-all duration-700 ${
                    beforeAfterActive === 'before' ? 'filter grayscale brightness-50 contrast-125' : 'filter brightness-105'
                  }`}
                />
                
                {/* Visual Label */}
                <div className="absolute top-4 left-4 bg-slate-950/80 backdrop-blur-md border border-slate-800 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                  <span className={`w-2.5 h-2.5 rounded-full ${beforeAfterActive === 'before' ? 'bg-red-500' : 'bg-green-500 animate-pulse'}`} />
                  <span>{beforeAfterActive === 'before' ? '시공 전: 노후 변색 및 실리콘 씰링 누출 상태' : '시공 후: 메탈 복합패널 및 프리미엄 코킹 적용 완료'}</span>
                </div>

                {beforeAfterActive === 'before' && (
                  <div className="absolute inset-0 bg-red-950/25 pointer-events-none flex items-center justify-center">
                    <div className="bg-red-900/90 text-white text-[11px] font-black tracking-wider px-4 py-2 rounded-xl shadow border border-red-700">
                      경고: 노화로 인한 누수 및 단열 성능 급락 상태
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex justify-center mb-10">
          <div className="bg-slate-200 p-1.5 rounded-2xl inline-flex gap-1.5 shadow-inner">
            <button
              onClick={() => setActiveTab('methods')}
              className={`px-6 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'methods'
                  ? 'bg-slate-900 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              핵심 시공 공법
            </button>
            <button
              onClick={() => setActiveTab('benefits')}
              className={`px-6 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'benefits'
                  ? 'bg-slate-900 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              리모델링 경제적 효과
            </button>
            <button
              onClick={() => setActiveTab('process')}
              className={`px-6 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'process'
                  ? 'bg-slate-900 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              정밀 설계/시공 프로세스
            </button>
          </div>
        </div>

        {/* Dynamic Tab Content rendering */}
        {activeTab === 'methods' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {coreMethods.map((method, index) => {
              const Icon = method.icon;
              return (
                <div 
                  key={index} 
                  className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm flex flex-col justify-between hover:shadow-md hover:border-amber-500/40 transition duration-300"
                >
                  <div className="space-y-4">
                    <div className="bg-amber-500/10 text-amber-700 p-3.5 rounded-xl inline-block border border-amber-500/10">
                      <Icon className="w-6 h-6 text-amber-600" />
                    </div>
                    <h4 className="text-base font-black text-slate-900 leading-snug">
                      {method.title}
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed font-medium">
                      {method.desc}
                    </p>
                  </div>

                  <div className="border-t border-slate-100 mt-6 pt-4 space-y-2">
                    {method.features.map((feat, fIdx) => (
                      <div key={fIdx} className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                        <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'benefits' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <div 
                  key={index} 
                  className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm flex gap-4 md:gap-6 hover:shadow-md transition duration-300"
                >
                  <div className="bg-amber-500/10 text-amber-700 p-3.5 rounded-xl h-12 w-12 flex items-center justify-center shrink-0 border border-amber-500/10">
                    <Icon className="w-5 h-5 text-amber-600" />
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-base font-black text-slate-900 flex items-center gap-1.5">
                      {benefit.title}
                    </h4>
                    <p className="text-xs text-slate-700 font-bold leading-normal">
                      {benefit.desc}
                    </p>
                    <p className="text-xs text-slate-500 leading-relaxed font-medium">
                      {benefit.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'process' && (
          <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-10 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative">
              {processes.map((proc, index) => (
                <div key={index} className="relative p-5 bg-slate-50 border border-slate-200 rounded-2xl group hover:border-amber-500/50 hover:bg-white transition duration-300">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-xs font-black text-amber-600 font-mono bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded">
                      STEP {proc.step}
                    </span>
                  </div>
                  <h4 className="text-sm font-black text-slate-900 group-hover:text-amber-700 transition-colors mb-2">
                    {proc.title}
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed font-medium">
                    {proc.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Dynamic FAQ quick info */}
        <div className="mt-16 bg-amber-50 border border-amber-500/20 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="space-y-2 text-center md:text-left">
            <h4 className="text-base font-black text-slate-900 flex items-center gap-2 justify-center md:justify-start">
              <HardHat className="w-5 h-5 text-amber-600" /> 노후 외벽 기밀 진단이 필요하신가요?
            </h4>
            <p className="text-xs text-slate-600 font-medium">
              빌드월드의 숙련된 외장 엔지니어가 직접 방문하여 외벽의 열화상 진단 및 수축 팽창에 의한 조인트 피스 손상도를 과학적으로 판정해 드립니다.
            </p>
          </div>
          <button
            onClick={onQuoteClick}
            className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-6 py-3.5 rounded-xl text-xs tracking-tight transition shadow shrink-0 cursor-pointer"
          >
            외벽 정밀 방문 진단 신청하기
          </button>
        </div>

      </div>
    </section>
  );
}
