import { useRouter } from 'expo-router'
import { useState } from 'react'
import { FlatList, StyleSheet, View, type LayoutRectangle } from 'react-native'

import { MenuTopBar } from '@/features/menu/MenuTopBar'
import { buildFacilityPins, filterNotices, type FacilityPin } from '@/features/search/noticeFilter'
import { NoticeMap } from '@/features/search/NoticeMap'
import { NoticeRow } from '@/features/search/NoticeRow'
import { getHalfOffset, NoNoticeView, NoticeSheet } from '@/features/search/NoticeSheet'
import { SearchControls, type SearchView } from '@/features/search/SearchControls'
import type { Member, Notice, Region, School } from '@/shared/api/types'
import { RegionPicker } from '@/shared/conditions/RegionPicker'
import { SchoolPicker } from '@/shared/conditions/SchoolPicker'
import { useNotices } from '@/shared/notices/useNotices'
import { useMember } from '@/shared/session/SessionProvider'
import { colors } from '@/shared/theme/colors'
import { borderWidth, layout } from '@/shared/theme/layout'
import { AppText } from '@/shared/ui/AppText'
import { LoadingView } from '@/shared/ui/LoadingView'
import { LoadFailedView } from '@/shared/ui/MessageView'
import { RefreshFailedBar } from '@/shared/ui/RefreshFailedBar'

/** 모집 검색 화면. 지도와 게시판이 같은 조건을 함께 쓴다. */
export function SearchScreen() {
  const member = useMember()
  return member && <MemberSearchScreen member={member} />
}

/** 가입한 학생의 모집 검색. */
function MemberSearchScreen({ member }: { member: Member }) {
  const notices = useNotices()
  const [view, setView] = useState<SearchView>('map')
  // 고르지 않으면 저장한 학교를 쓴다. 여기서 골라도 저장한 학교는 바뀌지 않는다.
  const [pickedSchool, setPickedSchool] = useState<School | null>(null)
  const [region, setRegion] = useState<Region | null>(null)
  const [includesClosed, setIncludesClosed] = useState(false)
  const [openPicker, setOpenPicker] = useState<SearchPicker>(null)
  const school = pickedSchool ?? member.school
  const closePicker = () => setOpenPicker(null)

  const filter = { schoolId: school.id, region, includesClosed }
  const matchedNotices = notices.data && filterNotices(notices.data, filter, new Date())

  return (
    <View style={styles.screen}>
      <MenuTopBar />
      <SearchControls
        schoolName={school.name}
        regionName={region?.label ?? '전체 지역'}
        includesClosed={includesClosed}
        view={view}
        onOpenSchools={() => setOpenPicker('school')}
        onOpenRegions={() => setOpenPicker('region')}
        onToggleClosed={() => setIncludesClosed(!includesClosed)}
        onChangeView={setView}
      />
      {notices.isRefetchError && (
        <RefreshFailedBar
          loadedAt={notices.dataUpdatedAt}
          isRetrying={notices.isFetching}
          onRetry={() => void notices.refetch()}
        />
      )}

      {matchedNotices ? (
        view === 'map' ? (
          <MapResults notices={matchedNotices} mySchool={member.school} />
        ) : (
          <BoardResults notices={matchedNotices} />
        )
      ) : notices.isError ? (
        <LoadFailedView
          title="모집 공고를 불러오지 못했어요"
          onRetry={() => void notices.refetch()}
        />
      ) : (
        <LoadingView />
      )}

      <SchoolPicker
        isOpen={openPicker === 'school'}
        selectedId={school.id}
        onSelect={setPickedSchool}
        onClose={closePicker}
      />
      <RegionPicker
        mode="single"
        title="지역 선택"
        isOpen={openPicker === 'region'}
        selected={region}
        onSelect={setRegion}
        onClose={closePicker}
      />
    </View>
  )
}

type SearchPicker = 'school' | 'region' | null

/** 공고 상세를 여는 함수를 준다. */
function useOpenNotice() {
  const router = useRouter()
  return ({ id }: Notice) =>
    router.push({ pathname: '/notices/[noticeId]', params: { noticeId: id } })
}

/** 지도와 그 아래 목록 시트. */
function MapResults({ notices, mySchool }: { notices: readonly Notice[]; mySchool: School }) {
  const openNotice = useOpenNotice()
  const [area, setArea] = useState<LayoutRectangle | null>(null)
  const [facilityId, setFacilityId] = useState<string | null>(null)
  const pins = buildFacilityPins(notices, new Date())
  // 조건을 바꿔 핀이 사라지면 전체 목록으로 돌아간다.
  const openPin = pins.find(({ facility }) => facility.id === facilityId)
  const facilityCount = new Set(notices.flatMap(({ facilities }) => facilities.map(({ id }) => id)))
    .size

  /** 공고가 하나면 상세를 열고, 여럿이면 시트에서 고르게 한다. */
  function pressPin({ facility, notices: pinNotices }: FacilityPin) {
    const [firstNotice] = pinNotices
    if (pinNotices.length === 1 && firstNotice) openNotice(firstNotice)
    else setFacilityId(facility.id)
  }

  return (
    <View style={styles.mapArea} onLayout={({ nativeEvent }) => setArea(nativeEvent.layout)}>
      {area && (
        <>
          <NoticeMap
            pins={pins}
            mySchool={mySchool}
            width={area.width}
            height={getHalfOffset(area.height)}
            onPressPin={pressPin}
          />
          <NoticeSheet
            key={area.height}
            title={
              openPin
                ? `${openPin.facility.name} 모집 ${openPin.notices.length}건`
                : `모집 ${facilityCount}곳`
            }
            notices={openPin?.notices ?? notices}
            areaHeight={area.height}
            onClearFacility={openPin && (() => setFacilityId(null))}
            onPressNotice={openNotice}
          />
        </>
      )}
    </View>
  )
}

/** 게시일 최신순 공고 목록. */
function BoardResults({ notices }: { notices: readonly Notice[] }) {
  const openNotice = useOpenNotice()

  return (
    <>
      <View style={styles.boardHead}>
        <AppText variant="sectionTitle" accessibilityRole="header">
          {`모집 ${notices.length}건`}
        </AppText>
        <AppText variant="posted" color="sub">
          게시일 최신순
        </AppText>
      </View>
      <FlatList
        data={notices}
        keyExtractor={({ id }) => id}
        contentContainerStyle={styles.boardList}
        ListEmptyComponent={<NoNoticeView />}
        renderItem={({ item, index }) => (
          <NoticeRow
            hasPostedDate
            notice={item}
            isFirst={index === 0}
            onPress={() => openNotice(item)}
          />
        )}
      />
    </>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.page,
  },
  mapArea: {
    flex: 1,
    overflow: 'hidden',
  },
  boardHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingTop: 4,
    paddingHorizontal: layout.screenPadding,
    paddingBottom: 10,
    borderBottomWidth: borderWidth.strong,
    borderBottomColor: colors.ink,
  },
  boardList: {
    flexGrow: 1,
  },
})
