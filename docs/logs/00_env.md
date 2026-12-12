# 실행 환경

- 실행 시각: 2026-12-12 19:48:49 KST
- 스크립트: `scripts/00_env.sh`


## 운영체제

```text
$ grep PRETTY_NAME /etc/os-release
PRETTY_NAME="Ubuntu 26.04.1 LTS"
```

```text
$ uname -srm
Linux 6.18.58.1-microsoft-standard-WSL2 x86_64
```


## 도구 버전

```text
$ node --version
v22.24.0
```

```text
$ npm --version
10.9.9
```

```text
$ git --version
git version 2.53.0
```

```text
$ python3 --version
Python 3.14.4
```

```text
$ /home/nt/codyssey/AI-SW1-2/.venv/bin/python -m playwright --version
Version 1.65.3
```


## 앱 라이브러리 (package.json에 고정한 버전)

```text
$ npm ls --depth=0 2>/dev/null || cat package.json
ai-sw1-2-til-note@1.0.0 ~/codyssey/AI-SW1-2
├── @supabase/supabase-js@2.120.0
├── @vitejs/plugin-react@5.2.0
├── react-dom@19.3.1
├── react-router-dom@7.18.7
├── react@19.3.1
└── vite@7.3.8
```


## .env (값은 보여 주지 않고 이름만)

```text
$ grep -oE '^[A-Z_]+=' .env | sed 's/=$/ = (값 있음, 가림)/'
VITE_SUPABASE_URL = (값 있음, 가림)
VITE_SUPABASE_ANON_KEY = (값 있음, 가림)
```


## 저장소

```text
$ git remote -v
origin	git@github.com:ilililililil4319/AI-SW1-2.git (fetch)
origin	git@github.com:ilililililil4319/AI-SW1-2.git (push)
```

```text
$ git branch --show-current
main
```

```text
$ git log --oneline | wc -l
31
```

- ✅ Node.js 20.19 이상 (Vite 7 조건)
- ✅ git 설치
- ✅ python3 설치
- ✅ GitHub 저장소 연결 (origin)

## 결과

- 확인 통과: 4개, 실패: 0개
