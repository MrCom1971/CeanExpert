import React from 'react';
import { ShieldAlert, Droplet, Construction, Sparkles, HelpCircle, FileInput, Columns } from 'lucide-react';

interface QuickServiceProps {
  onFilterClick: (filter: string) => void;
  onInquiryClick: () => void;
}

export default function QuickService({ onFilterClick, onInquiryClick }: QuickServiceProps) {
  const quickItems = [
    {
      label: '지붕누수',
      desc: '볼트 홀, 이음새 원인 분석 정밀방수',
      icon: Droplet,
      action: () => onFilterClick('누수보수'),
      bgColor: 'hover:border-blue-500/50 bg-blue-950/20 text-blue-400'
    },
    {
      label: '빗물받이',
      desc: 'SUS 대용량 배수 수위 맞춤 제작교체',
      icon: ShieldAlert,
      action: () => onFilterClick('물받이'),
      bgColor: 'hover:border-amber-500/50 bg-amber-950/10 text-amber-400'
    },
    {
      label: '드레인',
      desc: '드레인 관경 확장 및 직수 선홈통 신설',
      icon: HelpCircle,
      action: () => onFilterClick('드레인'),
      bgColor: 'hover:border-teal-500/50 bg-teal-950/20 text-teal-400'
    },
    {
      label: '외벽판넬',
      desc: '판넬 이음새 코킹 스크래핑 및 기밀 시공',
      icon: Columns,
      action: () => onFilterClick('외벽'),
      bgColor: 'hover:border-indigo-500/50 bg-indigo-950/20 text-indigo-400'
    },
    {
      label: '지붕강판 덧방',
      desc: '가동 중단 없는 고품질 루프온루프',
      icon: Construction,
      action: () => onFilterClick('덧방공사'),
      bgColor: 'hover:border-emerald-500/50 bg-emerald-950/20 text-emerald-400'
    },
    {
      label: '외벽 리모델링',
      desc: '지붕/외벽 전체 판넬 외관 개량공사',
      icon: Sparkles,
      action: () => onFilterClick('리모델링'),
      bgColor: 'hover:border-purple-500/50 bg-purple-950/20 text-purple-400'
    },
    {
      label: '상담문의',
      desc: '현장 사진 첨부 1차 비대면 정밀 가용성 검토',
      icon: FileInput,
      action: onInquiryClick,
      bgColor: 'hover:border-orange-500/50 bg-orange-950/20 text-orange-400 col-span-2 md:col-span-1'
    }
  ];

  return (
    <section className="bg-slate-900 border-y border-slate-800 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center md:text-left mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs text-blue-400 font-semibold uppercase tracking-wider font-mono">FAST ACCESS</span>
            <h3 className="text-2xl font-bold text-white tracking-tight mt-1">빠른 서비스 바로가기</h3>
            <p className="text-slate-400 text-sm mt-1">원하시는 진단 및 유지보수 유형을 선택하시면 해당 시공 사례로 바로 안내해 드립니다.</p>
          </div>
          <span className="text-xs text-slate-500 hidden md:inline font-mono">BUILDWORLD TECHNOLOGY</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {quickItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <button
                key={index}
                onClick={item.action}
                className={`group flex flex-col items-center justify-between p-5 rounded-xl border border-slate-800 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl text-center cursor-pointer ${item.bgColor}`}
              >
                <div className="bg-slate-950/60 p-3 rounded-lg group-hover:scale-110 transition-transform duration-300 mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-100 group-hover:text-white mb-1">
                    {item.label}
                  </h4>
                  <p className="text-[10px] text-slate-400 leading-tight">
                    {item.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
