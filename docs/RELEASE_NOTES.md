## v1.6.43

- 托盘重启会检查并等待更新，失败时保留普通重启。安装后验证目标版本。首次使用此修复需先升级到本版。
- Tray restart checks for updates and waits for downloads. Verify the installed version and fall back to a normal restart when offline.

## v1.6.42

- 桌宠缩放时同步 WebGL 绘制分辨率，解决放大后需切换焦点才变清晰的问题。
- Synchronize WebGL drawing resolution with desktop pet scaling without waiting for focus changes.

## v1.6.41

- 桌面 3D 完成前三帧渲染后主动刷新透明窗口，移除重复 CSS 投影。针对启动时截图后变清晰的现象。
- Refresh the transparent window after the first three rendered frames and remove the duplicate CSS shadow filter.

## v1.6.40

- 优化桌面 3D 毛发噪点、分辨率和启动时着色器预编译，调整双眼高光，补充尾部短绒。Android 测试包沿用 v1.6.39。
- Smooth desktop fur shading, increase rendering resolution, precompile shaders, adjust eye highlights and add short tail fur. Android test APK remains at v1.6.39.

## v1.6.39

- 主鼠保留本色，居民均分四款模型。布丁改为奶白为主、头顶和背部淡黄，桌面脚背增加短绒。
- Four resident models, a mostly white pudding coat with pale yellow markings and short fur on desktop paws.

## v1.6.38

- Windows 3D 鼠鼠可以拖到屏幕四角和任务栏区域。移动端沿用 v1.6.37。
- Windows 3D pets can now reach screen corners and the taskbar. Mobile stays on v1.6.37.

## v1.6.37

- 桌面 3D 和小镇统一使用三线仓鼠模型，保留装扮、动作、居民毛色和步态。桌面近景另有精简毛发。
- The desktop pet and town share the new dwarf hamster model with rigged motion, outfits and coat variants. Desktop close-ups add lightweight fur.

## v1.6.36

- 主页直接进入原来的小镇场景，知识森林从小镇地图进入。
- Open the original interactive town directly and enter Knowledge Forest from within town.

## v1.6.35

- 世界总览恢复斜向上帝视角，首屏同时展示小镇、知识森林、蓝天和远山。
- Frame the entire town, Knowledge Forest, sky and distant hills in the opening world view.

## v1.6.34

- 世界总览恢复原有三维建筑、地形和森林，点击小镇地块进入独立场景。
- Restore the original 3D world and open the separate town scene by selecting its grounds.

## v1.6.33

- Windows 托盘加入「重启鼠鼠」。已准备的更新会在重启时安装。
- Restart from the Windows tray and apply any verified update.

## v1.6.32

- Windows 自动更新支持 API 查询失败后的备用下载，以及在退出时应用已校验更新。
- Windows updates fall back to the release page and apply verified downloads on quit.

## v1.6.31

- 从世界地图进入小镇时完整展示地台和建筑，招募入口保留在按钮及手机通知。
- Frame the full town on arrival and keep recruitment available through its button and phone.

## v1.6.30

- 修复世界地图进入小镇的页面切换，等待小镇场景初始化完成。
- Open town in a fresh page and keep the loading screen until the scene is ready.

## v1.6.29

- 从主页进入三维世界地图，点击小镇或森林单独加载。减少小镇远景室内绘制和阴影刷新，隐藏窗口暂停小镇绘制。
- Open the interactive world map and enter either region directly. Distant rooms and shadows cost less to render.

## Windows v1.6.28

- 清空聊天会忽略尚未返回的旧回复。窗口关闭后保存设置不会因通知失败而报错。
- 升级 Electron 和打包工具，锁定修复后的 cross-spawn。

## Windows v1.6.27

- 保存 AI 对话设置前检查 URL、密钥和模型，区分过期密钥等报错。AI 回复跟随主页语言。

## Windows v1.6.26

- 主页按需加载小镇代码，分帧准备居民模型，按帧耗时调整渲染分辨率。

## Windows v1.6.25

- 雨天室外鼠鼠自动撑伞，天晴收伞。

- 修复自动更新模块未启动，记录本机与发行版本检查结果。

## Windows v1.6.24

- 晴天可从低角度看到太阳，夜空加入蓝紫渐变、银河和弯月。

## Windows v1.6.23

- 主页按需加载小镇，降低小屋、远景草地、灯光和阴影的渲染开销。

## Windows v1.6.22

- 小镇仓鼠左右腿交替迈步。两款新模型各增加独立髋部、小腿骨骼，原款减少身体颠簸并加强腿部动作。
