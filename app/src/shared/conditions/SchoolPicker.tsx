import { useQuery } from '@tanstack/react-query'
import { FlatList } from 'react-native'

import { api } from '@/shared/api/api'
import type { School } from '@/shared/api/types'
import { LoadingView } from '@/shared/ui/LoadingView'
import { LoadFailedView } from '@/shared/ui/MessageView'
import { OptionRow } from '@/shared/ui/OptionRow'
import { PickerModal } from '@/shared/ui/PickerModal'

type SchoolPickerProps = {
  isOpen: boolean
  selectedId?: string
  onSelect: (school: School) => void
  onClose: () => void
}

/** 학교 한 곳을 고르는 화면. 고르면 바로 닫는다. */
export function SchoolPicker({ isOpen, selectedId, onSelect, onClose }: SchoolPickerProps) {
  const schools = useQuery({ queryKey: ['schools'], queryFn: api.listSchools, enabled: isOpen })

  return (
    <PickerModal title="학교 선택" isOpen={isOpen} onBack={onClose}>
      {schools.data ? (
        <FlatList
          data={schools.data}
          keyExtractor={({ id }) => id}
          renderItem={({ item }) => (
            <OptionRow
              role="radio"
              label={item.name}
              isSelected={item.id === selectedId}
              onPress={() => {
                onSelect(item)
                onClose()
              }}
            />
          )}
        />
      ) : schools.isError ? (
        <LoadFailedView
          title="학교 목록을 불러오지 못했어요"
          onRetry={() => void schools.refetch()}
        />
      ) : (
        <LoadingView />
      )}
    </PickerModal>
  )
}
