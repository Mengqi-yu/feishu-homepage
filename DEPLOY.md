# 部署到 GitHub Pages（点链接即可在飞书打开）

你的项目是纯静态站（HTML/CSS/JS/图片/音频），可以直接部署为一个 HTTPS 链接。部署成功后，把链接发到飞书里（群聊/文档/公告），在飞书里点开就会用飞书内置浏览器打开。

## 0. 部署前确认

- 如果 `bgm.mp3` 不是你拥有版权/授权的音频，建议先移除或替换成你有授权的音频再公开部署。
- 建议准备好两张照片文件（与 `index.html` 同目录）：
  - `cover.jpg`：首页封面
  - `avatar.jpg`：子页面照片

## 1. 在 GitHub 创建仓库

1. 打开 GitHub → New repository
2. 仓库名建议：`feishu-homepage`（随便取）
3. 建议先选 Public（免费好用；Private 有时会受限制）
4. 创建完成后，记下仓库地址（形如 `https://github.com/你的账号/feishu-homepage.git`）

## 2. 在本机把代码推到 GitHub

在项目目录运行（macOS 终端）：

```bash
cd /Users/yumengqi/Desktop/chrome/gerenzhuye
git init
git add .
git commit -m "init"
git branch -M main
git remote add origin https://github.com/Mengqi-yu/feishu-homepage.git
git push -u origin main
```

如果推送时提示 `Authentication failed`：

- 推荐用 GitHub Desktop：登录后把本地仓库发布（Publish）到同名仓库即可
- 或使用 GitHub CLI：安装 `gh` 后执行 `gh auth login`（浏览器登录授权），再重新 `git push`

## 3. 打开 Pages（只做一次）

进入仓库页面：

1. Settings → Pages
2. Build and deployment → Source 选择 **GitHub Actions**

然后回到仓库的 Actions 标签页，等待 “Deploy to GitHub Pages” 运行完成。

## 4. 拿到最终链接

部署成功后，你会拿到一个类似这样的链接：

`https://你的账号.github.io/你的仓库名/`

把这个链接发到飞书里即可。

## 5. 更新内容怎么发布

你每次修改完文件后，执行：

```bash
git add .
git commit -m "update"
git push
```

GitHub Pages 会自动重新部署更新。
