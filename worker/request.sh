#!/bin/sh
# 수집용 서버 기능에 요청한다. 수집 토큰은 이 파일만 쓰고 CRAWL_URL에만 보낸다.
# 사용법: worker/request.sh <GET|POST> </경로> [본문 JSON 파일]
set -eu

: "${CRAWL_URL:?CRAWL_URL이 없다}" "${CRAWL_TOKEN:?CRAWL_TOKEN이 없다}"
method="${1:-}"
path="${2:-}"
body="${3:-}"

case "$method" in
  GET | POST) ;;
  *) echo '방식은 GET이나 POST만 쓴다.' >&2; exit 2 ;;
esac
# 경로로 다른 주소를 만들 수 없게 정해진 글자만 받는다.
case "$path" in
  /*) ;;
  *) echo '경로는 /로 시작한다.' >&2; exit 2 ;;
esac
case "$path" in
  *[!a-zA-Z0-9/-]*) echo '경로에는 영문, 숫자, /, -만 쓴다.' >&2; exit 2 ;;
esac

set -- --silent --show-error --max-time 60 --request "$method"
if [ -n "$body" ]; then
  # 글 내용만 보낼 수 있게 JSON 파일만 받는다.
  case "$body" in
    *.json) ;;
    *) echo '본문은 .json 파일만 보낸다.' >&2; exit 2 ;;
  esac
  set -- "$@" --header 'Content-Type: application/json' --data-binary "@$body"
fi

# 토큰이 실행 중인 명령 목록에 보이지 않게 표준 입력으로 넘긴다.
printf 'header = "Authorization: Bearer %s"\n' "$CRAWL_TOKEN" |
  curl "$@" --config - "$CRAWL_URL$path"
echo
