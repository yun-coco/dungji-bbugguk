import { useRouter } from 'expo-router'
import { useState } from 'react'
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native'

import { InfoTable } from '@/features/notice/InfoTable'
import { MenuTopBar } from '@/features/menu/MenuTopBar'
import type { Notice } from '@/shared/api/types'
import { getNoticeStatus } from '@/shared/notices/noticeStatus'
import {
  formatCheckedAt,
  formatCost,
  formatDetailPeriod,
  formatLocation,
  formatRecruitRegions,
  formatSchools,
} from '@/shared/notices/noticeText'
import { useNotice } from '@/shared/notices/useNotices'
import { openLink } from '@/shared/openLink'
import { colors } from '@/shared/theme/colors'
import { layout, radius } from '@/shared/theme/layout'
import { AppText } from '@/shared/ui/AppText'
import { BottomActionBar } from '@/shared/ui/BottomActionBar'
import { Button } from '@/shared/ui/Button'
import { LoadingView } from '@/shared/ui/LoadingView'
import { LoadFailedView, MessageView } from '@/shared/ui/MessageView'
import { RefreshFailedBar } from '@/shared/ui/RefreshFailedBar'
import { StatusBadge } from '@/shared/ui/StatusBadge'

/** 모집 상세 화면. 지도·게시판·푸시가 모두 이 화면을 연다. */
export function NoticeDetailScreen({ noticeId }: { noticeId: string }) {
  const router = useRouter()
  const notice = useNotice(noticeId)

  /** 보던 목록으로 돌아간다. 푸시로 바로 열었다면 모집 검색을 연다. */
  function goBack() {
    if (router.canGoBack()) router.back()
    else router.replace('/')
  }

  return (
    <View style={styles.screen}>
      <MenuTopBar
        back={{ title: '목록', accessibilityLabel: '목록으로 돌아가기', onPress: goBack }}
      />
      {notice.isRefetchError && (
        <RefreshFailedBar
          loadedAt={notice.dataUpdatedAt}
          isRetrying={notice.isFetching}
          onRetry={() => void notice.refetch()}
        />
      )}
      {notice.data?.status === 'found' ? (
        <NoticeDetail notice={notice.data.notice} />
      ) : notice.data?.status === 'deleted' ? (
        <MessageView
          title="삭제된 공고예요"
          description="모집 검색에서 다른 공고를 찾아보세요."
          action={{ label: '모집 검색으로 가기', onPress: () => router.dismissTo('/') }}
        />
      ) : notice.isError ? (
        <LoadFailedView title="공고를 불러오지 못했어요" onRetry={() => void notice.refetch()} />
      ) : (
        <LoadingView />
      )}
    </View>
  )
}

/** 공고의 조건, 시설 사진, 출처와 원문 보기 버튼. */
function NoticeDetail({ notice }: { notice: Notice }) {
  const status = getNoticeStatus(notice, new Date())
  const homepageUrl = notice.facilities.find((facility) => facility.homepageUrl)?.homepageUrl
  const photos = notice.facilities.flatMap(({ name, photoUrls }) =>
    photoUrls.map((url) => ({ url, name })),
  )

  return (
    <>
      <ScrollView contentContainerStyle={styles.content}>
        <AppText variant="detailTitle" accessibilityRole="header" style={styles.title}>
          {notice.title}
        </AppText>
        <InfoTable
          rows={[
            {
              title: '상태',
              value: (
                <View style={styles.status}>
                  <StatusBadge size="table" kind={status.kind} label={status.label} />
                  {status.stage && <AppText variant="value">{status.stage}</AppText>}
                </View>
              ),
            },
            { title: '대상 학교', value: formatSchools(notice) },
            { title: '모집 지역', value: formatRecruitRegions(notice) },
            { title: '신청 기간', value: formatDetailPeriod(notice) },
            { title: '비용', value: formatCost(notice) },
            { title: '위치', value: formatLocation(notice) },
          ]}
        />
        {photos.map(({ url, name }) => (
          <FacilityPhoto key={url} url={url} facilityName={name} />
        ))}
        <View style={styles.origin}>
          <InfoTable
            rows={[
              {
                title: '출처 주소',
                value: homepageUrl ? (
                  <Pressable
                    accessibilityRole="link"
                    onPress={() => void openLink(homepageUrl)}
                    style={styles.link}
                  >
                    <AppText variant="labelQuiet" style={styles.linkText}>
                      {homepageUrl}
                    </AppText>
                  </Pressable>
                ) : (
                  '홈페이지 미확인'
                ),
              },
              { title: '마지막 확인', value: formatCheckedAt(new Date(notice.lastCheckedAt)) },
            ]}
          />
        </View>
      </ScrollView>
      <BottomActionBar>
        <Button
          label="원문 보기"
          accessibilityLabel="공식 홈페이지에서 원문 보기"
          accessibilityRole="link"
          onPress={() => void openLink(notice.sourceUrl)}
        />
      </BottomActionBar>
    </>
  )
}

/** 시설 사진 한 장. 불러오지 못하면 자리를 비우지 않고 뺀다. */
function FacilityPhoto({ url, facilityName }: { url: string; facilityName: string }) {
  const [hasFailed, setHasFailed] = useState(false)
  if (hasFailed) return null

  return (
    <Image
      accessible
      accessibilityLabel={`${facilityName} 사진`}
      source={{ uri: url }}
      onError={() => setHasFailed(true)}
      style={styles.photo}
    />
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.page,
  },
  content: {
    paddingTop: 4,
    paddingHorizontal: layout.screenPadding,
    paddingBottom: 56,
  },
  title: {
    marginBottom: 14,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  photo: {
    height: 140,
    marginTop: 16,
    borderRadius: radius.control,
    backgroundColor: colors.band,
  },
  origin: {
    marginTop: 20,
  },
  link: {
    minHeight: layout.touchSize,
    alignSelf: 'flex-start',
    justifyContent: 'center',
  },
  linkText: {
    textDecorationLine: 'underline',
  },
})
