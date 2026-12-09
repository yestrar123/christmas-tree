# 背景音乐目录

网站默认不包含任何音频文件，也不会自动播放音乐。

如需启用背景音乐：

1. 确认你拥有该音频的合法使用授权（例如自行录制、购买授权、使用无版权音乐）。
2. 将文件命名为 `theme.mp3`，放入本目录。
3. 设置环境变量 `VITE_MUSIC_URL`：
   - 本地开发：`VITE_MUSIC_URL=/music/theme.mp3`
   - GitHub Pages 子路径：`VITE_MUSIC_URL=/christmas-tree/music/theme.mp3`
4. 重新构建部署。页面右上角的音乐按钮即可使用（仍需用户主动开启）。

未配置时，音乐按钮会显示为不可用状态，不会报错。
