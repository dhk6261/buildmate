"use client";

import { BUSINESS_CATEGORIES, GANGWON_REGIONS } from "@/lib/design-schema";
import type { FieldErrors, FormState } from "@/lib/ui/form-state";
import { CATEGORY_LABELS } from "@/lib/ui/labels";
import { ErrorText, Field, errorProps, inputClass } from "@/components/ui/fields";

type Props = {
  state: FormState;
  errors: FieldErrors;
  update: (patch: Partial<FormState>) => void;
};

const MAX_PRICE_ITEMS = 50;
const MAX_SNS = 5;

export function StepBusiness({ state, errors, update }: Props) {
  const setPrice = (index: number, key: "name" | "price", value: string) =>
    update({ priceItems: state.priceItems.map((p, i) => (i === index ? { ...p, [key]: value } : p)) });
  const setSns = (index: number, value: string) =>
    update({ snsUrls: state.snsUrls.map((u, i) => (i === index ? value : u)) });

  return (
    <div className="space-y-5">
      <Field id="businessName" label="업체명" required error={errors.businessName}>
        <input
          id="businessName"
          className={inputClass}
          value={state.businessName}
          maxLength={50}
          onChange={(e) => update({ businessName: e.target.value })}
          {...errorProps("businessName", errors.businessName)}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="region" label="시군" required error={errors.region}>
          <select
            id="region"
            className={inputClass}
            value={state.region}
            onChange={(e) => update({ region: e.target.value as FormState["region"] })}
            {...errorProps("region", errors.region)}
          >
            <option value="">선택해 주세요</option>
            {GANGWON_REGIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </Field>
        <Field id="category" label="업종" required error={errors.category}>
          <select
            id="category"
            className={inputClass}
            value={state.category}
            onChange={(e) => update({ category: e.target.value as FormState["category"] })}
            {...errorProps("category", errors.category)}
          >
            <option value="">선택해 주세요</option>
            {BUSINESS_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABELS[c]}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field id="categoryDetail" label="업종 상세" hint="예: 오션뷰 카페, 막국수 전문점" error={errors.categoryDetail}>
        <input
          id="categoryDetail"
          className={inputClass}
          value={state.categoryDetail}
          maxLength={50}
          onChange={(e) => update({ categoryDetail: e.target.value })}
          {...errorProps("categoryDetail", errors.categoryDetail)}
        />
      </Field>

      <Field
        id="description"
        label="업체 소개"
        required
        hint="어떤 가게인지, 무엇이 자랑인지 10자 이상 적어 주세요."
        error={errors.description}
      >
        <textarea
          id="description"
          className={`${inputClass} min-h-28`}
          value={state.description}
          maxLength={1000}
          onChange={(e) => update({ description: e.target.value })}
          {...errorProps("description", errors.description)}
        />
        <p className="mt-1 text-right text-xs text-slate-500">{state.description.length} / 1000</p>
      </Field>

      <Field id="address" label="주소" error={errors["coreInfo.address"]}>
        <input
          id="address"
          className={inputClass}
          value={state.address}
          onChange={(e) => update({ address: e.target.value })}
          {...errorProps("address", errors["coreInfo.address"])}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="phone" label="전화번호" error={errors["coreInfo.phone"]}>
          <input
            id="phone"
            type="tel"
            className={inputClass}
            value={state.phone}
            onChange={(e) => update({ phone: e.target.value })}
            {...errorProps("phone", errors["coreInfo.phone"])}
          />
        </Field>
        <Field id="hours" label="영업시간" hint="예: 매일 10:00 - 21:00" error={errors["coreInfo.hours"]}>
          <input
            id="hours"
            className={inputClass}
            value={state.hours}
            onChange={(e) => update({ hours: e.target.value })}
            {...errorProps("hours", errors["coreInfo.hours"])}
          />
        </Field>
      </div>

      <fieldset className="min-w-0">
        <legend className="mb-1 text-sm font-semibold text-slate-800">가격표</legend>
        <p className="mb-2 text-sm text-slate-500">메뉴나 상품 이름과 가격을 적어 주세요.</p>
        <ul className="space-y-2">
          {state.priceItems.map((item, i) => (
            <li key={i} className="flex min-w-0 gap-2">
              <input
                aria-label={`${i + 1}번째 항목 이름`}
                className={`${inputClass} flex-[2]`}
                placeholder="이름"
                value={item.name}
                onChange={(e) => setPrice(i, "name", e.target.value)}
              />
              <input
                aria-label={`${i + 1}번째 항목 가격`}
                className={`${inputClass} flex-1`}
                placeholder="가격"
                value={item.price}
                onChange={(e) => setPrice(i, "price", e.target.value)}
              />
              <button
                type="button"
                className="shrink-0 rounded-lg border border-slate-300 px-3 text-sm text-slate-700 hover:bg-slate-100"
                onClick={() => update({ priceItems: state.priceItems.filter((_, j) => j !== i) })}
              >
                삭제
              </button>
            </li>
          ))}
        </ul>
        {state.priceItems.length < MAX_PRICE_ITEMS && (
          <button
            type="button"
            className="mt-2 rounded-lg border border-dashed border-slate-400 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
            onClick={() => update({ priceItems: [...state.priceItems, { name: "", price: "" }] })}
          >
            + 항목 추가
          </button>
        )}
        <ErrorText id="priceItems-error" message={errors["coreInfo.priceItems"]} />
      </fieldset>

      <fieldset className="min-w-0">
        <legend className="mb-1 text-sm font-semibold text-slate-800">SNS 링크</legend>
        <p className="mb-2 text-sm text-slate-500">인스타그램, 블로그 주소 등 최대 {MAX_SNS}개</p>
        <ul className="space-y-2">
          {state.snsUrls.map((url, i) => (
            <li key={i} className="min-w-0">
              <div className="flex min-w-0 gap-2">
                <input
                  id={`sns-${i}`}
                  type="url"
                  aria-label={`${i + 1}번째 SNS 주소`}
                  className={inputClass}
                  placeholder="https://"
                  value={url}
                  onChange={(e) => setSns(i, e.target.value)}
                  {...errorProps(`sns-${i}`, errors[`coreInfo.snsUrls.${i}`])}
                />
                <button
                  type="button"
                  className="shrink-0 rounded-lg border border-slate-300 px-3 text-sm text-slate-700 hover:bg-slate-100"
                  onClick={() => update({ snsUrls: state.snsUrls.filter((_, j) => j !== i) })}
                >
                  삭제
                </button>
              </div>
              <ErrorText id={`sns-${i}-error`} message={errors[`coreInfo.snsUrls.${i}`]} />
            </li>
          ))}
        </ul>
        {state.snsUrls.length < MAX_SNS && (
          <button
            type="button"
            className="mt-2 rounded-lg border border-dashed border-slate-400 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
            onClick={() => update({ snsUrls: [...state.snsUrls, ""] })}
          >
            + 링크 추가
          </button>
        )}
      </fieldset>
    </div>
  );
}
