import { Image, Pressable, StyleSheet, View } from 'react-native'

import { pickPinNotice, type FacilityPin } from '@/features/search/noticeFilter'
import type { Coordinates, School } from '@/shared/api/types'
import { getNoticeStatus } from '@/shared/notices/noticeStatus'
import { colors } from '@/shared/theme/colors'
import { borderWidth, radius, shadows } from '@/shared/theme/layout'
import { AppText } from '@/shared/ui/AppText'

// 핀과 학교 이름이 화면 밖으로 잘리지 않게 비워 두는 여백
const mapPadding = { top: 72, right: 70, bottom: 32, left: 70 }

type NoticeMapProps = {
  pins: readonly FacilityPin[]
  mySchool: School
  /** 목록 시트에 가리지 않는 지도 크기 */
  width: number
  height: number
  onPressPin: (pin: FacilityPin) => void
}

/** 모든 위치가 들어오도록 위도·경도를 화면 좌표로 바꾸는 함수를 만든다. */
function createProjection(points: readonly Coordinates[], width: number, height: number) {
  const latitudes = points.map(({ latitude }) => latitude)
  const longitudes = points.map(({ longitude }) => longitude)
  const north = Math.max(...latitudes)
  const south = Math.min(...latitudes)
  const west = Math.min(...longitudes)
  const east = Math.max(...longitudes)
  const innerWidth = width - mapPadding.left - mapPadding.right
  const innerHeight = height - mapPadding.top - mapPadding.bottom

  /** 범위 안의 위치를 0~1로 준다. 한 점뿐이면 가운데다. */
  const ratio = (value: number, from: number, to: number) =>
    from === to ? 0.5 : (value - from) / (to - from)

  return ({ latitude, longitude }: Coordinates) => ({
    left: mapPadding.left + innerWidth * ratio(longitude, west, east),
    top: mapPadding.top + innerHeight * ratio(latitude, north, south),
  })
}

/**
 * 시설 핀과 내 학교를 위치에 맞춰 보여 준다.
 * 지도 키를 넣기 전까지 배경 지도 자리는 비어 있다.
 */
export function NoticeMap({ pins, mySchool, width, height, onPressPin }: NoticeMapProps) {
  const now = new Date()
  const points = [...pins.map(({ facility }) => facility), mySchool].flatMap(
    ({ coordinates }) => coordinates ?? [],
  )
  const project = createProjection(points, width, height)

  return (
    <View style={styles.map}>
      {mySchool.coordinates && (
        <View
          accessible
          accessibilityLabel={`내 학교, ${mySchool.name}`}
          style={[styles.school, project(mySchool.coordinates)]}
        >
          <Image source={require('@/shared/assets/school.png')} style={styles.schoolImage} />
          <AppText variant="mapLabel">{mySchool.name}</AppText>
        </View>
      )}
      {pins.map((pin) => {
        const { facility, notices } = pin
        const notice = pickPinNotice(notices, now)
        if (!facility.coordinates || !notice) return null
        const status = getNoticeStatus(notice, now)
        const isMine = facility.schoolId === mySchool.id
        const textColor = isMine ? 'page' : 'ink'
        const accessibilityLabel = [
          notices.length > 1 ? `${facility.name}, 모집 ${notices.length}건` : notice.title,
          status.label,
          isMine && '내 학교',
        ]
          .filter(Boolean)
          .join(', ')

        return (
          <Pressable
            key={facility.id}
            accessibilityRole="button"
            accessibilityLabel={accessibilityLabel}
            onPress={() => onPressPin(pin)}
            style={[styles.pin, isMine && styles.pinMine, project(facility.coordinates)]}
          >
            <AppText variant="captionStrong" color={textColor}>
              {facility.name}
            </AppText>
            <AppText variant="pinDate" color={textColor}>
              {status.label}
            </AppText>
            <View style={[styles.pinTip, isMine && styles.pinMine]} />
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  map: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
    backgroundColor: colors.band,
  },
  school: {
    position: 'absolute',
    transform: [{ translateX: '-50%' }, { translateY: '-50%' }],
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 3,
    paddingLeft: 4,
    paddingRight: 8,
    borderWidth: borderWidth.strong,
    borderStyle: 'dashed',
    borderColor: colors.ink,
    borderRadius: 16,
    backgroundColor: colors.page,
  },
  schoolImage: {
    width: 22,
    height: 22,
  },
  pin: {
    position: 'absolute',
    // 아래 꼭지가 시설 위치를 가리킨다.
    transform: [{ translateX: '-50%' }, { translateY: '-100%' }],
    minHeight: 48,
    paddingTop: 5,
    paddingHorizontal: 12,
    paddingBottom: 6,
    borderWidth: borderWidth.strong,
    borderColor: colors.ink,
    borderRadius: radius.pin,
    backgroundColor: colors.page,
    boxShadow: shadows.pin,
  },
  pinMine: {
    backgroundColor: colors.ink,
  },
  pinTip: {
    position: 'absolute',
    bottom: -6,
    left: '50%',
    width: 10,
    height: 10,
    borderColor: colors.ink,
    borderRightWidth: borderWidth.strong,
    borderBottomWidth: borderWidth.strong,
    backgroundColor: colors.page,
    transform: [{ rotate: '45deg' }],
  },
})
