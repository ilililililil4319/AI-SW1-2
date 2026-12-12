# 설치: npm 라이브러리 + 테스트 도구 (playwright 1.65.3)

- 실행 시각: 2026-12-12 19:46:18 KST
- 스크립트: `scripts/setup_test.sh`


## 1. Node.js 확인 (React 앱을 빌드하는 도구)

```text
$ node --version
v22.24.0
```

```text
$ npm --version
10.9.9
```


## 2. 앱 라이브러리 설치 (package-lock.json 그대로 = 버전 고정)

```text
$ npm ci --no-audit --no-fund

added 78 packages in 3s
```

```text
$ npm ls --depth=0
ai-sw1-2-til-note@1.0.0 ~/codyssey/AI-SW1-2
├── @supabase/supabase-js@2.120.0
├── @vitejs/plugin-react@5.2.0
├── react-dom@19.3.1
├── react-router-dom@7.18.7
├── react@19.3.1
└── vite@7.3.8
```


## 3. 파이썬 가상환경 .venv

```text
$ /home/nt/codyssey/AI-SW1-2/.venv/bin/python --version
Python 3.14.4
```


## 4. playwright 설치 (버전 고정)

```text
$ /home/nt/codyssey/AI-SW1-2/.venv/bin/python -m pip install --quiet playwright==1.65.3

```

```text
$ /home/nt/codyssey/AI-SW1-2/.venv/bin/python -m playwright --version
Version 1.65.3
```


## 5. 테스트용 Chromium 받기

```text
$ /home/nt/codyssey/AI-SW1-2/.venv/bin/python -m playwright install chromium

```

```text
$ /home/nt/codyssey/AI-SW1-2/.venv/bin/python -c 'from playwright.sync_api import sync_playwright as s; p=s().start(); b=p.chromium.launch(); print('Chromium', b.version, '열기 성공'); b.close(); p.stop()'
Chromium 159.0.8154.6 열기 성공
```

- ✅ node_modules 설치됨
- ✅ playwright 설치됨

## 결과

- 확인 통과: 2개, 실패: 0개
