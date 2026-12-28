Adding folders one by one?

`dsh-workspace-creator` upgrades the official **Add workspace** action and shortcut in DeepSeek Harness (`>= 0.4.0-rc.1 < 0.5.0`) with a native batch dialog — add a single folder or all subfolders, format workspace names, rename inline, and confirm in one click. Version 0.2.x targets DSH 0.4.x and Cordis 4.3; DSH 0.3.x users should stay on 0.1.x.

<h1 align='center'>
<samp>dsh-workspace-creator</samp>
</h1>

<p align='center'>
  <samp>Batch add workspaces, format names, rename inline</samp>
<br>
<br>
<a href='https://www.npmjs.com/package/dsh-workspace-creator'>
<img src='https://img.shields.io/npm/v/dsh-workspace-creator?color=333&labelColor=555&style=flat-square' alt='version'/>
</a>
<br>
<br>
<samp>English | <a href='./README.zh.md'>简体中文</a></samp>
</p>

<p align='center'>
  <img src='./docs/assets/demo.gif' alt='dsh-workspace-creator demo' />
</p>

## Usage

```bash
dsh plugin --profile web add dsh-workspace-creator
```

Restart DSH. Click the **Add workspace** icon or press its shortcut to open the batch creator dialog. No configuration.

## License

[MIT](./LICENSE.md)
