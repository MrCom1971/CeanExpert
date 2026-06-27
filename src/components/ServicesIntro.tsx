import React from 'react';
import { 
  Droplet, 
  Wrench, 
  Hammer, 
  Layers, 
  Settings, 
  Sparkles, 
  ShieldCheck, 
  FileSpreadsheet, 
  ChevronRight, 
  ArrowRight,
  AlertCircle,
  Clock,
  Phone,
  CheckCircle2
} from 'lucide-react';
import { motion } from 'motion/react';

interface ServicesIntroProps {
  onFilterClick: (filter: string) => void;
  onInquiryClick: (prefilledInfo?: any) => void;
}

export default function ServicesIntro({ onFilterClick, onInquiryClick }: ServicesIntroProps) {
  const servicesDetail = [
    {
      title: '지붕 누수 정밀 진단·보수',
      desc: '미세 고질적 누수 지점 정밀 드론 및 열감지 촬영을 바탕으로, 노후 코킹 스크래핑 밀봉 및 고신율 코팅 기술로 복원합니다.',
      symptoms: '장마 또는 폭우 시 공장 천장 철골 트러스를 타고 미세 낙수 발생, 정밀 설비 구역 누수 위협',
      remedy: '열화상 정밀 탐색 후 노후 실란트 제거, 프라이머 도포 및 내후성이 탁월한 친환경 비초산 우레탄 특수 실란트 3중 실링 보강',
      bulletPoints: [
        '드론/열화상 특수 실시간 정밀 계측',
        '노후 실란트 올스크래핑 기밀 제거',
        '고탄성 방수 기밀 테이프 및 우레탄 코킹 시공'
      ],
      icon: Droplet,
      filter: '누수보수',
      bgGrad: 'from-blue-500/10 to-indigo-500/5'
    },
    {
      title: '빗물받이·드레인 보수 및 확장',
      desc: '녹슬고 처진 노후 아연강판 빗물받이를 철거하고, 구배 불량을 해소하여 평생 부식 걱정 없는 고성능 대용량 스테인리스 가터로 교체합니다.',
      symptoms: '기습 폭우 시 물받이 선홈통 용량 부족으로 인한 물넘침 현상, 처마 하부 외벽 타고 실내 역류',
      remedy: '기존 낙엽 토사 고압 스팀 진공 석션 클리닝, 처진 고정쇠 수평 레벨기 재구배 조정 및 SUS304 스테인리스 교체, 배수관 150mm 확장 타공',
      bulletPoints: [
        '내식성 영구 SUS304 특수 가터 절곡 설치',
        '드레인 배수 관경 대폭 확장 (125mm-150mm)',
        '물막힘 방지용 오물 스크리너 신설'
      ],
      icon: Wrench,
      filter: '물받이',
      bgGrad: 'from-amber-500/10 to-orange-500/5'
    },
    {
      title: '지붕강판 루프온루프 덧방공사',
      desc: '기존 지붕을 철거하지 않아 공장 내부 설비 가동 중단이나 자재 노출 위험이 전혀 없는 경제적이고 단열성 뛰어난 이중 지붕 공법입니다.',
      symptoms: '지붕 철판 노후화로 녹과 구멍이 광범위하게 발생했으나 내부 조업 중단이 1분도 불가능한 현장',
      remedy: '안전 지지틀 고정 후 기존 강판 위에 고밀도 흡음 단열재 시공 후 칼라 코팅 아연강판 덧씌우기 마감',
      bulletPoints: [
        '기동 가동 정단 없는 완벽 상시 시공',
        '기존 단열재 + 신설 칼라강판 이중 단열 효과',
        '산업폐기물 비용 및 철거비 50% 절감'
      ],
      icon: Hammer,
      filter: '덧방공사',
      bgGrad: 'from-emerald-500/10 to-teal-500/5'
    },
    {
      title: '지붕판넬 정밀보수·교체',
      desc: '풍압이나 폭설 하중으로 영구 휨이나 파손이 발생한 샌드위치 판넬 부위를 부분 절개하여 칼라강판 및 단열재 신재로 견고하게 시공합니다.',
      symptoms: '태풍/강풍 피해로 지붕 끝단이 꺾이거나 들뜬 현상, 판넬 수축 팽창으로 볼트 홀 피스 주변 틈새 확장',
      remedy: '풍압 분산형 지지 가이드 보강, 찌그러진 판넬부 안전 수평 복원 및 볼트 캡 가스켓 전면 신설 보조 기밀 마감',
      bulletPoints: [
        '구조 프레임 보조 앵커 고정 및 풍압 보강',
        '국소 변형 지붕 판넬 부분 정밀 탈착 및 부분 교체',
        '수분 유입 방지용 이중 와셔 고강도 피스 보조'
      ],
      icon: Layers,
      filter: '지붕',
      bgGrad: 'from-purple-500/10 to-pink-500/5'
    },
    {
      title: '외벽판넬 조인트 메지 보수·교체',
      desc: '외벽 샌드위치 판넬 및 대형 창고 조인트 사이 노후 백업재와 찢어진 실리콘을 제거하고 고탄성 외장 우레탄 코킹으로 완벽 차단합니다.',
      symptoms: '외벽판넬 사이의 가로/세로 실리콘이 갈라져 빗물이 새어들고, 겨울철 찬바람이 내부로 직접 유입',
      remedy: '들뜬 구형 실리콘 제거 전용 스크래핑 기법 적용, 신축성 백업재 삽입 후 탄성 회복력이 탁월한 비오염성 실란트 충진',
      bulletPoints: [
        '찢어짐 없는 고신율 특수 외장 우레탄 적용',
        '기존 실리콘 전면 올스크래핑 정밀 탈리',
        '코너 마감 후레싱 녹 방지 피막 도포 및 방수'
      ],
      icon: Settings,
      filter: '외벽',
      bgGrad: 'from-cyan-500/10 to-blue-500/5'
    },
    {
      title: '외벽 현대식 판넬 리모델링',
      desc: '부식되고 낡은 구형 가설 건물 외관에 현대적인 메탈판넬 또는 징크판넬을 덧씌워 신축 공장급의 브랜드 아이덴티티와 단열 성능을 동시에 부여합니다.',
      symptoms: '공장 외벽이 노화되어 도막이 벗겨지고 백화 현상이 발생하여 회사 바이어 방문 시 신뢰도가 저하되는 경우',
      remedy: '외벽 수평 구조 하지틀 설치, 초경량 복합 메탈판넬 시공 및 코너 후레싱 현대식 절곡 조립 마감',
      bulletPoints: [
        '초경량 외관 메탈/고품질 징크 패널 덧씌우기',
        '건축 법적 단열 등급을 충족하는 준불연재 내화 패널',
        '건물 자산 가치 상승 및 시각적 리포지셔닝'
      ],
      icon: Sparkles,
      filter: '리모델링',
      bgGrad: 'from-violet-500/10 to-fuchsia-500/5'
    },
    {
      title: '처마 후레싱·실링·마감 보강',
      desc: '강풍 시 지붕 처마 끝단의 단부 이탈을 예방하고, 벽체와 만나는 교차 조인트를 절곡 철판(후레싱)과 마감 패드로 3중 기밀 보강합니다.',
      symptoms: '처마 끝이나 박공 주변에서 바람이 불면 덜컹거리는 소음 발생, 벽면 안쪽 조인트로 들이치는 빗물 누적',
      remedy: '풍압 대항 보강 브래킷 설치 후 맞춤형 절곡 마감 강판 덮개 시공, 단부 틈새 삼중 씰패드 및 실란트 다중 코킹 마감',
      bulletPoints: [
        '처마, 박공, 벽체 맞춤 절곡 보강 마감재 설계',
        '수축 팽창 피로 대응 볼트 결속 피치 조절',
        '습기 접촉 차단용 전용 3중 방수 실링재'
      ],
      icon: ShieldCheck,
      filter: '누수보수',
      bgGrad: 'from-rose-500/10 to-red-500/5'
    },
    {
      title: '공장·창고 예방정비 및 청소 서비스',
      desc: '장마철이나 겨울철 폭설 전 배수 정체 사고를 미연에 방지하기 위해 공장 지붕의 오물 적체 상태와 조인트를 사전에 정기 검수 및 클리닝합니다.',
      symptoms: '수년 동안 공장 지붕 및 가터 내부 낙엽 청소를 하지 않아 물 흐름이 지체되고 볼트가 부식되고 있는지 육안 식별 불가',
      remedy: '지붕 물받이 선로 퇴적물 흡입 제거, 볼트 부식 진행도 비대면 계측 및 드론 열화상 모니터링 예방 보고서 제공',
      bulletPoints: [
        '빗물받이 고압 스팀 청소 및 이물 퇴적물 세척',
        '녹 발생 피스 및 노화 고무 캡 밀봉 상태 진단',
        '건물 상태 분석 기반 스마트 정비 주기 처방 리포트'
      ],
      icon: FileSpreadsheet,
      filter: '누수보수',
      bgGrad: 'from-teal-500/10 to-emerald-500/5'
    }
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
            Core specialized technologies
          </motion.span>
          <motion.h2 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white"
          >
            빌드월드 8대 전문 서비스 안내
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-slate-400 text-sm sm:text-base font-light leading-relaxed"
          >
            땜질식 보수로 낭비되는 예산을 줄이고, 건축물의 노후 상태와 설계 구조를 정밀 진단하여 하자 없는 가장 확실한 공학 솔루션을 약속드립니다.
          </motion.p>
        </div>

        {/* Dynamic Service Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
          {servicesDetail.map((srv, idx) => {
            const IconComponent = srv.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className={`bg-gradient-to-br ${srv.bgGrad} border border-slate-800/80 rounded-2xl p-6 sm:p-8 flex flex-col justify-between hover:border-slate-700 hover:shadow-xl transition-all duration-300 relative group overflow-hidden`}
              >
                {/* Visual grid pattern back effect */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-slate-900/40 rounded-bl-full pointer-events-none -mr-6 -mt-6 border-l border-b border-slate-800/10 group-hover:bg-amber-500/5 transition-colors duration-300" />

                <div>
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 bg-slate-950 text-amber-400 flex items-center justify-center rounded-xl border border-slate-800 shadow-md flex-shrink-0">
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-100 group-hover:text-amber-400 transition-colors">
                        {srv.title}
                      </h3>
                      <span className="text-[10px] text-slate-500 font-mono bg-slate-950 px-2 py-0.5 rounded border border-slate-900">
                        분류: {srv.filter}
                      </span>
                    </div>
                  </div>

                  <p className="text-slate-300 text-xs sm:text-sm leading-relaxed font-light mb-6">
                    {srv.desc}
                  </p>

                  {/* Typical symptoms box */}
                  <div className="bg-slate-950/80 border border-slate-900 rounded-xl p-4 mb-4 space-y-1.5">
                    <span className="text-[10px] text-red-400 font-bold flex items-center gap-1.5 uppercase tracking-wide font-mono">
                      <AlertCircle className="w-3.5 h-3.5 text-red-400" />
                      이런 증상이 나타나면 시공이 필요합니다 (자가진단)
                    </span>
                    <p className="text-[11px] text-slate-400 leading-relaxed font-light">
                      {srv.symptoms}
                    </p>
                  </div>

                  {/* Standard Solution description */}
                  <div className="bg-slate-950/40 border border-slate-900 rounded-xl p-4 mb-6 space-y-1.5">
                    <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1.5 uppercase tracking-wide font-mono">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      연구소 권장 표준 처방 (Remedial Action)
                    </span>
                    <p className="text-[11px] text-slate-400 leading-relaxed font-light">
                      {srv.remedy}
                    </p>
                  </div>

                  {/* Core Features list */}
                  <div className="space-y-2 border-t border-slate-800/80 pt-4">
                    <span className="text-[10px] text-slate-500 font-mono block">핵심 기술 스펙 및 장점</span>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {srv.bulletPoints.map((pt, pIdx) => (
                        <li key={pIdx} className="text-[11px] text-slate-400 flex items-start gap-1.5 font-light">
                          <span className="text-amber-400 font-bold select-none">✓</span>
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Footer Buttons Row */}
                <div className="grid grid-cols-2 gap-3 mt-8 pt-6 border-t border-slate-800/60">
                  <button
                    onClick={() => onFilterClick(srv.filter)}
                    className="w-full bg-slate-950 hover:bg-slate-900 border border-slate-800/60 hover:border-slate-700 text-slate-300 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                  >
                    <span>관련 시공사례</span>
                    <ChevronRight className="w-3.5 h-3.5 text-amber-500" />
                  </button>

                  <button
                    onClick={() => onInquiryClick({
                      inquiryType: srv.filter === '누수보수' ? '지붕 누수' : srv.filter === '물받이' ? '빗물받이 문제' : '지붕 덧방공사',
                      symptoms: `서비스 안내에서 [${srv.title}] 항목을 상세 진단받고 싶어서 문의드립니다.\n공장 위치와 개략 규격을 알려드리면 세부 시공 도면 검토가 가능할까요?`
                    })}
                    className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-md shadow-amber-500/5 group-hover:shadow-amber-500/10"
                  >
                    <span>이 분야 맞춤 상담</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Core methodology values */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-8 mt-16 max-w-4xl mx-auto flex flex-col md:flex-row gap-6 items-center">
          <div className="w-14 h-14 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-2xl flex items-center justify-center flex-shrink-0">
            <Clock className="w-7 h-7" />
          </div>
          <div className="space-y-1.5 text-center md:text-left">
            <h4 className="text-sm font-bold text-slate-200">
              빌드월드의 전 시공 공정은 정밀 구조 보전 마감보증서(5년)가 발급됩니다.
            </h4>
            <p className="text-xs text-slate-400 font-light leading-relaxed">
              단순 보강 및 실란트 코킹 공사도 정식 엔지니어링 관리 카드를 발행하여 연차 점검 프로토콜을 수행합니다. 장마 전, 태풍 전, 사계절 수축 거동 상태 모니터링을 책임지고 지속해 드립니다.
            </p>
          </div>
          <div className="flex-shrink-0 w-full md:w-auto">
            <a
              href="tel:070-5222-7774"
              className="flex items-center justify-center gap-1.5 bg-slate-900 border border-slate-800 text-white px-5 py-3 rounded-xl text-xs font-bold hover:bg-slate-800 transition"
            >
              <Phone className="w-4 h-4 text-amber-500" />
              <span>070-5222-7774</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
