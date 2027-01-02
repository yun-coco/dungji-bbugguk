import { useState } from 'react'

import type { Region, School } from '@/shared/api/types'
import { RegionPicker } from '@/shared/conditions/RegionPicker'
import { SchoolPicker } from '@/shared/conditions/SchoolPicker'
import { FormField } from '@/shared/ui/FormField'
import { MultiSelectField } from '@/shared/ui/MultiSelectField'
import { SelectField } from '@/shared/ui/SelectField'

type ConditionFieldsProps = {
  school: School | null
  regions: readonly Region[]
  onChangeSchool: (school: School) => void
  onChangeRegions: (regions: readonly Region[]) => void
  /** 가입할 때만 필수·선택 태그를 붙인다. */
  hasRequirementTags?: boolean
}

/** 알림 대상을 정하는 학교와 연고지역 입력 항목. 가입과 알림 설정이 함께 쓴다. */
export function ConditionFields({
  school,
  regions,
  onChangeSchool,
  onChangeRegions,
  hasRequirementTags = false,
}: ConditionFieldsProps) {
  const [openPicker, setOpenPicker] = useState<'school' | 'region' | null>(null)
  const closePicker = () => setOpenPicker(null)

  return (
    <>
      <FormField title="학교" requirement={hasRequirementTags ? 'required' : undefined}>
        <SelectField
          value={school?.name}
          placeholder="학교를 선택해 주세요"
          accessibilityLabel={hasRequirementTags ? '학교 선택, 필수' : '학교 수정'}
          onPress={() => setOpenPicker('school')}
        />
      </FormField>

      <FormField
        title="연고지역"
        requirement={hasRequirementTags ? 'optional' : undefined}
        hint="복수선택 가능"
      >
        <MultiSelectField
          items={regions.map(({ code, label }) => ({ id: code, label }))}
          placeholder="시·군·구를 선택해 주세요"
          accessibilityLabel="연고지역 추가: 시·군·구 선택"
          onOpen={() => setOpenPicker('region')}
          onRemove={(id) => onChangeRegions(regions.filter(({ code }) => code !== id))}
        />
      </FormField>

      <SchoolPicker
        isOpen={openPicker === 'school'}
        selectedId={school?.id}
        onSelect={onChangeSchool}
        onClose={closePicker}
      />
      <RegionPicker
        mode="multiple"
        title="연고지역 선택"
        isOpen={openPicker === 'region'}
        selected={regions}
        onSubmit={onChangeRegions}
        onClose={closePicker}
      />
    </>
  )
}
