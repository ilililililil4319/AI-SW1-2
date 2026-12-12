# 환경 세팅 (Windows + WSL2 Ubuntu 기준)

AI-SW1-2를 내 PC에서 실행하고, Supabase와 Vercel을 연결하는 순서입니다. 한 단계씩 하고, 📸 표시에서 캡처합니다.

| 단계 | 할 일 | 어디서 |
| --- | --- | --- |
| 1 | 저장소 clone, VS Code 열기 | Ubuntu 터미널 |
| 2 | Node.js 22 설치 (nvm) | Ubuntu 터미널 |
| 3 | Supabase 프로젝트, 표, 로그인 설정 | 브라우저 |
| 4 | `.env` 만들기 | VS Code |
| 5 | `npm ci` → `npm run dev` → 회원가입 | 터미널 + 브라우저 |
| 6 | Vercel 배포 + 환경 변수 | 브라우저 |
| 7 | 테스트 도구 설치 → 실습 스크립트 | 터미널 |

## 1. 저장소 clone

```bash
cd ~/codyssey
git clone git@github.com:ilililililil4319/AI-SW1-2.git
code AI-SW1-2
```

VS Code 왼쪽 아래가 `WSL: Ubuntu`, 터미널 끝이 `$`인지 확인합니다. (`PS C:\...`면 터미널에 `wsl`)

## 2. Node.js 22 설치 (nvm)

React 앱을 만들고 빌드하려면 Node.js가 필요합니다. Vite 7은 Node 20.19 이상이어야 합니다.

1. nvm 설치 (한 줄):

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
```

2. 터미널을 닫고 새로 연다 (VS Code 터미널 휴지통 아이콘 → `Ctrl + Shift + ₩`)
3. Node 22 설치:

```bash
nvm install 22
```

4. 확인 📸 `node-version.png`:

```bash
node -v
npm -v
```

`v22.…`이 나오면 성공. `nvm: command not found`면 2번(터미널 새로 열기)을 다시 합니다.

## 3. Supabase 준비 (브라우저)

### 3-1. 프로젝트

https://supabase.com/dashboard → Continue with GitHub → New project

| 칸 | 값 |
| --- | --- |
| Name | `ai-sw1-2` |
| Database Password | Generate a password |
| Region | Northeast Asia (Seoul) |

### 3-2. 표 만들기 (SQL)

왼쪽 SQL Editor → New query → [supabase/schema.sql](../supabase/schema.sql) 내용을 전부 붙여 넣기 → Run → `Success. No rows returned` 📸 `supabase-sql.png`

왼쪽 Table Editor → `tils` 표에 예시 8줄 📸 `supabase-table.png`

### 3-3. 로그인 설정 (이메일 인증 끄기)

평가자가 가입하자마자 써 볼 수 있게 메일 인증을 끕니다.

Authentication → Sign In / Providers (또는 Providers → Email) → Confirm email 끄기 → Save 📸 `supabase-auth.png`

### 3-4. 주소와 키 확인

Project Settings → API Keys (또는 상단 Connect 버튼)

| 필요한 값 | 이름 |
| --- | --- |
| Project URL | `https://○○○.supabase.co` |
| 공개 키 | `anon` `public` 또는 `sb_publishable_…` |

`service_role` / `sb_secret_…` 키는 쓰지 않습니다 (관리자 키).

## 4. `.env` 만들기

```bash
cp .env.example .env
```

```bash
code .env
```

3-4의 두 값을 붙여 넣고 저장(`Ctrl + S`):

```text
VITE_SUPABASE_URL=https://○○○.supabase.co
VITE_SUPABASE_ANON_KEY=복사한_공개_키
```

`.env`는 `.gitignore`에 있어서 `git add .`을 해도 올라가지 않습니다. 확인:

```bash
git check-ignore -v .env
```

## 5. 내 PC에서 실행

```bash
npm ci
```

```bash
npm run dev
```

브라우저 주소창에 `http://localhost:5173` → 목록에 예시 TIL이 보이면 성공 📸 `npm-run-dev.png` (터미널 + 브라우저)

테스트 계정 만들기: 오른쪽 위 로그인 → 회원가입 탭 → 이메일, 비밀번호(6자 이상) → 가입하기. 이 계정을 `.env`에 적어 두면 스크립트가 배포 주소에서 등록/수정/삭제까지 확인합니다:

```text
E2E_EMAIL=가입한_이메일
E2E_PASSWORD=가입한_비밀번호
```

개발 서버는 터미널에서 `Ctrl + C`로 끕니다.

## 6. Vercel 배포 (브라우저)

1. https://vercel.com/signup → Continue with GitHub
2. Add New… → Project → `AI-SW1-2` Import
3. Framework Preset이 Vite인지 확인
4. Environment Variables 펼치기 → 두 줄 추가 📸 `vercel-env.png` (값은 가리고)

| Key | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | `.env`와 같은 값 |
| `VITE_SUPABASE_ANON_KEY` | `.env`와 같은 값 |

변수 종류는 Config(자물쇠 끔)로 만든다. `VITE_` 값은 원래 브라우저에 공개되는 값이라 Sensitive로는 저장되지 않는다. 키 칸 값은 `sb_publishable_`로 시작해야 한다(`…supabase.co`로 끝나면 주소를 잘못 넣은 것).

5. Deploy → 1분 뒤 축하 화면 → 주소(`https://○○○.vercel.app`) 복사 📸 `deploy.png`
6. `.env`에 한 줄 추가: `DEPLOY_URL=https://○○○.vercel.app`

환경 변수를 나중에 바꾸면 Deployments → … → Redeploy를 해야 반영됩니다 (빌드할 때 값이 들어가기 때문).

## 7. 테스트 도구와 실습 스크립트

```bash
bash scripts/setup_test.sh
```

`sudo …` 한 줄이 나오면 그 줄만 따로 실행(비밀번호 입력, 화면에 안 보여도 정상) → 다시 위 명령.

```bash
bash scripts/00_env.sh
```

```bash
bash scripts/run_all.sh
```

마지막에 `완료!`가 나오면 `docs/logs/`에 로그 14개(설치 로그 포함)와 `docs/screenshots/auto/`에 자동 캡처가 생깁니다. `[중단]`이 나오면 그 화면을 캡처해 Claude에게 보냅니다.

## 막혔을 때

| 증상 | 원인 → 해결 |
| --- | --- |
| "환경 변수 설정이<br>빠졌습니다" (내 PC) | `.env`가 없거나 이름이 틀림<br>→ 4단계, `VITE_` 확인 후 `npm run dev` |
| 같은 화면 (배포 주소) | Vercel에 환경 변수 없음<br>→ 6단계 4번, Redeploy |
| 배포 주소만 "알 수<br>없는 오류", "키가 맞지 않습니다" | 키 칸에 주소가 들어감<br>→ 변수 지우고 Config로 다시, Redeploy |
| "요청에<br>실패했습니다" | 주소·키 오타, 표 없음<br>→ 3-2 SQL, `.env` 값 확인 |
| 홈부터<br>"권한이 없습니다" | GRANT 없음 (새 프로젝트)<br>→ 최신 `schema.sql`을 다시 Run |
| 저장하면<br>"권한이 없습니다" | 로그인 안 함 (RLS 규칙)<br>→ 로그인 후 다시 |
| "메일함에서<br>인증 링크" | Confirm email이 켜짐<br>→ 3-3 |
| 새로고침하면<br>Vercel 404 | `vercel.json` 없음<br>→ `git pull` 후 다시 배포 |
| `npm ci`에서<br>`EBADENGINE` | Node가 오래됨<br>→ `nvm install 22`, `nvm use 22` |
| `node: command`<br>`not found` | nvm 설치 뒤 터미널을 안 새로 염<br>→ 터미널 닫고 새로 열기 |
