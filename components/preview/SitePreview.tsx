import { toPreviewModel, type PreviewSource } from "./preview-model";
import { Bar, PointButton, PreviewBlock, PreviewFooter } from "./PreviewBlocks";

type SitePreviewProps = PreviewSource & {
  /** 미리보기 아래 안내 문구 표시 여부 */
  showNote?: boolean;
  /** 사이트 본문 영역에 덧붙일 클래스 (예: 높이 제한·스크롤) */
  bodyClassName?: string;
};

const INTRO_LENGTH = 60;

/**
 * 브라우저 창 모양 프레임 안에 미니 사이트를 그린다.
 * 입력값(BusinessInput 일부) 또는 설계 결과의 SiteConfig를 받는다.
 * 값이 없는 자리는 회색 막대로만 표시하고 문구를 지어내지 않는다.
 */
export function SitePreview({ showNote = true, bodyClassName = "", ...source }: SitePreviewProps) {
  const model = toPreviewModel(source);
  const color = model.primaryColor;
  const intro = model.intro.length > INTRO_LENGTH ? `${model.intro.slice(0, INTRO_LENGTH)}…` : model.intro;
  const cta = model.ctaLabel;

  return (
    <figure className="min-w-0" aria-label="사이트 미리보기">
      <div className="overflow-hidden rounded-card border border-line bg-surface shadow-card">
        <div className="flex items-center gap-2 border-b border-line bg-canvas px-4 py-2" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-line" />
          <span className="h-2 w-2 rounded-full bg-line" />
          <span className="h-2 w-2 rounded-full bg-line" />
          <span className="ml-2 h-4 min-w-0 flex-1 rounded bg-surface" />
        </div>

        <div
          className={`overflow-y-auto text-sm ${bodyClassName}`}
          style={{ backgroundColor: model.backgroundColor, color: model.textColor }}
          data-preview-color={color}
        >
          <div className="flex items-center justify-between gap-2 px-4 py-2">
            <span className="min-w-0 truncate font-bold" style={{ color }}>
              {model.name || <Bar w="80px" h={10} />}
            </span>
            <ul className="flex min-w-0 gap-2 overflow-hidden text-[11px] opacity-70">
              {model.nav.map((n) => (
                <li
                  key={n.key}
                  className={`whitespace-nowrap ${n.active ? "font-bold underline underline-offset-4" : ""}`}
                  style={n.active ? { color } : undefined}
                >
                  {n.label}
                </li>
              ))}
            </ul>
          </div>

          <div className="px-4 pb-4">
            <div className="rounded-lg px-4 py-6" style={{ backgroundColor: `${color}14` }}>
              <p className="break-keep text-lg font-bold" data-preview-name>
                {model.heroTitle || <Bar w="55%" h={16} />}
              </p>
              <div className="mt-2 break-keep text-xs opacity-80">
                {intro || (model.introPlaceholder && (
                  <span className="space-y-1">
                    <Bar w="90%" />
                    <Bar w="65%" />
                  </span>
                ))}
              </div>
              <div className="mt-4">
                {cta ? (
                  <PointButton color={color}>{cta}</PointButton>
                ) : (
                  <span aria-hidden="true" className="inline-block h-6 w-16 rounded-md" style={{ backgroundColor: color }} />
                )}
              </div>
            </div>
          </div>

          {model.blocks.map((entry) => (
            <PreviewBlock key={entry.key} entry={entry} model={model} />
          ))}

          <PreviewFooter model={model} />
        </div>
      </div>
      {showNote && (
        <figcaption className="mt-2 text-center text-xs text-muted">
          이 미리보기는 설계 결과의 site.config.json으로 그대로 이어집니다
        </figcaption>
      )}
    </figure>
  );
}
