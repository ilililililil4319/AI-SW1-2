# 8. 배포 (Vercel)

- 실행 시각: 2026-12-12 19:55:38 KST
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
✓ built in 2.25s
```

- ✅ 빌드 결과에 Supabase 주소가 들어감 (환경 변수 반영)

## Vercel 설정

```text
$ cat vercel.json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

DEPLOY_URL 이 .env 에 없어서 배포 주소 확인은 건너뜀 (Vercel 배포 후 .env 에 DEPLOY_URL=주소 추가)


## 결과

- 확인 통과: 7개, 실패: 0개
