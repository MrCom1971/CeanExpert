import React from 'react';
import { Landmark, Mail, Phone, MapPin, ShieldCheck, Clock } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#080F1B] border-t border-slate-900 text-slate-400 py-16 text-xs leading-relaxed">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-10">
        
        {/* Brand Information Section */}
        <div className="md:col-span-5 space-y-4">
          <div className="flex items-center space-x-2.5 text-white">
            <div className="bg-amber-500 text-slate-950 p-1.5 rounded font-bold">
              <Landmark className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold tracking-tight">빌드월드 공장·창고 지붕외장연구소</h4>
          </div>
          <p className="text-[11px] text-slate-500 font-light leading-relaxed max-w-sm">
            공장·창고 지붕누수, 대용량 빗물받이 배수, 수위 구배 드레인 신설, 외벽판넬 균열 코킹, 칼라강판 덧방공사, 판넬 부분 보강 및 외벽 리모델링 전문 연구소형 기업입니다.
          </p>
          <div className="text-[10px] text-slate-500 font-mono space-y-1">
            <p>© 2026 BUILDWORLD ROOFING LAB. All rights reserved.</p>
            <p>Designed and Enginereed under Industrial Codes.</p>
          </div>
        </div>

        {/* Consulting Area Section */}
        <div className="md:col-span-4 space-y-4">
          <h5 className="text-xs font-bold text-slate-200 uppercase tracking-widest font-mono flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-amber-500" /> 상담 및 시공 안내
          </h5>
          <div className="space-y-2.5 text-[11px] font-light">
            <p className="flex items-start gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-red-400 mt-0.5 shrink-0" />
              <span><strong>주요 상담 가능 지역:</strong> 안산, 시흥, 화성, 파주, 양주, 인천 등 경기권 전역. 기타 지역은 현장 구조 규모 및 세부 조건에 따라 가용 여부 개별 협의.</span>
            </p>
            <p className="flex items-start gap-1.5">
              <Clock className="w-3.5 h-3.5 text-blue-400 mt-0.5 shrink-0" />
              <span><strong>기술 상담 가용 시간:</strong> 평일 오전 08시 ~ 오후 18시 (주말 및 법정공휴일은 비대면 사진 상담 및 접수 순차 검토)</span>
            </p>
          </div>
        </div>

        {/* Business and Contact Section */}
        <div className="md:col-span-3 space-y-4">
          <h5 className="text-xs font-bold text-slate-200 uppercase tracking-widest font-mono">
            CONTACT & INFO
          </h5>
          <ul className="space-y-2 text-[11px] font-light">
            <li className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-amber-400" />
              <span>직통 상담: 070-5222-7774</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-amber-400" />
              <span>이메일: panel114@naver.com</span>
            </li>
            <li className="border-t border-slate-900 pt-2 text-[10px] text-slate-600 font-mono space-y-0.5">
              <p>사업자등록번호: 409-30-91724</p>
              <p>새롬패널공사 | 대표: 안영력</p>
              <p>본사: 경기도 고양시 일산서구 일산로 774, 202호 30-10호(대화동) 우편번호10381</p>
            </li>
          </ul>
        </div>

      </div>

      {/* Footer Legal Terms bottom bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-900 mt-12 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] text-slate-600">
        <div className="flex space-x-4">
          <a href="#privacy" onClick={(e) => { e.preventDefault(); alert('개인정보처리방침: 당사는 상담 및 현장 실사 업무를 위해 최소한의 성함, 연락처, 주소지를 수집하며 해당 상담이 완료된 후에는 목적 달성에 따라 즉시 파기합니다.'); }} className="hover:text-amber-400 transition font-bold text-slate-500">개인정보처리방침</a>
          <span>|</span>
          <a href="#terms" onClick={(e) => { e.preventDefault(); alert('이용약관: 본 홈페이지의 모든 텍스트, 이미지, 분석 기고글은 빌드월드 공장·창고 지붕외장연구소의 자산이며 사전 동의 없는 무단 전재 및 도용을 금합니다.'); }} className="hover:text-slate-400 transition">이용약관</a>
        </div>
        <p style={{ borderColor: '#e6ebf1' }}>※ 건물의 가로·세로·높이 등 정밀 구조 치수는 현장 상황에 따라 오차가 발생할 수 있으므로, 정확한 본 시공 계약 견적 및 허가 사항 검토는 실제 현장 계측 및 안도 설계 후 최종 조율됩니다.</p>
      </div>
    </footer>
  );
}
