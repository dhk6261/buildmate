"use client";

import { Plus, X } from "lucide-react";
import { BUSINESS_CATEGORIES, GANGWON_REGIONS } from "@/lib/design-schema";
import type { FieldErrors, FormState } from "@/lib/ui/form-state";
import { CATEGORY_LABELS } from "@/lib/ui/labels";
import { ErrorText, Field, errorProps, inputClass } from "@/components/ui/fields";
import { FieldGroup, addRowClass, removeRowClass } from "./FieldGroup";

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
    <div className="space-y-6">
      <FieldGroup title="기본 정보" description="홈페이지 제목과 첫 화면 소개에 쓰입니다.">
        <div className="grid gap-4 sm:grid-cols-2">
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
          <Field id="categoryDetail" label="업종 상세" error={errors.categoryDetail}>
            <input
              id="categoryDetail"
              className={inputClass}
              placeholder="예: 오션뷰 카페"
              value={state.categoryDetail}
              maxLength={50}
              onChange={(e) => update({ categoryDetail: e.target.value })}
              {...errorProps("categoryDetail", errors.categoryDetail)}
            />
          </Field>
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
          <p className="mt-1 text-right text-xs text-muted">{state.description.length} / 1000</p>
        </Field>
      </FieldGroup>

      <FieldGroup title="연락처" description="홈페이지 하단과 문의 섹션에 표시됩니다.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="address" label="주소" error={errors["coreInfo.address"]}>
            <input
              id="address"
              className={inputClass}
              value={state.address}
              onChange={(e) => update({ address: e.target.value })}
              {...errorProps("address", errors["coreInfo.address"])}
            />
          </Field>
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
          <Field id="hours" label="영업시간" error={errors["coreInfo.hours"]}>
            <input
              id="hours"
              className={inputClass}
              placeholder="예: 매일 10:00 - 21:00"
              value={state.hours}
              onChange={(e) => update({ hours: e.target.value })}
              {...errorProps("hours", errors["coreInfo.hours"])}
            />
          </Field>
        </div>
      </FieldGroup>

      <FieldGroup title="가격표" description="메뉴·가격 섹션에 입력한 그대로 들어갑니다.">
        <fieldset className="min-w-0">
          <legend className="sr-only">가격표</legend>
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
                  className={removeRowClass}
                  onClick={() => update({ priceItems: state.priceItems.filter((_, j) => j !== i) })}
                >
                  <X size={16} aria-hidden="true" />
                  <span className="sr-only">{i + 1}번째 항목 삭제</span>
                </button>
              </li>
            ))}
          </ul>
          {state.priceItems.length < MAX_PRICE_ITEMS && (
            <button
              type="button"
              className={addRowClass}
              onClick={() => update({ priceItems: [...state.priceItems, { name: "", price: "" }] })}
            >
              <Plus size={16} aria-hidden="true" /> 항목 추가
            </button>
          )}
          <ErrorText id="priceItems-error" message={errors["coreInfo.priceItems"]} />
        </fieldset>
      </FieldGroup>

      <FieldGroup title="SNS 링크" description={`인스타그램·블로그 주소를 최대 ${MAX_SNS}개까지 넣으면 홈페이지에 연결됩니다.`}>
        <fieldset className="min-w-0">
          <legend className="sr-only">SNS 링크</legend>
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
                    className={removeRowClass}
                    onClick={() => update({ snsUrls: state.snsUrls.filter((_, j) => j !== i) })}
                  >
                    <X size={16} aria-hidden="true" />
                    <span className="sr-only">{i + 1}번째 링크 삭제</span>
                  </button>
                </div>
                <ErrorText id={`sns-${i}-error`} message={errors[`coreInfo.snsUrls.${i}`]} />
              </li>
            ))}
          </ul>
          {state.snsUrls.length < MAX_SNS && (
            <button type="button" className={addRowClass} onClick={() => update({ snsUrls: [...state.snsUrls, ""] })}>
              <Plus size={16} aria-hidden="true" /> 링크 추가
            </button>
          )}
        </fieldset>
      </FieldGroup>
    </div>
  );
}
