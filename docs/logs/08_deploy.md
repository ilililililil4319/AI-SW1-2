# 8. 배포 (Vercel)

- 실행 시각: 2026-12-12 20:58:42 KST
- 스크립트: `scripts/08_deploy.sh`


## 보안: .env 는 Git에 올라가지 않는다

```text
$ grep -n '^.env' .gitignore
7:.env
8:.env.local
9:.env.*.local
```

```text
$ git check-ignore -v .env
.gitignore:7:.env	.env
```

```text
$ git ls-files | grep -E '^\.env' || true
.env.example
```

```text
$ python3 tests/static_check.py security
[보안: 환경 변수와 키]
✅ .gitignore 에 .env
✅ Git에 올라간 파일에 .env 없음 (.env.example만)  (['.env.example'])
✅ 올라간 파일에 진짜 키 모양(eyJ….…., sb_publishable_…, sb_secret_…) 없음  (없음)
✅ 앱 코드(src/)에 관리자 키(service_role) 사용 없음  (없음)
✅ 키는 코드가 아니라 import.meta.env 에서
✅ 환경 변수가 빠지면 안내 화면 (ConfigErrorPage)

[결과] 6/6 통과
```


## 진짜 값으로 빌드 (.env 자동으로 읽음)

```text
$ npx vite build 2>&1 | grep -E 'dist/|built'
dist/index.html                     0.73 kB │ gzip:  0.43 kB
dist/assets/index-BIJ-gEuu.css      8.17 kB │ gzip:  2.46 kB
dist/assets/index-D0TQFQdX.js      29.27 kB │ gzip: 10.03 kB
dist/assets/supabase-DJTg3Uij.js  222.61 kB │ gzip: 58.83 kB
dist/assets/react-Cj4Sg07o.js     267.85 kB │ gzip: 84.83 kB
✓ built in 5.40s
```

- ✅ 빌드 결과에 Supabase 주소가 들어감 (환경 변수 반영)

## Vercel 설정

```text
$ cat vercel.json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```


## 배포 주소 응답 (https://ai-sw-1-2.vercel.app)

```text
$ curl -s -o /dev/null -w 'HTTP %{http_code}  /\n' 'https://ai-sw-1-2.vercel.app/'
HTTP 200  /
```

```text
$ curl -s -o /dev/null -w 'HTTP %{http_code}  /tils/1 (새로고침 = rewrites)\n' 'https://ai-sw-1-2.vercel.app/tils/1'
HTTP 200  /tils/1 (새로고침 = rewrites)
```

```text
$ curl -s -o /dev/null -w 'HTTP %{http_code}  /없는-주소 (앱이 Not Found를 그림)\n' 'https://ai-sw-1-2.vercel.app/no-such-page'
HTTP 200  /없는-주소 (앱이 Not Found를 그림)
```


## 배포 주소 + 진짜 Supabase로 브라우저 확인

테스트 계정(E2E_EMAIL, E2E_PASSWORD)은 e2e.py가 .env에서 직접 읽는다 (로그에 비밀번호가 남지 않게).

```text
$ ~/codyssey/AI-SW1-2/.venv/bin/python tests/e2e.py deploy --url https://ai-sw-1-2.vercel.app

[배포 주소 확인 (진짜 Supabase): https://ai-sw-1-2.vercel.app]
✅ 홈 열림 + 환경 변수 정상 (설정 오류 화면 아님)
✅ 목록 조회: 진짜 DB에서 카드가 보임  (8장)
✅ 상세 조회: /tils/:id  (/tils/14)
✅ 상세 주소 새로고침 (vercel.json rewrites)
✅ Not Found
✅ 로그인 (Supabase Auth)
✅ 등록 → 상세
✅ 수정 → 상세에 새 제목
✅ 삭제 → 목록에서 사라짐

[결과] 9/9 통과
```


## 결과

- 확인 통과: 16개, 실패: 0개
