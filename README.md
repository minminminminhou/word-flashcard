# 单词速记

一个面向四六级 / 考研 / 日语 JLPT 的背单词 Web App（可打包成 Android App）：词书、卡片学习、拼写测试、选择题、真题例句、词根词缀、词伙搭配、学习统计、速刷断点续刷、账号同步。

React 19 + TypeScript + Vite + Tailwind CSS v4 + shadcn/ui，原生壳用 Capacitor。

## 功能

- **词书**：CET-4、CET-6、考研核心 / 考研基础、日语 JLPT N1–N5（N1–N3 带真题次数统计），按词书切换进度
- **学习**：卡片式逐词学习，认识 / 模糊 / 不认识三档，自动安排复习
- **速刷**：整列表连续刷词，支持断点续刷（退出后从第 N 个继续）、1 秒档 1.5 倍语速、已过词斜杠撤回、系统返回键 / 侧滑退出
- **拼写测试**：听音 / 看义拼写，逐字母校验
- **选择题**：四选一词义辨析
- **单词详情**：释义、真题例句、词根词缀拆解、词伙搭配、近义词 / 词关系、配图
- **真题例句库**：四六级与考研真题句子，按词反查出现位置
- **统计**：学习曲线、每日打卡、掌握度分布
- **一起背**（Together）：同书同进度房间
- **搜索 / 词表 / 计数清单**：按字母、按书、按掌握度检索
- 离线可用：数据全在本地，PWA manifest + service worker

## 下载

- **Android APK（最新 1.24.44，versionCode 246）**：https://github.com/minminminminhou/word-flashcard/releases/latest
- Web 版：
pm run build 后把 dist/ 丢任意静态服务器即可，纯前端、无后端

## 快速开始

```bash
npm install
npm run dev          # 开发服务器
npm run build        # 生产构建
npm run build:phone  # 手机版构建（vite.config.mobile.ts）
npm run typecheck    # tsc 类型检查
npm run lint         # typecheck + eslint
```

Android 壳：`npx cap sync android && npx cap open android`（原生工程未入库，见下）。

## 目录

```
src/
├── pages/           # 各功能页面（Home/Learn/Book/ChoiceQuiz/SpellingTest/Stats/...）
├── components/      # UI 组件 + 业务组件
├── data/            # 词库与语料（cet4/cet6/kaoyan、真题例句、词根词缀、搭配、词关系、配图映射）
├── hooks/           # 状态与业务 hooks
└── lib/             # 工具函数（cn、发音等）
public/              # manifest、图标、service worker
```

## 真题语料

- `src/data/examData.ts`（CET-4/6 真题题源）、`src/data/examExamplesV2.ts`（4.4 MB 真题例句，按词反查出现位置）、`src/data/kaoyanExamData.ts`（考研真题）、`src/data/kaoyanMeaningFreq.ts`（考研词义频次）
- `exam_papers/`：2015–2025 四六级真题原文（107 份 md / html），是上面语料的原始来源，便于核对与再抽取

## 配图

`public/word-images-512/` 已入库：5219 张 512px 配图（约 252 MB），路径规则 `/word-images-512/<单词小写>.jpg`，由 `src/data/wordImages.ts` 映射、`src/data/imageGate.ts` 做相关性闸门（约 1827 个词被判定配图不相关，直接不显示，不请求文件）。跑起来就有图。`src/data/contentSafety.ts` 是人工逐张复核后的内容安全名单，挡住性暗示/裸露/血腥/尸体/恐怖怪物/灾难/手术类配图，构建时直接不打进包，运行时也不请求；其中 40 个词的配图已用 `src/data/safeOverride.ts` 换成干净且贴合释义的新图。

`public/word-images/`（2644 张原图，1.5 GB）是早期高清版，已被 512 版取代，不入库。

## 这个仓库里没有的东西

体积原因没有入库，本地保留：

- `node_modules/`、`dist/`、`dist-phone/`：依赖与构建产物
- `android/`：Capacitor 原生工程与 Gradle 构建缓存
- `scripts/`：数据整理期的一次性脚本与网页抓取缓存

## 数据来源

词库、真题例句、词根词缀与搭配由项目自行整理、校对、去重；真题原文与例句版权归原考试机构/出版方，仓库仅作学习用途的整理，不做商业使用。
