# 素材许可说明

本仓库采用“代码与素材分开授权”的方式。

## 程序代码

`src/`、`scripts/` 及项目配置文件按照根目录 `LICENSE` 中的 MIT License 发布。

## 鼠鼠影像与声音

`assets/videos/matted/`、鼠鼠头像、图标及 `assets/audio/hamster-happy.mp3` 来源于项目作者拥有的真实仓鼠素材。版权归原作者所有，仅允许随本项目用于演示、学习和非商业运行。未经原作者书面许可，不得单独提取、重新销售、训练模型或用于其他商业项目。

2026-09-11 更新的六个真实动态文件（`groom-a.webp`、`eat-a.webp`、`eat-b.webp`、`idle-a.webp`、`idle-b.webp`、`groom-b.webp`）已由项目作者确认拥有素材或取得授权，并允许公开处理后的透明动画，适用上述素材使用条款。原始视频不包含在公开仓库中。

## 食物图片

`assets/foods/` 为项目交互使用的处理后图片。仅允许随本项目用于演示、学习和非商业运行，不授予单独再分发或商业使用权。

## AI 漫剧鼠鼠动画

`assets/ai-drama-pet/` 中的透明动画由项目作者拥有的真实仓鼠照片和视频作为形象与动作参考，通过生成式图像、视频处理和透明背景处理制作。版权归项目作者所有，仅允许随本项目用于演示、学习和非商业运行。未经项目作者书面许可，不得单独提取、重新销售、用于训练模型或用于其他商业项目。

公开仓库仅包含应用运行所需的最终 WebP 动画和动作清单，不包含作者的原始照片、动作母版、逐帧工程文件、测试截图或生成缓存。

## CC0 仓鼠3D模型

`assets/models/booth-hamster/restored/Assets/Ham/` 中的 `Ham.fbx`、`Ham.png` 和 `Ham_mask.png` 来自如月十二制作的“ハムちゃん/Hamster”。作者在 BOOTH 商品页面明确将3D模型数据以 CC0 发布，因此模型允许复制、修改、商用和再分发。

- 作者：如月十二
- 原始名称：オリジナル3Dモデル「ハムちゃん/Hamster」
- 来源：https://booth.pm/en/items/2621226
- 许可：CC0 1.0 Universal

仓库没有包含 VRCSDK、UTS2.0、WFUnlit Shader 或完整 Unity 工程；这些第三方组件拥有各自的许可。

## 程序化鼠鼠小屋

`src/town-cottage.js` 由本项目代码生成建筑几何、细毛绒、苔藓、蘑菇以及木纹画布材质，按仓库代码许可发布。参考图片仅用于外观方向，不作为纹理或其他运行资源分发；预览 GLB 和测试截图不包含在公开仓库中。
菜园与中心广场由 src/town-grounds.js 的程序几何和 Canvas 纹理生成，遵循仓库代码许可；参考照片不包含在发布内容中。
零食铺、医院、殡仪馆与纪念馆同样由 src/town-grounds.js 的程序几何和 Canvas 招牌生成，遵循仓库代码许可；用户提供的参考图及预览截图不作为运行资源分发。
墓园由 src/town-grounds.js 程序几何与 Canvas 铭牌生成，遵循仓库代码许可；参考图不作为运行素材发布。

鼠鼠饭馆的建筑、瓦片、餐桌和厨房均由项目代码生成，参考照片不随项目分发。


## Mariah Carey 名人堂
建筑、唱片、展柜及占位画面由代码生成。按项目维护者2026年10月13日的明确发布要求，assets/mariah-hall/ 中运行所需的专辑、照片与立牌图片随仓库分发。这些图片由维护者提供，版权归各原权利人所有，不适用本项目代码的开源许可，也未确认获得原权利人的再分发授权。非商业使用不等于已获得版权许可。缺失图片时仍使用程序生成的占位画面。

## 宠物之家与 Cube Pets

宠物之家建筑、货架、柜台、花盆、宠物窝与玩具由 `src/town-pet-home.js` 程序生成。用户参考图片仅用于建模方向，不作为运行素材或贴图公开。

`assets/models/cube-pets/animal-*.glb`（全部24种动物）、`Textures/colormap.png` 来自 Kenney Cube Pets 2.0，按 CC0 使用及再分发，原始许可保存在同目录 `License.txt`。
来源：https://kenney.nl/assets/cube-pets
许可：https://creativecommons.org/publicdomain/zero/1.0/
仅发布运行所需的24种动物及共用颜色贴图，原始下载包和预览截图不包含在公开仓库。

玩家上传的定制贴图只保存在本机用户存档中，不随公开仓库分发。公开目录仅收录运行需要的24个GLB、配套色图及原始CC0许可，不收录原始下载压缩包。

## 饭馆收银机

薄荷绿色收银机、飞瓜子、星星粒子和金额文字均由代码生成，叮声由Web Audio合成。用户参考图片不作为运行贴图随仓库分发。

## 建筑表面材质（2026-10-20）

`assets/town-materials/` 包含ambientCG的WoodFloor051、Marble012、Tiles074，共9张512px运行JPG（颜色、OpenGL法线、粗糙度），依据CC0 1.0可使用、修改和公开再分发。来源、许可和缩放说明见同目录LICENSE.md；原始ZIP和预览测试资料不公开。诊所瓷白砖纹理由项目代码生成。

2026-10-20补充：瓷白砖、水磨石、弹性地板、陶砖、石灰岩、板岩及灰泥/涂料/护墙板/釉砖/装饰墙纹理由项目代码生成，随项目代码许可分发；原ambientCG材质保留来源及CC0说明。

2026-10-20补充：`src/town-world-surfaces.js` 的草地、泥土、碎石、石材、屋顶、树皮、叶面、涂漆、金属及织物颜色/高度图均为项目原创程序纹理，随项目代码许可分发。《Last Shift: Gas Station》仅作材质表现参考，官方截图及游戏素材未纳入运行资源或公开仓库。

2026-10-21补充：门窗/家具木纹及烤漆纹理由程序生成；外围树干、分枝、树冠与叶片由`src/town-trees.js`原创生成，随项目代码许可分发，无新增第三方素材。

- 每日老虎机的体力卡、瓜子袋和长寿卡为本项目原创内联SVG绘图，位于src/town-lottery.js，无外部图片依赖，随项目代码许可发布。


## Knowledge Forest (2026-11-20)
Forest terrain geometry and question text are original project content. Forest hamsters reuse the existing licensed hamster FBX and textures documented above. src/forest-surfaces.js generates original shared color and normal maps for grass, soil, gravel, stone, wood, bark, foliage, roof, enamel, metal and rippled water; no new external textures are included. docs/knowledge-forest.png is an in-app render of these assets. Care sources are credited in src/forest-knowledge.js and README.

## Mint Pet Hamster trial / Mint居民模型试用（2026-11-28）

- Source: https://mint.gg/free-3d-models/pet-hamster
- Author/provider: Mint; AI-generated static model. License: CC0 1.0, https://creativecommons.org/publicdomain/zero/1.0/ . The provider permits commercial use, modification and redistribution.
- `assets/models/mint-hamster/hamster.glb` is the unmodified download. `hamster-rigged.glb` adds project-created skin weights, eight bones and five basic animation clips. `scripts/rig-mint-hamster.py` reproduces this derivative with Python 3; Python is not needed to run the app.
- Mint's original asset contains no skeleton or animations. Added animations are a limited prototype, not supplied by Mint. No face, finger or eyelid rig is included.
- The requested Sketchfab source has now been supplied by the user and inspected; its derivative is included as described below.

## Sketchfab hamster by Hariidesu (2026-11-29)

Source: https://sketchfab.com/3d-models/hamster-e9b90769611e41cdb28476d9f0284ff5 . Creator: Hariidesu (https://sketchfab.com/Hariidesu). License: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/ .

The source is described by its author as AI-generated with Meshy. The project reduced the mesh from 403,963 to 39,999 triangles and added an eight-bone skin plus five animation clips. The original contained no skeleton or animation. The derivative retains CC BY 4.0 attribution; no endorsement is implied. See assets/models/sketchfab-hamster/LICENSE.md for details and reproduction instructions. Only the runtime derivative and license notice are published; original archive and working files remain local.

## balanced.glb and balanced-fur.bin
Project-specific dwarf hamster based on the owner’s photographs and Tencent Hunyuan output, edited and optimized in Blender. Original photographs, FBX and Blender sources are excluded. No separate third-party reuse license is granted here.
