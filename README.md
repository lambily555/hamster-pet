# hamster-pet · 鼠鼠桌面小宠

Windows 桌面仓鼠与可互动的 3D 鼠鼠小镇。支持中文、English、Español。
A Windows hamster companion with a living 3D town, three visual forms and Chinese, English and Spanish interfaces.

![功能主页](assets/screenshots/home.png)

## 下载安装 / Download

打开 [最新发行版](https://github.com/lambily555/hamster-pet/releases/latest)：

- **hamster-pet-setup-版本.exe**：Windows 10/11 x64 安装包，可选择安装位置并创建快捷方式。
- **hamster-pet-portable-版本.exe**：免安装程序，双击运行。
- **SHA256SUMS.txt**：用于核对下载文件完整性。

安装包自带运行环境，不需要 Node.js、pnpm 或 Python。程序暂未购买代码签名证书，Windows 可能显示未知发布者。安装结束不会自动启动桌面宠物。
GitHub 的 **Code → Download ZIP** 是源代码，不是安装包。个人设置、居民、宠物和自定义图片保存在本机，不随下载包分发；已有存档不因更新而主动清除，建议升级前备份。

Download a setup or portable EXE from Releases; no developer tools are needed. Source ZIPs require the development setup below. Builds are currently unsigned. Personal saves are local and are not included in downloads.

> v1.6.36 从主页直接进入可旋转的小镇，点击建筑互动，知识森林从小镇地图进入。奶农镇和未知区域暂未开放。iOS 暂无签名安装包。

## 当前功能

- 鼠鼠手机提供“鼠鼠跑酷”和“鼠鼠射击”两个独立软件：原创像素横屏跑酷与三波射击。跑酷用左右键/A、D移动、空格跳跃；射击用方向键/WASD移动、鼠标瞄准并按住 E 或鼠标左键射击。手机配方向及跳跃/射击触控键，触屏射击自动瞄准；支持暂停、重试和返回手机，竖屏自动旋转游戏区。
- Hamster Arcade includes a pixel platformer and a three-wave shooter. Move with arrows/WASD, jump with Space, aim with the mouse and hold E or left click to shoot. Touch controls, auto-aim on touchscreens, pause/retry and a landscape playfield are included.

- 手机老虎机支持点击或下拉拉杆，也可点击“抽一次”；按现实每天限抽一次，奖励即时保存。

- 手机顶部下滑或点击箭头打开消息栏，可继续招募、结伴活动、聊天和继任选择，或进入当天抽奖；完成后自动移除待办。
- 居民少于15只，或本小镇年尚未招募，可挑选5位新邻居；候选鼠鼠以单张大卡片展示，左右箭头切换，9项属性用进度条呈现；翻页或关闭面板保留勾选和职业分配。成功招募计入当年次数，人数不足仍可再次招募。
- 手机聊天提供9个人设主题，完整话题24条消息，首次输入后用选项回复；电话有招呼和道别，居民动态使用第一人称口吻。


- 透明桌面仓鼠、系统托盘、快捷键；3D、真实动态和仿真形态，投喂、装扮、自定义动作、日记和聊天。
- 小镇上帝视角与随时切换的第一视角，建筑进出、家具互动、居民与宠物聚焦跟随。
- 小屋、学校、诊所、饭馆、零食铺、纪念馆、殡仪馆、名人堂、宠物之家，以及广场、菜园、跑轮公园和墓地。
- 小镇时间、天气、广播、居民资料、生日与忌日日历；成长、体力、疾病、衰老、死亡、继任与遗产。
- 居民交流、结伴剧情（下方姓名与问题、三个回答；点击或按键补全文字和推进）、伴侣、幼鼠与外来居民选择；居民人数不超过15时可挑选新居民。
- 24种 Cube Pets 模型，主鼠最多新领养3只宠物，NPC邀请领养、跟随、继承及免费领养区。
- 饭馆排队结账与收银效果；建筑、家具、地面与树木材质。

功能与建模仍在持续完善，文件检查和自动测试不等同于所有设备上的视觉、性能与安装验收。最新变更见[开发记录](docs/鼠鼠app开发记录.md)，历史设计文档不代表当前功能状态。

## 从源码运行 / Development

需要 Windows 10/11 x64、Node.js 22或更高版本、**pnpm 11.25.0**。首次安装依赖需联网。

```bash
npm install -g pnpm@11.25.0
pnpm install --frozen-lockfile
pnpm build
pnpm check
pnpm test
pnpm start
```

`pnpm build` 生成语言字典和两份3D脚本包；`pnpm check` 检查语法、入口和运行素材；`pnpm test` 运行不启动 App 的回归测试。

```bash
pnpm dist
```

安装包输出到 `release/`。维护者必须从已审查的公开目录构建，不要将私人工作目录的原始素材打包。

## 自动检查与发行

`.github/workflows/check-release.yml` 是本项目维护的 GitHub Actions 配置：每次推送 main 或提交 PR，会在 GitHub 的 Windows 环境重新安装依赖、构建、检查素材和运行回归测试，并核对已提交的脚本包是否过时。推送与 package.json 版本一致的 `v版本号` 标签后，检查通过才制作并上传两个 EXE 和校验文件到 Releases。

## AI 聊天 API 兼容性

AI 聊天只支持采用 OpenAI **Chat Completions** 请求格式的接口。程序会向配置地址发送 `POST /chat/completions`，使用 `Authorization: Bearer <API Key>` 鉴权，并读取 `choices[0].message.content`。可以填写服务商提供的 API 根地址，也可以填写以 `/chat/completions` 结尾的完整接口地址。

| 服务 | API 地址示例 | 模型示例 | 状态 |
| --- | --- | --- | --- |
| Groq | `https://api.groq.com/openai/v1` | `openai/gpt-oss-20b` | 已实测 |
| 本地模拟接口 | `http://127.0.0.1:<端口>/v1` | 由本地服务决定 | 已用于自动测试 |
| OpenAI | `https://api.openai.com/v1` | 以服务商当前模型列表为准 | 按官方兼容协议支持，未在本项目中使用付费 Key 实测 |
| Gemini OpenAI 兼容层 | `https://generativelanguage.googleapis.com/v1beta/openai` | 以 Google 当前模型列表为准 | 按官方兼容协议支持，未实测 |
| DeepSeek | `https://api.deepseek.com` | `deepseek-chat` | 按官方兼容协议支持，未实测 |
| Ollama 本地服务 | `http://localhost:11434/v1` | 已在 Ollama 下载的模型名 | 按官方兼容协议支持，未实测 |

不支持直接填写 Anthropic Messages API、Gemini 原生 API、OpenAI Responses API 或其他非 Chat Completions 格式。第三方服务可能调整模型名、免费额度、地区限制或兼容行为，请以服务商当前文档为准。遇到 `401`/`403` 时检查 Key、账户权限和地区网络；遇到 `404` 时检查地址和模型名；遇到 `429` 时表示已达到服务商速率或额度限制。

相关官方文档：[OpenAI Chat Completions](https://platform.openai.com/docs/api-reference/chat)、[Groq OpenAI Compatibility](https://console.groq.com/docs/openai)、[Gemini OpenAI Compatibility](https://ai.google.dev/gemini-api/docs/openai)、[DeepSeek API](https://api-docs.deepseek.com/zh-cn/)、[Ollama OpenAI Compatibility](https://docs.ollama.com/api/openai-compatibility)。

API Key 保存在当前电脑的应用设置中，不会由本项目主动上传到其他位置。请勿在公共电脑保存 Key，也不要把配置文件、Key 或含 Key 的截图提交到 GitHub。

## 素材与贡献

代码采用 [MIT License](LICENSE)。模型、照片、动画与声音分别适用 [素材许可说明](ASSETS_LICENSE.md)，不能把代码许可当成所有素材的许可。名人堂图片的授权状态见该说明。自定义上传素材仅存于本机。

[模型说明](MODEL_SETUP.md) · [参与贡献](CONTRIBUTING.md) · [安全反馈](SECURITY.md) · [开发记录](docs/鼠鼠app开发记录.md)

居民拥有固定说话人设，可在居民资料中查看；主鼠与NPC的日常聊天支持中文、英语和西班牙语。

玩家聊天与结伴故事使用正经、抽象、离开三类选项。日常聊天回答后结算；结伴故事正经回答增进好感，抽象回答不增不减，离开不额外扣好感（不退还出发消耗）。

鼠鼠手机主页的“每日抽奖”提供拉杆老虎机：向下拉动或点击右侧拉杆，三个转轮依次揭晓奖品；现实每天一次，等概率获得体力卡×2、瓜子×10或长寿卡×1。体力卡手动回满体力；长寿卡保护当前主鼠3岁前不离世，仍会生病衰老，保护不传给下一代。

### 鼠鼠手机

在小镇底部睡觉按钮旁点击“鼠鼠手机”或按 **P** 拿出，向上滑动解锁，**Esc** 收起。横屏设备使用可点击入口和宽屏布局。

- **聊天鼠**：联系人自动更新，底部输入栏支持回车或点击发送预设台词，消息逐条配头像显示；打开联系人可邀请结伴活动。离世联系人保留为黑色离线。
- **电话鼠**：预设通话、三选一回答及通话记录，离世联系人不能拨号。
- **每日抽奖**：拉杆老虎机及体力卡、长寿卡的查看和使用，入口位于手机主页。
- **动态鼠**：生活记录、居民评论、点赞、预设评论、转发和收藏。阅读时不自动插入新动态，点击新动态提示后刷新。软件红点提示新联系人或新动态。

手机主页和锁屏完整适配屏幕，不显示滚动条；联系人、消息与动态按需滚动。居民头像按毛色、表情和配饰区分；主鼠休息时会提示暂不能发消息。

这是游戏内模拟手机，使用本地小镇数据，不发送真实短信或拨打现实电话。

手机聊天和评论采用模拟输入：任意输入逐步显示预设台词，聊天发送后通过三个回复选项继续话题。

动态鼠支持主鼠发布文字、当前小镇截图和游戏卡片；NPC每小镇日分享一条带画面的游戏动态，点击卡片直接游玩，退出返回动态。动态不会自动刷走，截图仅保留最近12张以控制存档体积。
NPC日常动态也会按活动地点配小镇实景图；图片按需生成并缓存，使用当前场景取景，并非事件发生时的历史照片。
两款手机游戏各有一次首次完美通关奖励：跑酷全程无伤且240分、射击全程无伤且450分，各得5张体力卡。同一存档不重复领取，更换主鼠不重置。


## 便携版创建桌面快捷方式
将 Release 中的 create-desktop-shortcut.cmd 与 hamster-pet-portable-1.6.37.exe 放在同一文件夹后，双击 create-desktop-shortcut.cmd。脚本只创建当前用户的桌面快捷方式，不启动程序；已有同名快捷方式时会提示，不会覆盖。请先把便携程序放到固定位置，移动文件夹后需删除旧快捷方式再重新创建。便携版是 Windows 免安装版，不是手机版。


## 知识森林 / Forest of Knowledge
知识森林直接呈现在小镇外的大地图上；缩小地图后点击森林建模或地面“知识森林”字样，即可进入五处林间营地，不再增加工具栏按钮。主鼠可从地图进入，或在小镇第一视角走近北侧林间入口按E进入；成年NPC和能自主活动的幼鼠均会自然来访、学习后返回，森林内显示实际来访居民。首次到访需先与现有居民担任的向导交流：第一视角沿箭头走近按E，上帝视角点击向导并聚焦；向导以底部逐字台词和三项回复介绍操作，完成后解锁营地。第一视角隐藏营地侧栏与常驻操作提示，五处雕像现场标注01—05序号；桌面不显示方向/E按钮，触控设备保留必要控制。原有用户同样首次引导，保留知识叶片。森林草土、砂石、树皮、顺纹木材、叶面与营地设施使用共享颜色/法线贴图，池水有轻微波纹；大地图和近景复用同一材质。入口向导、主鼠与来访居民复用小镇FBX鼠鼠、毛发材质、年龄体型和行走动作；五处答题点保留原来的简化鼠鼠雕像，不随居民毛色和年龄变化。鼠标停在任一答题点的设施或负责答题的鼠鼠上，显示营地和居民名称，支持中英西三语。15道仓鼠常识三选一问答提供中英西三语解释和自动保存；移除知识手册按钮，找向导复习已学内容和来源。收集全部叶片可点亮知识树。俯瞰左键拖动旋转、右键/中键或Shift拖动平移、滚轮缩放，点击营地答题；或切换第一视角使用WASD/方向键行走、空格跳跃、拖动转向、靠近按E；手机横屏提供触摸方向按钮。Esc先关闭题目，再返回小镇。此地图是学习空间，森林进度独立保存。主鼠在森林里手动探索期间不自动扣体力；NPC继续正常消耗体力与活动。

Explore five woodland camps with 15 hamster-care questions, explanations, a saved field journal and a glowing completion tree. Chinese, English and Spanish are included. This educational space keeps its own progress and does not move town residents or spend their energy.

知识来源（2026-11-20核对）：[AVS](https://avs.nparks.gov.sg/pets/caring-for-a-pet/hamster/)、[RSPCA](https://www.rspca.org.uk/adviceandwelfare/pets/rodents/hamsters/environment)、[PDSA](https://www.pdsa.org.uk/pet-help-and-advice/looking-after-your-pet/small-pets/hamsters-as-pets)、[Merck](https://www.merckvetmanual.com/all-other-pets/hamsters/providing-a-home-for-a-hamster)。题目为原创概述，游戏拟人行为不是现实饲养指导。

![知识森林实际界面 / Forest of Knowledge](docs/knowledge-forest.png)

## 三线仓鼠 3D 模型 / Dwarf hamster model

v1.6.37 源码使用项目作者的仓鼠照片和腾讯混元生成的基础网格，经 Blender 调整体型、爪部和眼睛高光后导出实时版。桌面 3D 形态、小镇主鼠、居民、幼鼠及知识森林访客共用 balanced.glb。运行时绑定骨骼，分别驱动转头、前爪动作和交替步态。为控制多人同屏开销，小镇使用烘焙自贴图的顶点颜色和背纹，桌面近景额外加载 balanced-fur.bin 的精简毛发。真实动态与仿真形态保持不变。旧安装包不含本次替换。

The desktop 3D pet, town residents, pups and forest visitors share a lightweight dwarf hamster based on the owner's photos and a Tencent Hunyuan mesh refined in Blender. Runtime skinning drives the head, paws and gait. The town uses baked vertex colors. The desktop close-up adds a reduced fur layer. Older installers do not include this change.

### 历史版本 v1.6.6 居民模型试用（已替换） / Previous resident models (superseded)

源码现包含两款新模型：Mint Pet Hamster（CC0）及Hariidesu的Sketchfab hamster（CC BY 4.0）。每款最多分配给10位在世居民，居民不足20位时按现有人数均衡分配，不生成额外人口。模型与毛色写入居民资料，重载或排序不换模；主鼠不替换，森林中的同一居民保持一致。Mint款有银白、布丁、灰黑、灰紫毛色；金丝熊款有巧波（巧克力白斑）、火波（橙红白斑）、锈色、本色、奶油、黑色和银白。配色是游戏外观，不模拟真实品种遗传。加载失败保留原模型。

两款均使用12骨骼蒙皮及行走、待机、坐下、侧躺睡觉、轻幅度招手五种基础动作。Sketchfab款由403,963面减至39,999面，保留原贴图。这是基础动作试用，尚无眨眼、嘴型或独立手指动作，睡觉未制作闭眼。这些更新纳入 Windows v1.6.6。

The source now includes both Mint Pet Hamster (CC0) and Hariidesu's Sketchfab hamster (CC BY 4.0). Up to ten living residents use each model, balanced when fewer than twenty residents are available, without creating new residents. Assignments and coat colors persist in resident records; the main hamster is excluded. Mint has four coat colors, and the Syrian model has chocolate-banded, orange-banded, rust, golden, cream, black and silver coats. These are game appearances, not a biological genetics model. Both have twelve-bone skins and five basic skeletal clips; no facial, eyelid or finger animation. The Sketchfab runtime mesh has 39,999 triangles. Included in the Windows v1.6.6 release.

Sources: [Mint](https://mint.gg/free-3d-models/pet-hamster), [hamster by Hariidesu](https://sketchfab.com/3d-models/hamster-e9b90769611e41cdb28476d9f0284ff5). Attribution, licenses and modifications: [asset licenses](ASSETS_LICENSE.md) and [Sketchfab derivative notice](assets/models/sketchfab-hamster/LICENSE.md).

### Windows 自动更新

v1.6.25 修复自动检查未启动的问题。Windows 安装版和可写目录中的便携版在启动 30 秒后、之后每 6 小时检查 GitHub 正式发行版并校验下载。面板关闭且系统空闲 3 分钟后自动安装并重新打开。未运行更新器的旧版本需先手动升级一次。仅本地打包的版本不会通过 GitHub 分发。

小镇草地会随主鼠脚步轻微向外压弯，沿行进方向拖动，离开后回弹。

从 v1.6.21 起，单文件便携版每次启动使用独立的临时目录，避免重复打开时清除正在运行的素材。

小镇三款仓鼠模型均使用左右腿交替的步态。两款新模型使用独立髋部、小腿和脚部关节。

### 手机端构建

Android 和 iOS 使用与 Windows 相同的小镇资源。[下载 Android v1.6.36 测试 APK](https://github.com/lambily555/hamster-pet/releases/download/v1.6.36/hamster-pet-android-test-1.6.36.apk)。APK 使用调试签名，面向测试分发。Android 源码需要 JDK 21 和 Android SDK 36。进入 mobile 后安装依赖并运行 pnpm sync，再在 android 目录运行 Gradle 的 assembleDebug 生成测试 APK。iOS 工程可在 macOS 的 Xcode 中构建，安装到真机需要 Apple 签名。

保存 AI 对话设置时会校验 API 地址，并尝试通过模型列表确认密钥和模型。该检查不会发送聊天内容。自定义服务缺少模型列表时会提示未验证。AI 回复跟随主页语言。
