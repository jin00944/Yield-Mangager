# TDC Yield Management System V1

## 실행 순서

```bash
npm install
npm run dev
```

## Firebase 설정

Firebase 프로젝트: `yield-manager-bbe7c`

필수 활성화:
1. Authentication > Google 로그인 Enable
2. Firestore Database 생성
3. Hosting 활성화

## 배포

```bash
npm install -g firebase-tools
firebase login
firebase deploy
```

배포 후 Hosting URL로 접속하면 됩니다.

## GitHub 업로드

```bash
git init
git add .
git commit -m "Initial TYMS V1"
git branch -M main
git remote add origin https://github.com/jin00944/Yield-Mangager.git
git push -u origin main
```
