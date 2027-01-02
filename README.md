# Smart Portal · cybr-gate

静态工具目录。英文首页 `/`，中文首页 `/zh/`。小白建站阅读器有两种界面，嵌入的教程仍是中文。

## 修改与预览

- `tools.csv`：按展示和快捷键顺序维护工具。span 为桌面六列网格占用的列数（2、3、4、6），图标路径见 `icons.json`，分类和首页双语文案见 `templates/home.json`。可选的 `url_zh` 字段可为中文首页指定独立链接；留空时沿用 `url`。含逗号的字段用双引号包裹。
- `页面清单.csv`：维护路由、语言配对与页面元数据。`templates/` 为模板。
- HTML 已提交为静态产物，勿直接编辑。Python 3.9+，无需安装依赖。

```sh
python3 build.py
python3 -m http.server 8000 --bind 127.0.0.1
```

打开 http://127.0.0.1:8000/ 。本地文件服务器不执行 Vercel 的代理、深层重写和自定义 404。部署整个目录时保留 vercel.json。

更新页面清单后，在本机同步站点地图并检查：

```sh
S=../SEO-Playbook/05_工具脚本
python3 "$S/gen_sitemap_llms.py" --csv 页面清单.csv --base https://www.ok9981.com --brand "Smart Portal" --out .
python3 "$S/audit_local.py" --dir . --out /tmp/portal-audit
git diff --check
```

## 回归清单

1. 禁用 JS，两种语言仍各有 14 个链接。
2. `/` 聚焦，搜索「宝宝」，Alt+1 打开 nameSelector。Esc 清空；无结果时可点击清空。
3. 点击星标后切换语言，在收藏中核对同一工具；收藏保存在当前浏览器。访问两种首页后离线刷新，目录保留，出现离线提示。第三方工具不提供离线保证。
4. 在 Vercel 预览验证 `/name/`、`/nameSelector/`、`/gua/` 代理，及 `/codecraft/` 的参数、片段转发。
5. 发布前保存当前部署 ID，回退时切回上一个部署并重新联网刷新。
