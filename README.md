# 🎮 盘灵古域Wiki&攻略站

MinecraftRPG地图盘灵古域的Wiki&攻略站。 

Game guide about a Minecraft RPG map 盘灵古域.

## 维护与协作

- [项目速览与协作约定](AGENTS.md) 供维护者、ChatGPT 和 Codex 使用。[Gemini 入口](GEMINI.md) 引用同一份约定。
- [站点维护手册](docs/MAINTENANCE.md) 收录数据来源、图鉴分类、组件用法、材质规范和待核对事项。
- [组件审计记录](docs/COMPONENT-AUDIT.md) 记录存档、离线更新等问题的复现和验证结果。

## 📖 部署指南 Deployment

### Project setup

Requires Node.js 22.18.0 or later and pnpm.

```
cd docs
pnpm install --frozen-lockfile
```

### Compiles and hot-reloads for development

```
pnpm docs:dev
```

### Compiles and minifies for production

```
pnpm docs:build
```

