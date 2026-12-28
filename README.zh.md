还在一个一个手动添加工作区目录？

`dsh-workspace-creator` 为 DeepSeek Harness（`>= 0.4.0-rc.1 < 0.5.0`）升级官方**添加工作区**入口与快捷键，提供原生批量添加弹窗——支持单独添加目录、一键导入目录下所有子目录、格式化工作区名称、点击单项内联改名并一键确认添加。0.2.x 面向 DSH 0.4.x 与 Cordis 4.3；DSH 0.3.x 用户请继续使用 0.1.x。

<h1 align='center'>
<samp>dsh-workspace-creator</samp>
</h1>

<p align='center'>
  <samp>批量添加工作区、格式化名称、内联重命名</samp>
<br>
<br>
<a href='https://www.npmjs.com/package/dsh-workspace-creator'>
<img src='https://img.shields.io/npm/v/dsh-workspace-creator?color=333&labelColor=555&style=flat-square' alt='version'/>
</a>
<br>
<br>
<samp><a href='./README.md'>English</a> | 简体中文</samp>
</p>

<p align='center'>
  <img src='./docs/assets/demo.gif' alt='dsh-workspace-creator 演示' />
</p>

## 使用

```bash
dsh plugin --profile web add dsh-workspace-creator
```

重启 DSH。点击侧边栏**添加工作区**图标或按下对应快捷键即可打开批量添加弹窗，无需任何配置。

## 许可证

[MIT](./LICENSE.md)
