# FC 模拟器 - 技术架构文档

## 1. 架构设计

```mermaid
graph TB
    UI["UI 层 (React + TypeScript)"]
    EMU["模拟器核心层"]
    RENDER["渲染层 (Canvas 2D)"]
    AUDIO["音频层 (Web Audio API)"]

    subgraph UI_Layer["UI 层"]
        UI1["主界面组件"]
        UI2["ROM 加载组件"]
        UI3["控制面板组件"]
        UI4["设置面板组件"]
    end

    subgraph Emulator_Core["模拟器核心层"]
        CPU["CPU (6502)"]
        PPU["PPU (图形处理器)"]
        APU["APU (音频处理器)"]
        MAPPER["Mapper (内存映射)"]
        BUS["系统总线"]
        ROM["ROM 解析器"]
    end

    subgraph Render_Layer["渲染层"]
        CANVAS["Canvas 渲染器"]
        FRAMEBUF["帧缓冲管理"]
    end

    subgraph Audio_Layer["音频层"]
        WAVEGEN["波形生成器"]
        MIXER["音频混合器"]
    end

    UI --> EMU
    EMU --> RENDER
    EMU --> AUDIO
```

## 2. 技术选型

- **前端框架**：React@18 + TypeScript
- **构建工具**：Vite@5
- **样式方案**：TailwindCSS@3
- **渲染引擎**：Canvas 2D API
- **音频引擎**：Web Audio API
- **包管理器**：npm

## 3. 项目结构

```
fc-sim/
├── src/
│   ├── components/          # React 组件
│   │   ├── Emulator.tsx     # 模拟器主组件
│   │   ├── GameCanvas.tsx   # 游戏画布组件
│   │   ├── RomLoader.tsx    # ROM 加载组件
│   │   ├── ControlPanel.tsx # 控制面板组件
│   │   └── Settings.tsx     # 设置面板组件
│   ├── emulator/            # 模拟器核心
│   │   ├── cpu/             # 6502 CPU 实现
│   │   │   ├── cpu.ts       # CPU 主类
│   │   │   ├── instructions.ts # 指令集
│   │   │   └── addressing.ts   # 寻址模式
│   │   ├── ppu/             # PPU 实现
│   │   │   ├── ppu.ts       # PPU 主类
│   │   │   └── rendering.ts # 渲染逻辑
│   │   ├── apu/             # APU 实现
│   │   │   ├── apu.ts       # APU 主类
│   │   │   ├── channels.ts  # 音频声道
│   │   │   └── audio.ts     # Web Audio 封装
│   │   ├── mapper/          # Mapper 实现
│   │   │   ├── mapper.ts    # Mapper 接口
│   │   │   └── mapper0.ts   # Mapper 0 (NROM)
│   │   ├── rom/             # ROM 解析
│   │   │   └── ines.ts      # iNES 格式解析
│   │   ├── input/           # 输入处理
│   │   │   └── controller.ts # 手柄控制器
│   │   └── bus.ts           # 系统总线
│   ├── hooks/               # React Hooks
│   │   └── useEmulator.ts   # 模拟器 Hook
│   ├── types/               # 类型定义
│   │   └── emulator.ts      # 模拟器类型
│   ├── App.tsx              # 应用入口
│   ├── main.tsx             # 主入口
│   └── index.css            # 全局样式
├── index.html
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

## 4. 核心模块设计

### 4.1 CPU 模块

| 类/函数 | 职责 |
|---------|------|
| CPU | 6502 处理器主类，管理寄存器、标志位、执行周期 |
| Instructions | 151 条指令的具体实现 |
| AddressingModes | 13 种寻址模式的实现 |

### 4.2 PPU 模块

| 类/函数 | 职责 |
|---------|------|
| PPU | 图形处理器主类，管理 VRAM、OAM、渲染周期 |
| Renderer | 扫描线渲染逻辑，背景/精灵渲染 |

### 4.3 APU 模块

| 类/函数 | 职责 |
|---------|------|
| APU | 音频处理器主类，管理 5 个声道 |
| PulseChannel | 方波声道实现 |
| TriangleChannel | 三角波声道实现 |
| NoiseChannel | 噪声声道实现 |
| DMCChannel | DMC 声道实现 |
| AudioManager | Web Audio API 封装 |

### 4.4 Mapper 模块

| 类/函数 | 职责 |
|---------|------|
| Mapper | Mapper 抽象接口 |
| Mapper0 | NROM Mapper 实现 |

## 5. 关键数据结构

### 5.1 CPU 寄存器

```typescript
interface CPURegisters {
  A: number;      // 累加器
  X: number;      // X 索引寄存器
  Y: number;      // Y 索引寄存器
  PC: number;     // 程序计数器
  SP: number;     // 栈指针
  P: number;      // 状态标志寄存器
}
```

### 5.2 PPU 状态

```typescript
interface PPUState {
  v: number;      // 当前 VRAM 地址
  t: number;      // 临时 VRAM 地址
  x: number;      // 精细 X 滚动
  w: boolean;     // 写切换
  scanline: number;
  cycle: number;
}
```

### 5.3 ROM 头信息

```typescript
interface INesHeader {
  prgSize: number;    // PRG ROM 大小 (16KB 单位)
  chrSize: number;    // CHR ROM 大小 (8KB 单位)
  mapper: number;     // Mapper 编号
  mirroring: number;  // 镜像方式
  hasBattery: boolean;
  hasTrainer: boolean;
  isNes20: boolean;
}
```

## 6. 性能优化策略

1. **CPU 优化**：使用 TypedArray 操作内存，避免动态属性访问
2. **渲染优化**：使用 ImageData 批量更新像素，每帧只更新一次 Canvas
3. **音频优化**：使用 ScriptProcessorNode 或 AudioWorklet 生成音频
4. **帧率控制**：使用 requestAnimationFrame + 高精度时间戳
