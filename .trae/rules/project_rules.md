# TypeScript类型错误防范指南
基于Buzee-tauri项目开发中遇到的常见错误，总结以下关键问题和解决方案：

## 1. 核心类型错误：boolean | null vs boolean | undefined
错误现象：
```svelte
// ❌ 错误写法
disabled={$selectedPrompt && !$isEditMode}
// 报错：Type 'boolean | null' is not 
assignable to type 'boolean | undefined'
```
根本原因：
- TypeScript中 boolean | null 和 boolean | undefined 是不同的联合类型
- 逻辑表达式 A && B 在A为falsy时返回A的值，可能是null
- 组件属性期望 boolean | undefined ，但接收到了 boolean | null
正确解决方案：
// ✅ 正确写法
disabled={($selectedPrompt && !$isEditMode) || undefined}
// 或者
disabled={$selectedPrompt && !$isEditMode ? true : undefined}
## 2. Svelte Select组件API错误
错误现象：
```svelte
<!-- ❌ 错误写法 -->
<Select bind:value={formData.theme}>
<!-- 报错：'value' does not exist in type -->
```
正确用法：
```svelte
<!-- ✅ 正确写法 -->
<Select.Root 
    bind:selected={selectedTheme} 
    onSelectedChange={(v) => formData.theme = v?.value || ''}
>
```
## 3. 通用防范原则
类型安全检查：
- 始终明确区分 null 和 undefined
- 使用联合类型时确保类型匹配
- 避免隐式类型转换
组件API使用：
- 查阅组件文档确认正确的属性名
- 使用TypeScript严格模式捕获类型错误
- 测试边界情况和falsy值处理
调试策略：
- 使用 || undefined 强制转换类型
- 添加显式类型注解验证
- 运行 npm run tauri dev 及时发现编译错误
这些错误模式在Svelte + TypeScript项目中非常常见，遵循以上指南可以有效避免类似问题。

## UI组件常犯错误
1. 这里必须用*：import * as Select from '$lib/components/ui/select/index.js';
```svelte
import * as Select from '$lib/components/ui/select/index.js'; // 这里必须用*
<Select.Root bind:selected={formData.theme}>
		<Select.Trigger>
			<Select.Value placeholder="选择主题" />
				</Select.Trigger>
			<Select.Content>
			{#each availableThemes as theme}
				<Select.Item value={theme}>{theme}</Select.Item>
			{/each}
		</Select.Content>
</Select.Root>
```