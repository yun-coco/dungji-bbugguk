import { Alert, Linking } from 'react-native'

/** 공식 홈페이지나 원문을 기기 브라우저로 연다. 웹 주소가 아니면 열지 않는다. */
export async function openLink(url: string) {
  try {
    if (!/^https?:\/\//i.test(url)) throw new Error('웹 주소가 아니다.')
    await Linking.openURL(url)
  } catch {
    Alert.alert('페이지를 열지 못했어요', '잠시 뒤 다시 시도해 주세요.', [{ text: '확인' }])
  }
}
