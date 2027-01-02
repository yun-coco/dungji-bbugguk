import { Pressable, StyleSheet, View } from 'react-native'

import { colors } from '@/shared/theme/colors'
import { borderWidth, layout, radius, shadows } from '@/shared/theme/layout'
import { AppText } from '@/shared/ui/AppText'
import { Icon } from '@/shared/ui/Icon'

export type SearchView = 'map' | 'board'

const viewOptions = [
  { view: 'map', label: '지도' },
  { view: 'board', label: '게시판' },
] as const

type SearchControlsProps = {
  schoolName: string
  regionName: string
  includesClosed: boolean
  view: SearchView
  onOpenSchools: () => void
  onOpenRegions: () => void
  onToggleClosed: () => void
  onChangeView: (view: SearchView) => void
}

/** 학교·지역 필터, 마감 포함, 지도·게시판 전환. */
export function SearchControls({
  schoolName,
  regionName,
  includesClosed,
  view,
  onOpenSchools,
  onOpenRegions,
  onToggleClosed,
  onChangeView,
}: SearchControlsProps) {
  return (
    <View style={styles.controls}>
      <View style={styles.searchPill}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`학교 필터: ${schoolName}`}
          onPress={onOpenSchools}
          style={[styles.filter, styles.schoolFilter]}
        >
          <Icon name="search" size={18} />
          <AppText variant="value" numberOfLines={1} style={styles.filterText}>
            {schoolName}
          </AppText>
          <Icon name="down" size={12} />
        </Pressable>
        <View style={styles.separator} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`지역 필터: ${regionName}`}
          onPress={onOpenRegions}
          style={styles.filter}
        >
          <AppText variant="value" numberOfLines={1} style={styles.filterText}>
            {regionName}
          </AppText>
          <Icon name="down" size={12} />
        </Pressable>
      </View>

      <View style={styles.row}>
        <Pressable
          accessibilityRole="switch"
          accessibilityLabel="마감 포함"
          accessibilityState={{ checked: includesClosed }}
          onPress={onToggleClosed}
          style={styles.closedToggle}
        >
          <View style={[styles.ring, includesClosed && styles.ringOn]}>
            {includesClosed && <Icon name="check" size={12} color="page" />}
          </View>
          <AppText
            variant={includesClosed ? 'label' : 'labelQuiet'}
            color={includesClosed ? 'ink' : 'sub'}
          >
            마감 포함
          </AppText>
        </Pressable>

        <View style={styles.viewSwitch}>
          <View style={styles.viewSwitchBackground} />
          {viewOptions.map((option) => {
            const isSelected = option.view === view
            return (
              <Pressable
                key={option.view}
                accessibilityRole="button"
                accessibilityLabel={`${option.label} 보기`}
                accessibilityState={{ selected: isSelected }}
                onPress={() => onChangeView(option.view)}
                style={styles.viewButton}
              >
                {/* collapsable이 없으면 Android에서 전환할 때 둥근 모서리가 사라진다. */}
                <View
                  collapsable={false}
                  style={[styles.viewPill, isSelected && styles.viewPillOn]}
                >
                  <AppText variant="label" color={isSelected ? 'page' : 'sub'}>
                    {option.label}
                  </AppText>
                </View>
              </Pressable>
            )
          })}
        </View>
      </View>
    </View>
  )
}

// 보이는 알약은 35.2, 누르는 영역은 44다.
const viewPillInset = 4.4

const styles = StyleSheet.create({
  controls: {
    gap: 10,
    paddingHorizontal: layout.screenPadding,
    paddingBottom: 8,
    backgroundColor: colors.page,
  },
  searchPill: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: borderWidth.thin,
    borderColor: colors.line,
    borderRadius: radius.searchPill,
    backgroundColor: colors.page,
    boxShadow: shadows.searchPill,
  },
  filter: {
    flex: 1,
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 12,
  },
  schoolFilter: {
    flex: 1.25,
  },
  filterText: {
    flexShrink: 1,
  },
  separator: {
    width: 1,
    height: 24,
    backgroundColor: colors.edge,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closedToggle: {
    height: layout.touchSize,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingRight: 4,
  },
  ring: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.sub,
    borderRadius: radius.full,
  },
  ringOn: {
    borderColor: colors.ink,
    backgroundColor: colors.ink,
  },
  viewSwitch: {
    flexDirection: 'row',
  },
  viewSwitchBackground: {
    position: 'absolute',
    top: viewPillInset,
    right: 0,
    bottom: viewPillInset,
    left: 0,
    borderRadius: radius.full,
    backgroundColor: colors.band,
  },
  viewButton: {
    width: 78,
    height: layout.touchSize,
    paddingVertical: viewPillInset,
  },
  viewPill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
  },
  viewPillOn: {
    backgroundColor: colors.ink,
  },
})
