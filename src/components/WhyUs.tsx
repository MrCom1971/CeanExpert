import React from 'react';
import { Target, Search, Landmark, ClipboardList, Camera, Clock, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

export default function WhyUs() {
  const cards = [
    {
      title: '공장·창고 지붕외장 전문',
      desc: '일반 주택공사가 아닌 산업현장 대면적 지붕, 고성능 외벽 판넬, 대배수 가터 전용 설계 및 엔지니어링 역량을 바탕으로 일합니다.',
      icon: Landmark,
      color: 'from-blue-500/20 to-indigo-500/5'
    },
    {
      title: '현장 중심 원인 진단',
      desc: '단순히 흘러내린 누수 지점만 때우지 않고, 열수축 팽창 거동, 볼트 풀림, 드레인 수위 압력 등을 계량화하여 원천적 원인을 분석합니다.',
      icon: Search,
      color: 'from-amber-500/10 to-orange-500/5'
    },
    {
      title: '부분 보수·덧방·교체 구분 제안',
      desc: '모든 현장에 비싼 교체 공사만 강요하지 않으며, 잔여 유효수명에 따라 부분 코킹 보강, 슬레이트 덧방 등 단계별 예산안을 수립해 드립니다.',
      icon: ClipboardList,
      color: 'from-emerald-500/20 to-teal-500/5'
    },
    {
      title: '시공사례 기반 상담',
      desc: '비슷한 시기에 시공된 주변 산단 내 유사 누수 해결 데이터와 자재 하중 내구성 매뉴얼을 제시하여 가장 성공률 높은 공법을 검증합니다.',
      icon: Target,
      color: 'from-purple-500/20 to-pink-500/5'
    },
    {
      title: '사진 접수 후 1차 상담 가능',
      desc: '현장 주소와 누수 위치, 지붕 외부 혹은 처마 빗물받이 사진을 비대면으로 송부해 주시면 연구소장이 기술 도면상 가용 시나리오를 1차 판단합니다.',
      icon: Camera,
      color: 'from-cyan-500/20 to-teal-500/5'
    },
    {
      title: '공장 가동 상황을 고려한 공사 계획',
      desc: '연속 가동 생산 장비나 물류 승하차장 조업 방해 없이 주말, 야간 또는 지붕온지붕(루프온루프) 공사로 생산 차질을 제로화하는 공정 관리 체계를 갖췄습니다.',
      icon: Clock,
      color: 'from-rose-500/20 to-red-500/5'
    }
  ];

  return (
    <section className="py-20 border-b border-slate-200 bg-white/60 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs bg-amber-500/10 text-amber-700 px-3 py-1 rounded-full border border-amber-500/20 font-bold font-mono">
            RESEARCH BRAND & ENGINEERING CONTRACTOR
          </span>
          <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-4">
            왜 빌드월드 공장·창고 지붕외장연구소인가?
          </h3>
          <p className="text-slate-500 text-sm sm:text-base mt-2 font-light">
            단순히 땜질 처방을 하는 시공업자가 아닌, 공학적 기준을 세워 현장에 부합하는 맞춤형 마감 엔지니어링을 설계합니다.
          </p>
        </div>

        {/* Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((card, index) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={index}
                whileHover={{ y: -5 }}
                transition={{ duration: 0.2 }}
                className="p-8 rounded-xl border border-slate-200/80 bg-white shadow-sm flex flex-col justify-between space-y-6 hover:border-slate-300 hover:shadow-md transition-all"
              >
                <div>
                  <div className="w-12 h-12 bg-slate-50 flex items-center justify-center rounded-lg border border-slate-200 text-amber-600 mb-6 shadow-sm">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h4 className="text-lg font-bold text-slate-800 mb-3">{card.title}</h4>
                  <p className="text-sm text-slate-500 leading-relaxed font-light">{card.desc}</p>
                </div>
                <div className="flex items-center text-xs text-amber-600 font-semibold font-mono space-x-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-amber-500" />
                  <span>BUILDWORLD VERIFIED</span>
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
