import { useRef, useState } from 'react'
import {
  Animated,
  Easing,
  FlatList,
  Pressable,
  StyleSheet,
  View,
  type GestureResponderEvent,
} from 'react-native'

import { NoticeRow } from '@/features/search/NoticeRow'
import type { Notice } from '@/shared/api/types'
import { colors } from '@/shared/theme/colors'
import { layout, radius, shadows } from '@/shared/theme/layout'
import { AppText } from '@/shared/ui/AppText'
import { Icon } from '@/shared/ui/Icon'
import { MessageView } from '@/shared/ui/MessageView'
import { useReducedMotion } from '@/shared/ui/useReducedMotion'

/** 시트 머리(손잡이와 건수)의 높이. 가장 낮출 때 이만큼 남는다. */
const headHeight = 56
/** 이보다 적게 움직이면 끌기가 아니라 누르기로 본다. */
const tapDistance = 6
const snapDuration = 250

/** 처음에 시트가 놓이는 자리. 시안의 256을 쓰되 낮은 화면에서는 줄인다. */
export function getHalfOffset(areaHeight: number) {
  return Math.min(256, areaHeight * 0.45)
}

type NoticeSheetProps = {
  title: string
  notices: readonly Notice[]
  /** 지도 영역의 높이. 시트가 움직이는 범위다. */
  areaHeight: number
  /** 있으면 시설 하나만 보는 중이며, 닫기를 누르면 전체 목록으로 돌아간다. */
  onClearFacility?: () => void
  onPressNotice: (notice: Notice) => void
}

/** 지도 아래에서 끌어올려 보는 공고 목록. */
export function NoticeSheet({
  title,
  notices,
  areaHeight,
  onClearFacility,
  onPressNotice,
}: NoticeSheetProps) {
  const isReducedMotion = useReducedMotion()
  const halfOffset = getHalfOffset(areaHeight)
  const snapOffsets = [0, halfOffset, areaHeight - headHeight]
  const [offset, setOffset] = useState(halfOffset)
  const [translateY] = useState(() => new Animated.Value(halfOffset))
  const dragStart = useRef({ pageY: 0, offset: halfOffset })

  /** 정해진 자리로 시트를 옮긴다. */
  function snapTo(nextOffset: number) {
    setOffset(nextOffset)
    Animated.timing(translateY, {
      toValue: nextOffset,
      duration: isReducedMotion ? 0 : snapDuration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start()
  }

  /** 손잡이를 누르면 끝까지 올리고, 이미 올라가 있으면 처음 자리로 내린다. */
  function toggle() {
    snapTo(offset === 0 ? halfOffset : 0)
  }

  /** 손가락을 따라간 시트 위치. 움직이는 범위를 벗어나지 않는다. */
  function getDraggedOffset({ nativeEvent }: GestureResponderEvent) {
    const nextOffset = dragStart.current.offset + nativeEvent.pageY - dragStart.current.pageY
    return Math.min(Math.max(nextOffset, 0), areaHeight - headHeight)
  }

  /** 손을 떼면 가장 가까운 자리로 보낸다. */
  function endDrag(event: GestureResponderEvent) {
    if (Math.abs(event.nativeEvent.pageY - dragStart.current.pageY) < tapDistance) {
      toggle()
      return
    }
    const draggedOffset = getDraggedOffset(event)
    snapTo(
      snapOffsets.reduce((nearest, candidate) =>
        Math.abs(candidate - draggedOffset) < Math.abs(nearest - draggedOffset)
          ? candidate
          : nearest,
      ),
    )
  }

  return (
    <Animated.View style={[styles.sheet, { height: areaHeight, transform: [{ translateY }] }]}>
      <View
        onStartShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={({ nativeEvent }) => {
          dragStart.current = { pageY: nativeEvent.pageY, offset }
        }}
        onResponderMove={(event) => translateY.setValue(getDraggedOffset(event))}
        onResponderRelease={endDrag}
        style={styles.head}
      >
        <View
          accessible
          accessibilityRole="button"
          accessibilityLabel={offset === 0 ? '목록 시트 내리기' : '목록 시트 끌어올리기'}
          onAccessibilityTap={toggle}
          style={styles.handle}
        >
          <View style={styles.handleBar} />
        </View>
        <View style={styles.titleRow}>
          <AppText variant="captionStrong" color="sub" accessibilityRole="header">
            {title}
          </AppText>
          {onClearFacility && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="전체 목록 보기"
              onPress={onClearFacility}
              style={styles.clear}
            >
              <Icon name="remove" size={14} color="sub" />
            </Pressable>
          )}
        </View>
      </View>
      <FlatList
        data={notices}
        keyExtractor={({ id }) => id}
        // 화면 아래로 내려간 만큼 비워 마지막 공고까지 볼 수 있게 한다.
        contentContainerStyle={{ paddingBottom: offset }}
        ListEmptyComponent={<NoNoticeView />}
        renderItem={({ item, index }) => (
          <NoticeRow notice={item} isFirst={index === 0} onPress={() => onPressNotice(item)} />
        )}
      />
    </Animated.View>
  )
}

/** 조건에 맞는 공고가 없을 때의 안내. 지도와 게시판이 함께 쓴다. */
export function NoNoticeView() {
  return (
    <MessageView
      title="조건에 맞는 모집이 없어요"
      description="위에서 학교나 지역을 바꿔 다시 찾아보세요."
    />
  )
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    top: 0,
    right: 0,
    left: 0,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    backgroundColor: colors.page,
    boxShadow: shadows.sheet,
  },
  head: {
    height: headHeight,
  },
  handle: {
    height: layout.touchSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handleBar: {
    width: 40,
    height: 4,
    marginBottom: 14,
    borderRadius: 2,
    backgroundColor: colors.sub,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: -14,
    paddingHorizontal: layout.screenPadding,
  },
  clear: {
    width: layout.touchSize,
    height: layout.touchSize,
    alignItems: 'center',
    justifyContent: 'center',
    // 아이콘은 화면 여백에 맞추고, 누르는 영역은 머리 높이를 바꾸지 않게 넘긴다.
    marginRight: -15,
    marginVertical: -14,
  },
})
