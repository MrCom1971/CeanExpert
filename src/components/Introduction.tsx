import React from 'react';
import { Landmark, Eye, CheckSquare, Settings, Award, MapPin, Sparkles, BookOpen } from 'lucide-react';
import { motion } from 'motion/react';
import { images } from '../assets/images';

export default function Introduction() {
  const points = [
    {
      title: '우리는 왜 공장·창고 지붕외장에 집중하는가?',
      desc: '일반 건축물과 달리 공장 및 물류창고는 수천 평에 달하는 막대한 철골 지붕면적을 가지고 있으며 기후 변화에 그대로 노출되어 있습니다. 미세 누수 하나가 수십억 원 상당의 연속 생산 설비 중단이나 보관 물류 피해로 이어지는 엄혹한 리스크를 가지고 있기 때문입니다. 그렇기에 공장 지붕외장 분야는 단순 주택 보수가 아닌 전문적인 산단 엔지니어링 접근이 반드시 필요합니다.',
      icon: Landmark
    },
    {
      title: '보기보다 원인 진단이 최우선입니다.',
      desc: '비가 올 때 공장 내부로 똑똑 떨어지는 빗물의 실제 유입 지점은 수십 미터 밖 볼트 풀림 지점이나, 구배 불량으로 인해 고인 물받이 틈새일 경우가 다반사입니다. 빌드월드는 물자국 부위만 급하게 실리콘으로 메우지 않고, 누수 도면화 분석을 수행하여 침투 경로의 시발점 자체를 정밀 타격하여 보강합니다.',
      icon: Eye
    },
    {
      title: '보이는 증상만 보고 바로 단정하지 않습니다.',
      desc: '현장 실사 전 "전체 교체가 필수입니다"라거나 "실리콘 한 번이면 해결됩니다"라고 성급하게 단언하지 않습니다. 수십 년간 축적한 시흥, 안산, 화성 산단 내 다양한 공장 시공 데이터와 열 감지 촬영, 볼트 인장 잔여물 등을 직접 계측하고 관찰한 수치에 입각하여 정확하게 문제를 제안합니다.',
      icon: Award
    },
    {
      title: '부분 보수, 덧방, 교체를 투명하게 구분 제안합니다.',
      desc: '모든 노후 현장에 가장 값비싼 신규 판넬 교체 공사만을 조언하지 않습니다. 칼라강판 루프온루프 덧방 시공으로 해결 가능한 한계선, 고성능 줄눈 코킹으로 수명을 수년 연장할 수 있는 지붕들의 잔여 수명을 정직하게 평가하여 최적화된 조합 예산안을 제공합니다.',
      icon: CheckSquare
    },
    {
      title: '공장 가동 상황과 세부 현장 조건을 가장 고려합니다.',
      desc: '연속 가동 생산 장비나 정밀 전자설비, 수하물이 쉼 없이 오가는 물류센터 등 조업 차질이 절대 불가능한 입주 공장들을 위해, 주말/야간 연장 공정 조율 및 비철거식 특수 보수 공법을 적극 배정하여 일체 운영 차질(Downtime)을 빚지 않는 공기 관리를 책임집니다.',
      icon: Settings
    },
    {
      title: '실제 시공사례와 풍부한 현장 경험으로 입증합니다.',
      desc: '기초 기술 설계 도면과 다채로운 실사 수리 이력, 마감 보증서를 바탕으로 성의 있게 대화합니다. 연구소장이 직접 시공 현장 하나하나의 마감 품질을 책임 검수하여 하자 발생 가능성을 원천 차단하고 사후 관리 이력을 보존합니다.',
      icon: BookOpen
    }
  ];

  return (
    <section className="py-20 text-slate-800 border-b border-slate-200 bg-white/40 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Intro Top banner */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20">
          <div>
            <span className="text-xs bg-amber-500/10 text-amber-700 border border-amber-500/20 px-3 py-1 rounded-full font-bold font-mono">
              BRAND PHILOSOPHY
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-4 tracking-tight leading-snug">
              공장·창고 지붕외장만 연구하고 시공하는 <br />
              <span className="text-amber-600">빌드월드 전문 연구소</span>입니다.
            </h2>
            <p className="text-sm text-slate-600 mt-4 leading-relaxed font-light">
              우리는 집을 고치는 인테리어 업자가 아닙니다. 대한민국의 수출과 제조업을 떠받치는 안산 반월, 시흥 시화, 화성 바이오밸리 등 거대한 산업 단지 안의 수많은 공장과 창고를 지탱하는 든든한 보호막을 설치하고 지키는 건축 엔지니어링 브랜드입니다.
            </p>
            <p className="text-sm text-slate-600 mt-4 leading-relaxed font-light">
              기후 위기로 매년 극단화되는 집중호우, 강풍, 겨울철 이례적 적설 하중 앞에서 귀사의 귀중한 설비와 자산이 한 방울의 누수로도 훼손되지 않도록 정밀한 계측 데이터와 시공 장벽을 세우겠습니다.
            </p>
          </div>
          
          <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-xl group aspect-[4/3]">
            <img
              src={images.factoryPanorama}
              alt="Buildworld factory research banner"
              className="w-full h-full object-cover group-hover:scale-102 transition duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent flex items-end p-6">
              <div className="space-y-1">
                <span className="text-[10px] text-amber-400 font-mono tracking-widest font-bold">RESEARCH INSTITUTE</span>
                <p className="text-xs text-white font-semibold">경기 안산·시흥·화성 및 남동공단 지붕 외장 전문 파트너</p>
              </div>
            </div>
          </div>
        </div>

        {/* Six pillars block */}
        <div className="border-t border-slate-200 pt-16">
          <div className="text-center mb-12">
            <h3 className="text-xl font-bold text-slate-900 tracking-tight">빌드월드 연구소의 6가지 운영 원칙</h3>
            <p className="text-slate-500 text-xs mt-1">우리가 매일 현장에서 약속하고 지키는 전문성의 이정표입니다.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {points.map((pt, idx) => {
              const Icon = pt.icon;
              return (
                <div key={idx} className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 space-y-4 hover:border-slate-300 hover:shadow-md shadow-sm transition-all">
                  <div className="flex items-center space-x-3.5">
                    <div className="bg-slate-50 border border-slate-200 text-amber-600 p-2.5 rounded-lg shadow-sm">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h4 className="text-base font-bold text-slate-800">{pt.title}</h4>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-light">
                    {pt.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
}
