import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { FlatList } from 'react-native'

import { api } from '@/shared/api/api'
import type { Region, RegionGroup } from '@/shared/api/types'
import { layout } from '@/shared/theme/layout'
import { BottomActionBar } from '@/shared/ui/BottomActionBar'
import { Button } from '@/shared/ui/Button'
import { LoadingView } from '@/shared/ui/LoadingView'
import { LoadFailedView } from '@/shared/ui/MessageView'
import { OptionRow } from '@/shared/ui/OptionRow'
import { PickerModal } from '@/shared/ui/PickerModal'

type RegionPickerProps = {
  title: string
  isOpen: boolean
  onClose: () => void
} & (
  | {
      /** 연고지역: 여러 곳을 고르고 선택 완료를 누른다. */
      mode: 'multiple'
      selected: readonly Region[]
      onSubmit: (regions: readonly Region[]) => void
    }
  | {
      /** 검색 필터: 한 곳이나 전체 지역을 고르면 바로 닫는다. */
      mode: 'single'
      selected: Region | null
      onSelect: (region: Region | null) => void
    }
)

/** 시·도를 연 뒤 시·군·구를 고르는 화면. */
export function RegionPicker(props: RegionPickerProps) {
  // 열 때마다 저장된 값에서 새로 시작하도록 안쪽을 새로 만든다.
  return props.isOpen ? <OpenRegionPicker {...props} /> : null
}

/** 열려 있는 동안의 지역 고르기. */
function OpenRegionPicker(props: RegionPickerProps) {
  const { title, onClose, mode } = props
  const groups = useQuery({ queryKey: ['regionGroups'], queryFn: api.listRegionGroups })
  const [openGroup, setOpenGroup] = useState<RegionGroup | null>(null)
  const [draft, setDraft] = useState<readonly Region[]>(() =>
    props.mode === 'multiple' ? props.selected : props.selected ? [props.selected] : [],
  )
  const draftCodes = new Set(draft.map(({ code }) => code))

  /** 한 곳 고르기는 바로 끝내고, 여러 곳 고르기는 넣고 뺀다. */
  function pressRegion(region: Region) {
    if (props.mode === 'single') {
      props.onSelect(region)
      onClose()
      return
    }
    setDraft(
      draftCodes.has(region.code)
        ? draft.filter(({ code }) => code !== region.code)
        : [...draft, region],
    )
  }

  const listStyle = { paddingBottom: mode === 'multiple' ? layout.bottomFade + 8 : 0 }

  return (
    <PickerModal
      title={openGroup?.name ?? title}
      isOpen
      onBack={openGroup ? () => setOpenGroup(null) : onClose}
    >
      {groups.data ? (
        openGroup ? (
          <FlatList
            key={openGroup.code}
            data={openGroup.regions}
            extraData={draft}
            keyExtractor={({ code }) => code}
            contentContainerStyle={listStyle}
            renderItem={({ item }) => (
              <OptionRow
                role={mode === 'single' ? 'radio' : 'checkbox'}
                label={item.label}
                isSelected={draftCodes.has(item.code)}
                onPress={() => pressRegion(item)}
              />
            )}
          />
        ) : (
          <FlatList
            key="groups"
            data={groups.data}
            extraData={draft}
            keyExtractor={({ code }) => code}
            contentContainerStyle={listStyle}
            ListHeaderComponent={
              props.mode === 'single' ? (
                <OptionRow
                  role="radio"
                  label="전체 지역"
                  isSelected={draft.length === 0}
                  onPress={() => {
                    props.onSelect(null)
                    onClose()
                  }}
                />
              ) : undefined
            }
            renderItem={({ item }) => {
              const count = item.regions.filter(({ code }) => draftCodes.has(code)).length
              return (
                <OptionRow
                  role="button"
                  label={item.name}
                  hint={count > 0 ? `${count}곳 선택` : undefined}
                  onPress={() => setOpenGroup(item)}
                />
              )
            }}
          />
        )
      ) : groups.isError ? (
        <LoadFailedView
          title="지역 목록을 불러오지 못했어요"
          onRetry={() => void groups.refetch()}
        />
      ) : (
        <LoadingView />
      )}
      {props.mode === 'multiple' && groups.data && (
        <BottomActionBar>
          <Button
            label="선택 완료"
            onPress={() => {
              props.onSubmit(draft)
              onClose()
            }}
          />
        </BottomActionBar>
      )}
    </PickerModal>
  )
}
