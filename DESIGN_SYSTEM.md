# Design System

> 现代、简约、高级感的设计系统 - Apple + Linear 风格

## 1. 颜色系统

### 基础色板（黑白灰）
```css
/* Base Colors - 黑白灰主色调 */
base-0    #FFFFFF  /* 纯白 */
base-50   #FAFAFA  /* 几乎白 */
base-100  #F5F5F5  /* 浅灰背景 */
base-200  #E5E5E5  /* 边框灰 */
base-300  #D4D4D4  /* 分割线灰 */
base-400  #A3A3A3  /* 禁用灰 */
base-500  #737373  /* 次要文本灰 */
base-600  #525252  /* 深灰 */
base-700  #404040  /* 更深灰 */
base-800  #262626  /* 暗黑模式背景 */
base-900  #171717  /* 深黑 */
base-950  #0A0A0A  /* 几乎黑 */
base-1000 #000000  /* 纯黑 */
```

### 主色调（Primary - 紫蓝）
```css
/* Primary Colors - 品牌主色 */
primary-50   #F5F5FF
primary-100  #E8E8FF
primary-200  #D4D4FF
primary-300  #B3B3FF
primary-400  #8C8CFF
primary-500  #6666FF  /* 主色 */
primary-600  #4D4DFF
primary-700  #3333FF
primary-800  #1A1AFF
primary-900  #0000FF
```

### 强调色（Accent - 绿色）
```css
/* Accent Colors - 强调色 */
accent-50   #F0FDF4
accent-100  #DCFCE7
accent-200  #BBF7D0
accent-300  #86EFAC
accent-400  #4ADE80
accent-500  #22C55E  /* 主强调色 */
accent-600  #16A34A
accent-700  #15803D
accent-800  #166534
accent-900  #14532D
```

### 语义色
```css
/* Semantic Colors - 语义化颜色 */
semantic-success #22C55E  /* 成功 - 绿色 */
semantic-warning #F59E0B  /* 警告 - 橙色 */
semantic-error   #EF4444  /* 错误 - 红色 */
semantic-info    #3B82F6  /* 信息 - 蓝色 */
```

### 表面色
```css
/* Surface Colors - 表面/背景色 */
surface          #FFFFFF           /* 主表面 */
surface-secondary #FAFAFA         /* 次表面 */
surface-tertiary  #F5F5F5         /* 三级表面 */
surface-overlay   rgba(0,0,0,0.5) /* 遮罩层 */
```

### 边框色
```css
/* Border Colors - 边框颜色 */
border          #E5E5E5  /* 默认边框 */
border-secondary #F5F5F5 /* 次要边框 */
border-focus    #6666FF  /* 聚焦边框 */
```

---

## 2. Spacing 系统

基于 **4px 基础单位** 的间距系统：

```css
spacing-0   0px
spacing-0.5 2px
spacing-1   4px    /* 基础单位 */
spacing-1.5 6px
spacing-2   8px
spacing-2.5 10px
spacing-3   12px
spacing-3.5 14px
spacing-4   16px   /* 4倍基础单位 */
spacing-5   20px
spacing-6   24px
spacing-7   28px
spacing-8   32px
spacing-9   36px
spacing-10  40px
spacing-11  44px
spacing-12  48px
spacing-14  56px
spacing-16  64px
spacing-20  80px
spacing-24  96px
spacing-28  112px
spacing-32  128px
```

---

## 3. 圆角规范

```css
radius-none  0px
radius-sm    4px    /* 小圆角 - 标签、徽章 */
radius       6px    /* 默认圆角 */
radius-md    8px    /* 中圆角 - 按钮、输入框 */
radius-lg    12px   /* 大圆角 - 卡片 */
radius-xl    16px   /* 超大圆角 - 模态框 */
radius-2xl   20px   /* 特大圆角 */
radius-3xl   24px   /* 巨大圆角 */
radius-full  9999px /* 完全圆形 */
```

---

## 4. 阴影规范

```css
/* 基础阴影 */
shadow-xs    /* 极小阴影 - 微妙提示 */
shadow-sm    /* 小阴影 - 卡片悬浮 */
shadow       /* 默认阴影 */
shadow-md    /* 中等阴影 */
shadow-lg    /* 大阴影 - 模态框 */
shadow-xl    /* 超大阴影 - 弹出层 */
shadow-2xl   /* 特大阴影 */

/* 特殊阴影 */
shadow-inner   /* 内阴影 */
shadow-soft    /* 柔和阴影 - Linear 风格 */
shadow-glow    /* 发光效果 */
shadow-glow-lg /* 大发光效果 */
shadow-none    /* 无阴影 */
```

---

## 5. 动画规范

### 动画时长
```css
duration-fast   150ms  /* 快速 - 微交互 */
duration-normal 200ms  /* 正常 - 常规动画 */
duration-slow   300ms  /* 慢速 - 复杂动画 */
duration-slower 500ms  /* 更慢 - 页面切换 */
```

### 缓动函数
```css
ease-linear    linear                           /* 线性 */
ease-in        cubic-bezier(0.4, 0, 1, 1)      /* 缓入 */
ease-out       cubic-bezier(0, 0, 0.2, 1)      /* 缓出 - 推荐 */
ease-in-out    cubic-bezier(0.4, 0, 0.2, 1)    /* 缓入缓出 */
ease-bounce    cubic-bezier(0.68, -0.55, 0.265, 1.55) /* 弹跳 */
ease-snap      cubic-bezier(0.25, 0.46, 0.45, 0.94)   /* 快速吸附 */
```

### 预设动画
```css
animate-fade-in        /* 淡入 */
animate-fade-out       /* 淡出 */
animate-slide-in-up    /* 从下滑入 */
animate-slide-in-down  /* 从上滑入 */
animate-slide-in-left  /* 从右滑入 */
animate-slide-in-right /* 从左滑入 */
animate-scale-in       /* 缩放淡入 */
animate-scale-out      /* 缩放淡出 */
animate-spin           /* 旋转 */
animate-pulse          /* 脉冲 */
animate-bounce         /* 弹跳 */
```

---

## 6. 字体层级

### 字体家族
```css
font-sans    Inter, system-ui, -apple-system, ...  /* 无衬线 - 主字体 */
font-mono    JetBrains Mono, Menlo, Monaco, ...    /* 等宽 - 代码 */
font-display Inter, system-ui, sans-serif         /* 展示字体 */
```

### 字号系统
```css
text-2xs   10px / 14px  /* 极小 - 辅助信息 */
text-xs    12px / 16px  /* 小号 - 标签、时间戳 */
text-sm    14px / 20px  /* 小号 - 正文辅助 */
text-base  16px / 24px  /* 基础 - 正文 */
text-lg    18px / 28px  /* 大号 - 强调正文 */
text-xl    20px / 28px  /* 超大 - 小标题 */
text-2xl   24px / 32px  /* 二级标题 */
text-3xl   30px / 36px  /* 三级标题 */
text-4xl   36px / 40px  /* 四级标题 */
text-5xl   48px / 52px  /* 五级标题 */
text-6xl   60px / 64px  /* 六级标题 */
text-7xl   72px / 76px  /* 七级标题 */
text-8xl   96px / 100px /* 八级标题 - Hero */
```

### 字重
```css
font-thin       100
font-extralight 200
font-light      300
font-normal     400  /* 正文 */
font-medium     500  /* 强调 */
font-semibold   600  /* 标题 */
font-bold       700  /* 重要标题 */
font-extrabold  800
font-black      900
```

---

## 7. Z-Index 管理方案

```css
z-negative      -1    /* 背景装饰 */
z-0              0    /* 默认层 */
z-10            10    /* 轻微提升 */
z-20            20    /* 轻微提升 */
z-30            30    /* 轻微提升 */
z-40            40    /* 轻微提升 */
z-50            50    /* 轻微提升 */
z-dropdown     100    /* 下拉菜单 */
z-sticky       200    /* 粘性元素 */
z-fixed        300    /* 固定元素 */
z-modal-backdrop 400  /* 模态框背景 */
z-modal        500    /* 模态框 */
z-popover      600    /* 弹出层 */
z-tooltip      700    /* 工具提示 */
z-toast        800    /* Toast 通知 */
z-max          999    /* 最高层 */
```

---

## 8. 响应式断点

```css
/* Mobile First 断点 */
xs    375px   /* 小手机 */
sm    640px   /* 大手机 */
md    768px   /* 平板 */
lg    1024px  /* 小桌面 */
xl    1280px  /* 桌面 */
2xl   1536px  /* 大桌面 */
3xl   1920px  /* 超大桌面 */
```

### 使用示例
```css
/* 移动端优先 */
.text-sm        /* 默认小号 */
.md:text-base   /* 平板及以上基础号 */
.lg:text-lg     /* 桌面及以上大号 */
```

---

## 9. 组件尺寸规范

### 小号（SM）
```css
height:    32px
paddingX:  12px
fontSize:  14px
iconSize:  16px
gap:       6px
```

### 中号（MD）- 默认
```css
height:    40px
paddingX:  16px
fontSize:  14px
iconSize:  18px
gap:       8px
```

### 大号（LG）
```css
height:    48px
paddingX:  24px
fontSize:  16px
iconSize:  20px
gap:       10px
```

---

## 10. 使用指南

### Tailwind 类名使用

```tsx
// 颜色
<div className="bg-base-900 text-base-50">
<div className="bg-primary-500 text-white">
<div className="border-border">

// 间距
<div className="p-4 gap-3">
<div className="mt-6 mb-8">

// 圆角
<button className="rounded-lg">
<div className="rounded-xl">

// 阴影
<div className="shadow-soft">
<div className="shadow-lg">

// 字体
<h1 className="text-4xl font-semibold">
<p className="text-base text-base-500">

// 动画
<div className="animate-fade-in duration-200 ease-out">

// Z-Index
<div className="z-modal">

// 响应式
<div className="text-sm md:text-base lg:text-lg">
```

### 暗黑模式

```tsx
// 使用 dark: 前缀
<div className="bg-white dark:bg-base-900">
<div className="text-base-900 dark:text-base-50">
```

---

## 设计原则

1. **克制** - 最小化颜色使用，黑白灰为主
2. **层次** - 通过灰度变化建立视觉层次
3. **呼吸** - 充足的留白，宽松的间距
4. **微妙** - 柔和的阴影，细腻的过渡
5. **一致** - 统一的圆角、间距、字号
6. **响应式** - 移动端优先，渐进增强
