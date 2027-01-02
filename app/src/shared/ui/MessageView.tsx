import { StyleSheet, View } from 'react-native'

import { layout } from '@/shared/theme/layout'
import { AppText } from '@/shared/ui/AppText'
import { Button } from '@/shared/ui/Button'

type MessageViewProps = {
  title: string
  description?: string
  action?: { label: string; onPress: () => void }
}

/** 결과 없음·실패·삭제처럼 본문 대신 보여 주는 안내. */
export function MessageView({ title, description, action }: MessageViewProps) {
  return (
    <View style={styles.container} accessibilityLiveRegion="polite">
      <AppText variant="sectionTitle" style={styles.text}>
        {title}
      </AppText>
      {description && (
        <AppText variant="body" color="sub" style={styles.text}>
          {description}
        </AppText>
      )}
      {action && (
        <View style={styles.action}>
          <Button variant="outline" label={action.label} onPress={action.onPress} />
        </View>
      )}
    </View>
  )
}

/** 불러오지 못했을 때의 안내와 다시 시도 버튼. */
export function LoadFailedView({ title, onRetry }: { title: string; onRetry: () => void }) {
  return (
    <MessageView
      title={title}
      description="인터넷 연결을 확인하고 다시 시도해 주세요."
      action={{ label: '다시 시도', onPress: onRetry }}
    />
  )
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: layout.screenPadding,
  },
  text: {
    textAlign: 'center',
    marginBottom: 6,
  },
  action: {
    marginTop: 10,
  },
})
