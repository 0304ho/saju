# 달빛 사주

바닐라 JS(ES 모듈)로 만든 정적 사주 웹사이트. 빌드 과정이 없습니다.

## 로컬 실행
`data/*.json`을 fetch하므로 파일을 더블클릭하지 말고 서버로 여세요.
```
npx serve .
```

## 배포
- GitHub Pages: Settings → Pages → Branch `main` / root
- Firebase: `firebase init hosting`(public 디렉터리를 `.`로) 후 `firebase deploy`

## 구조
- `assets/js/saju.js` 사주 계산 · `fortune.js` 오늘/띠/뽑기 · `compatibility.js` 궁합 · `storage.js` localStorage
- `data/` 운세·띠·속담 문구 (JSON만 고치면 문구 수정 가능)
