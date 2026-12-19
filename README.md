# 牙吠神 · 五兽合体

[打开 Web App](https://silverbullet522.github.io/supersentai/)　·　[合体形态](https://silverbullet522.github.io/supersentai/?view=robot)　·　[神鹰翻翼](https://silverbullet522.github.io/supersentai/?view=wings)

这是一个非官方的三维模型展示项目。拖动模型旋转视角，用滚轮或双指缩放。可以单独查看每只神兽、拖动拆合进度、选择转轴和滑轨，或进入「分步合体」查看各阶段。合体后可在「关节摆姿」中调整角度并保存图片。

模型和 Three.js 随站点一起发布。首次联网载入并完成缓存后，可以离线使用。自定义姿势只保存在当前浏览器。浏览器支持安装时，可通过工具栏或浏览器菜单将应用添加到设备。

## 本地运行

需要支持 WebGL 和 DecompressionStream 的现代浏览器。在仓库根目录运行以下命令，然后打开 [本地站点](http://localhost:8000/)。

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

## 项目结构

- `docs/src/viewer.js` 管理相机、摆姿和交互。
- `docs/src/rig.js` 计算关节、滑轨和各模块的运动。
- `docs/src/geometry.js` 和 `docs/assets/` 分别保存网格解码逻辑和模型数据。
- `docs/src/steps.js` 包含分步合体说明。
- `docs/sw.js` 管理离线缓存。发布改动时请更新版本号，确保新资源被完整缓存。

GitHub Pages 从 `main` 分支的 `/docs` 发布，无需安装依赖或执行构建命令。

## 参考与许可

参考 [万代 SMP 牙吠神](https://www.bandai.co.jp/candy/products/2027/1000253322.html) 和 [组装说明书](https://www.bandai.co.jp/candy/pdf/guide2022/1000174576.pdf)。为兼顾单体与合体造型，部分收纳结构和关节行程经过调整。模型仅供交互展示。

Three.js 使用 [MIT 许可证](docs/vendor/LICENSE.txt)。相关角色名称和品牌归原权利人所有。
