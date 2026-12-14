import { Mail } from 'lucide-react';
import { FOOTER_COLUMNS } from '../data/aimedContent';
import type { AimedModalState } from './AimedModals';

interface AimedFooterProps {
  onNavigateSection: (sectionId: string) => void;
  onOpenModal: (modal: AimedModalState) => void;
  showConversionRibbon?: boolean;
  transparentBackdrop?: boolean;
}

export function AimedFooter({
  onNavigateSection,
  onOpenModal,
  showConversionRibbon = true,
  transparentBackdrop = true,
}: AimedFooterProps) {
  return (
    <div className="relative z-10 w-full">
      {showConversionRibbon && (
        <div className="mx-auto max-w-7xl px-5 md:px-10 pb-10">
          <div className="pointer-events-auto w-full glass-panel-strong rounded-2xl px-6 py-6 sm:px-10 sm:py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#33D2CF]">
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[#A8A9FA]"
                  aria-hidden="true"
                />
                <span>AIMed 慧医道 · 杭州慧医道科技有限公司</span>
              </p>
              <h2 className="mt-1.5 text-lg sm:text-2xl font-bold text-white">
                将结构化医药证据接入您的团队工作流
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigateSection('about-page')}
                className="aimed-press px-4 py-2.5 text-xs sm:text-sm font-medium text-white hover:text-[#D8D8FF] bg-white/10 hover:bg-white/15 border border-white/20 hover:border-[#A8A9FA]/50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                了解慧医道团队
              </button>
              <button
                type="button"
                onClick={() => onOpenModal({ kind: 'demo' })}
                className="aimed-press px-5 py-2.5 bg-gradient-to-r from-[#33D2CF] to-[#0B9E9B] hover:from-[#5CE0DD] hover:to-[#33D2CF] text-[#06182C] text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                立即申请试用
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full-Bleed Frosted-Glass 5-Column Footer */}
      <footer
        id="chapter-07-footer"
        className={`pointer-events-auto relative z-20 w-full border-t border-white/10 text-slate-100 px-5 md:px-10 pt-14 pb-10 ${
          transparentBackdrop ? 'glass-panel-footer' : 'bg-[#09172A]'
        }`}
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8 lg:gap-10">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="text-sm font-semibold text-white">{col.title}</h3>
                <ul className="mt-4 space-y-2.5 text-xs text-slate-200">
                  {col.links.map((lnk) => (
                    <li key={lnk.label}>
                      <button
                        type="button"
                        onClick={() => {
                          if (lnk.sectionId) {
                            onNavigateSection(lnk.sectionId);
                          } else if (lnk.modalKind) {
                            onOpenModal({
                              kind: lnk.modalKind,
                              itemId: lnk.itemId,
                            } as AimedModalState);
                          }
                        }}
                        className="aimed-press hover:text-[#33D2CF] transition-colors text-left cursor-pointer"
                      >
                        {lnk.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            {/* Column 5: 客户中心 */}
            <div>
              <h3 className="text-sm font-semibold text-white">客户中心</h3>
              <ul className="mt-4 space-y-2.5 text-xs text-slate-200">
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenModal({ kind: 'support', tab: 'support' })
                    }
                    className="aimed-press hover:text-[#33D2CF] transition-colors cursor-pointer"
                  >
                    客户支持
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenModal({ kind: 'support', tab: 'training' })
                    }
                    className="aimed-press hover:text-[#33D2CF] transition-colors cursor-pointer"
                  >
                    产品培训
                  </button>
                </li>
                <li>
                  <a
                    href="mailto:trans.med@aimed.cn"
                    className="inline-flex items-center gap-1.5 hover:text-[#33D2CF] transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#33D2CF]" />
                    <span>trans.med@aimed.cn</span>
                  </a>
                </li>
                <li>
                  <a
                    href="tel:+86051785125006"
                    className="hover:text-[#33D2CF] transition-colors font-mono"
                  >
                    +86 0517-8512 5006
                  </a>
                </li>
              </ul>

              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => onOpenModal({ kind: 'demo' })}
                  className="aimed-press px-4 py-2 bg-gradient-to-r from-[#33D2CF] to-[#0B9E9B] hover:from-[#5CE0DD] hover:to-[#33D2CF] text-[#06182C] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  联系 AIMed
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Legal & Company Row */}
          <div className="mt-12 pt-6 border-t border-white/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-300">
            <div>
              杭州慧医道科技有限公司 · 浙江省杭州市滨江区物联网街 369 号大华江虹 A 幢 9 楼
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => onOpenModal({ kind: 'legal', doc: 'legal' })}
                className="aimed-press hover:text-white transition-colors cursor-pointer"
              >
                法律声明
              </button>
              <button
                type="button"
                onClick={() => onOpenModal({ kind: 'legal', doc: 'privacy' })}
                className="aimed-press hover:text-white transition-colors cursor-pointer"
              >
                隐私政策
              </button>
              <button
                type="button"
                onClick={() =>
                  onOpenModal({ kind: 'legal', doc: 'accessibility' })
                }
                className="aimed-press hover:text-white transition-colors cursor-pointer"
              >
                无障碍访问
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
