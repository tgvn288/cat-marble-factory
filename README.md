# 猫猫弹珠厂

**金标传承 · v4.4.1**　像素风增量游戏　|　Windows x64　|　单机离线　|　MIT

**[下载 Windows 版 ZIP](https://github.com/tgvn288/cat-marble-factory/releases/download/v4.4.1/cat-marble-factory-4.4.1-windows-x64.zip)**　·　[中文图文说明](游戏说明.md)　·　[快速开始](desktop/快速开始.txt)　·　[全部版本](https://github.com/tgvn288/cat-marble-factory/releases)

一颗弹珠走中间的 **+4** 门，出来五颗。等你升到三颗连发，左边的 **×3** 门就更划算了。把门交给猫工，去工业园织一块布、印一张卡，再带着新牌把快递送上云海。

![暖阳车间里的第一台弹珠机](docs/images/factory.png)

## 第一次玩

1. 下载上方的 Windows 压缩包，解压后双击 **猫猫弹珠厂.exe**。GitHub 页面里的 `Source code` 是开发用的源码包。
2. 用 `1`、`2`、`3` 选存档，回车进主厂。鼠标瞄准绿色加法门，按住左键或空格加速。赚到 100 金币按 `1` 升价值，攒够 500 按 `2` 升速度。
3. 右键锁门，左键解除。累计入袋 350 颗后按 `[` 三选一。完成六个车间后，按 `R` 扩建，带着喜欢的强化开始下一班。
4. 按 `H` 找入口，按 `F1` 打开内置图文说明。查阅时游戏暂停，用 `Ctrl + F` 搜索，按 `Esc` 接着玩。

桌面版需要 64 位 Windows、.NET Framework 4.8 和 Microsoft Edge WebView2 Runtime。游戏无需登录。压缩包内另有可独立打开的 **游戏说明.html**。单独复制 EXE 也能运行并查看内置说明。

## 猫工们在忙什么

| 猫爪工业园 · F5 | 猫爪快递 · Tab |
| --- | --- |
| ![九座生产车间](docs/images/mill.png) | ![送达后选择卡牌或合成强化](docs/images/combine.png) |
| 分配猫工，把矿石、云棉、萤砂加工成装备和卡牌。缺料时一键预留，攒齐材料再回来制造。 | 八支队伍，64 张牌，27 件遗物。选路线、换手牌、合成、烫金，挑战 12 项四档悬赏。 |
| **猫爪远征 · F2** | **巨像讨伐 · F4** |
| ![三只猫咪在风车草原作战](docs/images/combat.png) | ![巨像弱点和核心进度](docs/images/core.png) |
| 从 18 只猫里挑三只出战。练招式，嵌宝石，配双系祝福，闯过 12 张地图的 120 个主线关卡。 | 让弹珠命中弱点，趁破甲追击。第二轮起还能击碎核心，收集 60 枚星印。 |

**试一条能绕回厂里的路线。** 按 `F5` 进园，按 `3` 造一顶帽子送给橘子。按 `4` 印「矿洞小车」，按 `E` 携带。回主厂按 `Tab` 开新局，打出装配牌并成功送达，园区就能收到彩晶墨和园币。按 `F3` 派车去白鸽邮巷，把印箔运回来研习专精。车站收集的站章还能提高主厂金币收入。

[从第一件装备开始](游戏说明.md#第一次联动)　·　[远征配队](游戏说明.md#猫爪远征和队伍养成)　·　[金标传承](游戏说明.md#扩建和金标传承)　·　[按键速查](游戏说明.md#主厂按键速查)

## 存档和更新

- 桌面版有三个独立存档位，自动保存，`Ctrl + S` 立即保存。标题页按 `B` 看备份。进度保存在 `%LOCALAPPDATA%\CatMarbleFactory\Saves`。
- 同一 Windows 账户更新时可以直接使用原档。换电脑前先在设置里导出 JSON。到新电脑选空位，按 `I` 导入并核对。分享程序时不需要附带自己的进度。
- 网页版和桌面版分别存档。旧版玩家请参照[迁移、备份和常见问题](游戏说明.md#存档分享和常见问题)。

## 从源码构建

玩法与画面使用 JavaScript 和 Canvas，Windows 窗口与本地存档使用 C# 和 WebView2。代码、像素图和音乐都在仓库里。构建游戏无需先安装 npm 依赖。

只想查看可运行的离线网页时，准备 Node.js，进入仓库根目录执行以下命令，再打开生成的 `猫猫弹珠厂.html`。三档标题页和内置手册属于桌面版。

```shell
node build.cjs
```

构建 Windows 版需要 Node.js、Python 3、Pillow 和 .NET Framework 4.8 的 64 位编译器。首次准备时，脚本从 NuGet 获取 [WebView2 SDK 1.0.4370.26](https://www.nuget.org/packages/Microsoft.Web.WebView2/1.0.4370.26) 并校验 SHA-256。资源准备好后可离线重建。

```powershell
python -m pip install "Pillow>=9.1"
python desktop/tools/sdk.py
python desktop/build.py --html
```

成品在 `Windows版` 和根目录的 `猫猫弹珠厂-Windows-x64.zip`。运行 `npm test` 可检查模块、经济、存档和跨玩法结算。更多细节见[开发规范](开发规范.md)、[远征逻辑](远征逻辑接口.md)、[素材索引](远征素材索引.md)、[卡牌合约](卡牌合约接口.md)与[巨像玩法](巨像玩法接口.md)。

## 开源许可

Copyright © 2026 tgvn288

项目代码、文档、原创像素画、原创音乐与音效按 [MIT 许可](LICENSE) 开放，允许修改、分享和商用。分发副本或实质性部分时请保留版权与许可声明。第三方组件适用各自的许可，Windows 发行包在 `WebView2` 目录中附带微软的许可和声明。

欢迎通过 [Issues](https://github.com/tgvn288/cat-marble-factory/issues) 反馈问题。请附上版本号、所在页面和复现步骤，公开反馈前记得遮住截图中的个人信息。
