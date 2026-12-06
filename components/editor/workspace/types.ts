import type { SiteConfig } from "@/lib/design-schema";
import type { UpdateResult } from "@/lib/editor/use-site-history";

/** 편집 패널 공통 props: 현재 SiteConfig와, 검사를 거쳐 바꾸는 함수 */
export type PanelProps = {
  config: SiteConfig;
  update: (recipe: (draft: SiteConfig) => void, mergeKey?: string) => UpdateResult;
};
