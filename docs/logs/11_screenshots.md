# 화면 자동 캡처

- 실행 시각: 2026-12-12 20:38:00 KST
- 스크립트: `scripts/11_screenshots.sh`

```text
$ /home/nt/codyssey/AI-SW1-2/.venv/bin/python tests/e2e.py screenshots

[화면 자동 캡처 → docs/screenshots/auto/]
✅ home.png
✅ list.png
✅ list-filter.png
✅ state-loading.png
✅ state-error.png
✅ state-empty.png
✅ not-found.png
✅ login.png
✅ detail.png
✅ form-errors.png
✅ form-preview.png
✅ form-submitting.png
✅ form-failed.png
✅ toast.png
✅ profile.png
✅ mobile-list.png

[결과] 16/16 통과
```

```text
$ ls -1 docs/screenshots/auto/
detail.png
form-errors.png
form-failed.png
form-preview.png
form-submitting.png
home.png
list-filter.png
list.png
login.png
mobile-list.png
not-found.png
profile.png
state-empty.png
state-error.png
state-loading.png
toast.png
```


## 결과

- 확인 통과: 16개, 실패: 0개
