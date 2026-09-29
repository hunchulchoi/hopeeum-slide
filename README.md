# 희망이음 회계 자동화 제안 발표

`index.html`을 브라우저에서 열면 됩니다. 외부 라이브러리나 서버 없이 실행하는 13장 슬라이드입니다.

[Plane 전체 대사·모션 큐시트](https://plane.devfor.link/zodiac/projects/10fd2550-a12c-46ff-99e3-499de912bd3a/pages/508609bd-4fae-4844-9216-7e08d85d1433)

## 발표 조작

대사 한 문단을 말한 뒤 다음 키를 누릅니다. 71개 대사 구간마다 관련 화면 요소가 추가로 나타납니다. 음성 인식이나 자동 시간 전환은 사용하지 않습니다.

| 조작 | 동작 |
| --- | --- |
| → / Space / 화면 클릭 | 다음 대사와 모션. 마지막 대사 뒤 다음 장 |
| ← / Backspace | 직전 대사와 모션 |
| PageDown / PageUp | 다음 / 이전 장으로 바로 이동 |
| P 또는 하단 ‘대사 P’ 버튼 | 별도 발표자 창. 대사·다음 순서·예상 Q&A 표시 |
| 대사 창 상단 타이머 | 첫 다음 조작부터 경과 시간 자동 시작 · 클릭: 일시정지/재개 · 더블클릭: 초기화 |
| N | 현재 화면 메모 열기·닫기 |
| R | 현재 장의 대사 처음 |
| Home / End | 첫 장 / 마지막 장 |
| F / M | 전체 화면 / 모션 일시정지 |
| ? | 도움말 |

발표자 창에서도 다음·이전 조작이 가능합니다. 화상회의에서는 슬라이드 창만 공유하세요. N 메모는 공유 화면에도 보입니다. 팝업이 차단되면 현재 화면 메모로 열립니다.

`#6.2`는 6장 클릭 2의 대사 위치를 가리킵니다. `#6`은 6장 도입입니다.

## 대사 수정

- `narration.json`: 13장 대사, 화면 요소 연결, 예상 Q&A의 원본
- `presentation.js`: 클릭 단위 진행과 발표자 창 동기화
- `cue-styles.css`: 대사에 맞춘 노출·모션 스타일
- `speaker-notes.md`: 읽기용 전체 대본
- `speaker-notes.html`: Plane에 저장하는 전체 대본

수정 후 `python3 scripts/build.py`를 실행하면 `index.html`에 대사·동작 코드를 내장하고 대본 문서를 함께 갱신합니다. 이후 변경한 대본을 Plane에도 업데이트해야 합니다. Plane 페이지와 Git 푸시는 빌드가 자동으로 실행하지 않습니다.

구문 검사는 `node --check presentation.js`로 할 수 있습니다. 이번 변경은 DOM 환경에서 77개 큐의 대상·노출 상태, 앞뒤 이동·경계, 단축키, 도움말, 메모, 직접 링크, 발표자 창 메시지 동기화를 검증했습니다. 실제 브라우저의 화면 배치는 연결 환경에서 별도 확인이 필요합니다.

## 배포 (hopeeum.devfor.link)

- `Dockerfile`: nginx 정적 서빙 이미지. 빌드 컨텍스트의 슬라이드 파일만 복사
- `compose.yaml`: Traefik(`hopeeum.devfor.link`, Let's Encrypt) + Sablier(접속 없으면 1시간 뒤 자동 stop) 라우팅
- 필수 환경변수 없음. `TRAEFIK_NETWORK`만 선택적으로 재정의 가능
- 로컬 실행: `docker compose up -d --build`
- Portainer 배포 시: Git 리포 지정 후 Environment variables 없이 스택 생성

## 보류한 장표

미팅 확인 질문 장표는 현재 발표에서 제외했습니다. 원본 화면과 대사는 `archive/meeting-questions.html`, `archive/meeting-questions.narration.json`에 보관합니다.
