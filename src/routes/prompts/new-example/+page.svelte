<script lang="ts">
	import { onMount } from 'svelte';
	import { Save, Wand2, Copy, Eye, ArrowLeft, Sparkles, Play } from 'lucide-svelte';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Textarea } from '$lib/components/ui/textarea/index.js';
	import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '$lib/components/ui/card/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { Label } from '$lib/components/ui/label/index.js';
	import * as Select from '$lib/components/ui/select/index.js';
	import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '$lib/components/ui/dialog/index.js';
	import { toast } from 'svelte-french-toast';
	import { goto } from '$app/navigation';
	import type { Selected } from 'bits-ui';

	// 表单数据类型
	interface ExampleForm {
		title: string;
		description: string;
		theme: Selected<string> | undefined;
		medium: Selected<string> | undefined;
		content: string;
		expectedOutput: string;
		tags: string[];
		useCase: string;
		difficulty: Selected<string> | undefined;
	}

	// 状态管理
	let formData: ExampleForm = {
		title: '',
		description: '',
		theme: undefined,
		medium: undefined,
		content: '',
		expectedOutput: '',
		tags: [],
		useCase: '',
		difficulty: undefined
	};

	let isGenerating = false;
	let isSaving = false;
	let showPreview = false;
	let newTag = '';
	let showAIAssistant = false;
	let aiPrompt = '';
	let generatedContent = '';
	let isTestingPrompt = false;
	let testResult = '';

	// 预定义选项
	const availableThemes = [
		'编程开发', '产品设计', '内容创作', '数据分析', 
		'营销推广', '教育培训', '办公协作', '客户服务',
		'项目管理', '设计创意', '法律咨询', '医疗健康'
	];

	const availableMediums = [
		'纯文本', 'Markdown', 'JSON', 'HTML', 'CSS', 
		'JavaScript', 'Python', 'SQL', '视频脚本', 
		'演示文稿', '邮件模板', '社交媒体'
	];

	const difficultyLevels = [
		{ value: 'beginner', label: '初级 - 适合新手' },
		{ value: 'intermediate', label: '中级 - 有一定经验' },
		{ value: 'advanced', label: '高级 - 专业用户' },
		{ value: 'expert', label: '专家 - 深度定制' }
	];

	const commonTags = [
		'范例', '实用', '高效', '创意', '专业',
		'入门', '进阶', '最佳实践', '案例研究', '实战'
	];

	// AI生成建议的预设范例
	const aiExamples = [
		{
			name: 'API文档生成器',
			description: '根据代码自动生成API文档的实际范例',
			prompt: '创建一个API文档生成的提示词范例，包含具体的代码输入和期望的文档输出格式，展示如何从函数代码生成专业的API文档'
		},
		{
			name: '邮件营销文案',
			description: '电商促销邮件的写作范例',
			prompt: '生成一个电商促销邮件的提示词范例，包含产品信息输入和完整的营销邮件输出，展示如何写出吸引人的促销文案'
		},
		{
			name: '代码重构建议',
			description: '代码质量改进的具体范例',
			prompt: '创建一个代码重构的提示词范例，提供具体的问题代码和重构后的优化代码，展示重构的思路和最佳实践'
		},
		{
			name: '用户调研问卷',
			description: '产品用户调研问卷设计范例',
			prompt: '设计一个用户调研问卷的提示词范例，包含产品背景输入和完整的问卷设计输出，展示如何设计有效的用户调研'
		}
	];

	// 表单验证
	$: isFormValid = formData.title.trim() && 
					 formData.description.trim() && 
					 formData.theme && 
					 formData.medium && 
					 formData.content.trim() &&
					 formData.expectedOutput.trim();

	// 功能函数
	function addTag() {
		if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
			formData.tags = [...formData.tags, newTag.trim()];
			newTag = '';
		}
	}

	function removeTag(tagToRemove: string) {
		formData.tags = formData.tags.filter(tag => tag !== tagToRemove);
	}

	function addCommonTag(tag: string) {
		if (!formData.tags.includes(tag)) {
			formData.tags = [...formData.tags, tag];
		}
	}

	async function generateWithAI() {
		if (!aiPrompt.trim()) {
			toast.error('请输入AI生成需求');
			return;
		}

		isGenerating = true;
		try {
			// 模拟AI生成过程
			await new Promise(resolve => setTimeout(resolve, 2000));
			
			// 这里应该调用硅基流动API
			// const response = await fetch('/api/ai/generate', {
			//   method: 'POST',
			//   headers: { 'Content-Type': 'application/json' },
			//   body: JSON.stringify({ prompt: aiPrompt, type: 'example' })
			// });
			// const result = await response.json();
			
			// 模拟生成的内容
			generatedContent = `## 提示词范例：${formData.title || '生成的范例'}\n\n### 使用场景\n${aiPrompt}\n\n### 输入示例\n\`\`\`\n请分析以下代码的性能问题：\n\nfunction processData(data) {\n  let result = [];\n  for (let i = 0; i < data.length; i++) {\n    for (let j = 0; j < data[i].length; j++) {\n      result.push(data[i][j] * 2);\n    }\n  }\n  return result;\n}\n\`\`\`\n\n### 提示词内容\n你是一个资深的性能优化专家。请分析上述代码的性能问题，并提供优化建议。\n\n请按以下格式输出：\n1. **性能问题识别**：列出发现的性能问题\n2. **优化方案**：提供具体的优化代码\n3. **性能提升**：说明预期的性能改进\n4. **最佳实践**：相关的编程最佳实践\n\n### 期望输出\n\`\`\`\n1. **性能问题识别**\n   - 嵌套循环导致时间复杂度为O(n²)\n   - 频繁的数组push操作影响性能\n   - 没有利用现代JavaScript的优化特性\n\n2. **优化方案**\n   \`\`\`javascript\n   function processData(data) {\n     return data.flat().map(item => item * 2);\n   }\n   \`\`\`\n\n3. **性能提升**\n   - 时间复杂度从O(n²)降低到O(n)\n   - 利用原生方法提升执行效率\n   - 代码更简洁易读\n\n4. **最佳实践**\n   - 优先使用数组的原生方法\n   - 避免不必要的嵌套循环\n   - 考虑函数式编程范式\n\`\`\`\n\n### 使用提示\n- 适用于代码性能分析场景\n- 可以替换具体的代码内容\n- 输出格式可根据需要调整`;
			
			toast.success('AI范例生成完成！');
		} catch (error) {
			console.error('AI生成失败:', error);
			toast.error('AI生成失败，请稍后重试');
		} finally {
			isGenerating = false;
		}
	}

	function useGeneratedContent() {
		// 解析生成的内容并填充到表单
		const lines = generatedContent.split('\n');
		const contentStart = lines.findIndex(line => line.includes('### 提示词内容'));
		const outputStart = lines.findIndex(line => line.includes('### 期望输出'));
		
		if (contentStart > -1 && outputStart > -1) {
			const content = lines.slice(contentStart + 1, outputStart).join('\n').trim();
			const output = lines.slice(outputStart + 1).join('\n').trim();
			
			formData.content = content;
			formData.expectedOutput = output;
		}
		
		showAIAssistant = false;
		toast.success('已应用AI生成的内容');
	}

	function useExample(example: typeof aiExamples[0]) {
		aiPrompt = example.prompt;
		if (!formData.title) formData.title = example.name;
		if (!formData.description) formData.description = example.description;
	}

	async function testPrompt() {
		if (!formData.content.trim()) {
			toast.error('请先填写提示词内容');
			return;
		}

		isTestingPrompt = true;
		try {
			// 模拟测试过程
			await new Promise(resolve => setTimeout(resolve, 1500));
			
			// 这里应该调用AI API测试提示词
			// const response = await fetch('/api/ai/test', {
			//   method: 'POST',
			//   headers: { 'Content-Type': 'application/json' },
			//   body: JSON.stringify({ prompt: formData.content })
			// });
			// const result = await response.json();
			
			// 模拟测试结果
			testResult = `测试结果：\n\n✅ 提示词结构完整\n✅ 指令清晰明确\n✅ 输出格式规范\n\n建议：\n• 可以增加更多具体的示例\n• 考虑添加边界情况的处理\n• 输出格式可以更加详细\n\n评分：8.5/10`;
			
			toast.success('提示词测试完成！');
		} catch (error) {
			console.error('测试失败:', error);
			toast.error('测试失败，请稍后重试');
		} finally {
			isTestingPrompt = false;
		}
	}

	async function saveExample() {
		if (!isFormValid) {
			toast.error('请填写所有必填字段');
			return;
		}

		isSaving = true;
		try {
			// 模拟保存过程
			await new Promise(resolve => setTimeout(resolve, 1000));
			
			// 这里应该调用保存API
			// const response = await fetch('/api/prompts/examples', {
			//   method: 'POST',
			//   headers: { 'Content-Type': 'application/json' },
			//   body: JSON.stringify({
			//     ...formData,
			//     type: 'example',
			//     createdAt: new Date().toISOString()
			//   })
			// });
			
			toast.success('提示词范例保存成功！');
			goto('/prompts/square');
		} catch (error) {
			console.error('保存失败:', error);
			toast.error('保存失败，请稍后重试');
		} finally {
			isSaving = false;
		}
	}

	function copyContent() {
		navigator.clipboard.writeText(formData.content);
		toast.success('内容已复制到剪贴板');
	}

	function resetForm() {
		formData = {
			title: '',
			description: '',
			theme: undefined,
			medium: undefined,
			content: '',
			expectedOutput: '',
			tags: [],
			useCase: '',
			difficulty: undefined
		};
		testResult = '';
		toast.success('表单已重置');
	}

	onMount(() => {
		console.log('新建提示词范例页面已加载');
	});
</script>

<svelte:head>
	<title>新建提示词范例 - PromptBee</title>
</svelte:head>

<div class="container mx-auto p-6 space-y-6">
	<!-- 页面标题 -->
	<div class="flex items-center justify-between">
		<div class="flex items-center gap-4">
			<Button variant="ghost" size="sm" href="/prompts/square" class="gap-2">
				<ArrowLeft class="h-4 w-4" />
				返回广场
			</Button>
			<div>
				<h1 class="text-3xl font-bold tracking-tight">新建提示词范例</h1>
				<p class="text-muted-foreground mt-2">创建具体的提示词使用范例，包含输入和期望输出</p>
			</div>
		</div>
		<div class="flex gap-2">
			<Button variant="outline" on:click={() => showAIAssistant = true} class="gap-2">
				<Wand2 class="h-4 w-4" />
				AI助手
			</Button>
			<Button variant="outline" on:click={testPrompt} disabled={!formData.content || isTestingPrompt} class="gap-2">
				{#if isTestingPrompt}
					<div class="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
					测试中...
				{:else}
					<Play class="h-4 w-4" />
					测试提示词
				{/if}
			</Button>
			<Button variant="outline" on:click={() => showPreview = true} disabled={!formData.content} class="gap-2">
				<Eye class="h-4 w-4" />
				预览
			</Button>
		</div>
	</div>

	<div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
		<!-- 主要表单区域 -->
		<div class="lg:col-span-2 space-y-6">
			<!-- 基本信息 -->
			<Card>
				<CardHeader>
					<CardTitle>基本信息</CardTitle>
					<CardDescription>填写范例的基本信息和分类</CardDescription>
				</CardHeader>
				<CardContent class="space-y-4">
					<!-- 标题 -->
					<div class="space-y-2">
						<Label for="title">范例标题 *</Label>
						<Input 
							id="title" 
							type="text" 
							placeholder="输入范例标题，如：API文档生成器" 
							bind:value={formData.title}
						/>
					</div>

					<!-- 描述 -->
					<div class="space-y-2">
						<Label for="description">范例描述 *</Label>
						<Textarea 
							id="description" 
							placeholder="详细描述范例的使用场景和效果" 
							rows={3}
							bind:value={formData.description}
						/>
					</div>

					<!-- 主题、媒介和难度 -->
					<div class="grid grid-cols-1 md:grid-cols-3 gap-4">
						<div class="space-y-2">
							<Label for="theme">主题分类 *</Label>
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
						</div>

						<div class="space-y-2">
							<Label for="medium">输出媒介 *</Label>
							<Select.Root bind:selected={formData.medium}>
							<Select.Trigger>
								<Select.Value placeholder="选择媒介" />
							</Select.Trigger>
							<Select.Content>
								{#each availableMediums as medium}
									<Select.Item value={medium}>{medium}</Select.Item>
								{/each}
							</Select.Content>
						</Select.Root>
						</div>

						<div class="space-y-2">
							<Label for="difficulty">难度等级</Label>
							<Select.Root bind:selected={formData.difficulty}>
							<Select.Trigger>
								<Select.Value placeholder="选择难度" />
							</Select.Trigger>
							<Select.Content>
								{#each difficultyLevels as level}
									<Select.Item value={level.value}>{level.label}</Select.Item>
								{/each}
							</Select.Content>
						</Select.Root>
						</div>
					</div>

					<!-- 使用场景 -->
					<div class="space-y-2">
						<Label for="useCase">使用场景</Label>
						<Input 
							id="useCase" 
							type="text" 
							placeholder="如：代码审查、文档生成、内容创作等" 
							bind:value={formData.useCase}
						/>
					</div>
				</CardContent>
			</Card>

			<!-- 标签管理 -->
			<Card>
				<CardHeader>
					<CardTitle>标签管理</CardTitle>
					<CardDescription>添加相关标签以便分类和搜索</CardDescription>
				</CardHeader>
				<CardContent class="space-y-4">
					<!-- 当前标签 -->
					{#if formData.tags.length > 0}
						<div class="flex flex-wrap gap-2">
							{#each formData.tags as tag}
								<Badge variant="secondary" class="gap-1">
									{tag}
									<button 
										class="ml-1 hover:text-destructive" 
										on:click={() => removeTag(tag)}
									>
										×
									</button>
								</Badge>
							{/each}
						</div>
					{/if}

					<!-- 添加标签 -->
					<div class="flex gap-2">
						<Input 
							type="text" 
							placeholder="输入新标签" 
							bind:value={newTag}
							on:keydown={(e) => e.key === 'Enter' && addTag()}
						/>
						<Button variant="outline" on:click={addTag} disabled={!newTag.trim()}>
							添加
						</Button>
					</div>

					<!-- 常用标签 -->
					<div class="space-y-2">
						<Label>常用标签</Label>
						<div class="flex flex-wrap gap-2">
							{#each commonTags as tag}
								<Button 
									variant="outline" 
									size="sm" 
									class={formData.tags.includes(tag) ? 'bg-primary text-primary-foreground' : ''}
									on:click={() => addCommonTag(tag)}
									disabled={formData.tags.includes(tag)}
								>
									{tag}
								</Button>
							{/each}
						</div>
					</div>
				</CardContent>
			</Card>

			<!-- 提示词内容 -->
			<Card>
				<CardHeader>
					<CardTitle>提示词内容</CardTitle>
					<CardDescription>编写具体的提示词内容，这是实际使用的提示词</CardDescription>
				</CardHeader>
				<CardContent class="space-y-4">
					<div class="space-y-2">
						<div class="flex items-center justify-between">
							<Label for="content">提示词内容 *</Label>
							<Button variant="ghost" size="sm" on:click={copyContent} disabled={!formData.content} class="gap-2">
								<Copy class="h-3 w-3" />
								复制
							</Button>
						</div>
						<Textarea 
							id="content" 
							placeholder="输入具体的提示词内容...\n\n示例：\n你是一个专业的代码审查专家。请分析以下代码的质量问题：\n\n[代码内容]\n\n请按以下格式输出：\n1. 代码质量评估\n2. 发现的问题\n3. 改进建议\n4. 重构后的代码" 
							rows={10}
							class="font-mono text-sm"
							bind:value={formData.content}
						/>
					</div>
				</CardContent>
			</Card>

			<!-- 期望输出 -->
			<Card>
				<CardHeader>
					<CardTitle>期望输出</CardTitle>
					<CardDescription>展示使用此提示词后的预期输出结果</CardDescription>
				</CardHeader>
				<CardContent class="space-y-4">
					<div class="space-y-2">
						<Label for="expectedOutput">期望输出示例 *</Label>
						<Textarea 
							id="expectedOutput" 
							placeholder="展示使用此提示词的预期输出结果...\n\n示例：\n1. 代码质量评估：B级（良好）\n2. 发现的问题：\n   - 变量命名不够清晰\n   - 缺少错误处理\n   - 性能可以优化\n3. 改进建议：\n   - 使用更具描述性的变量名\n   - 添加try-catch错误处理\n   - 考虑使用更高效的算法\n4. 重构后的代码：[优化后的代码]" 
							rows={8}
							class="font-mono text-sm"
							bind:value={formData.expectedOutput}
						/>
					</div>
					<p class="text-xs text-muted-foreground">
						💡 提示：提供具体的输出示例有助于用户理解提示词的效果
					</p>
				</CardContent>
			</Card>
		</div>

		<!-- 侧边栏 -->
		<div class="space-y-6">
			<!-- 操作面板 -->
			<Card>
				<CardHeader>
					<CardTitle>操作</CardTitle>
				</CardHeader>
				<CardContent class="space-y-3">
					<Button 
						class="w-full gap-2" 
						on:click={saveExample} 
						disabled={!isFormValid || isSaving}
					>
						{#if isSaving}
							<div class="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
							保存中...
						{:else}
							<Save class="h-4 w-4" />
							保存范例
						{/if}
					</Button>
					<Button variant="outline" class="w-full" on:click={resetForm}>
						重置表单
					</Button>
				</CardContent>
			</Card>

			<!-- 测试结果 -->
			{#if testResult}
				<Card>
					<CardHeader>
						<CardTitle class="flex items-center gap-2">
							<Play class="h-4 w-4" />
							测试结果
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div class="bg-muted p-3 rounded-lg text-sm">
							<pre class="whitespace-pre-wrap">{testResult}</pre>
						</div>
					</CardContent>
				</Card>
			{/if}

			<!-- 表单状态 -->
			<Card>
				<CardHeader>
					<CardTitle>表单状态</CardTitle>
				</CardHeader>
				<CardContent class="space-y-2">
					<div class="flex items-center justify-between text-sm">
						<span>标题</span>
						<Badge variant={formData.title.trim() ? 'default' : 'secondary'}>
							{formData.title.trim() ? '已填写' : '未填写'}
						</Badge>
					</div>
					<div class="flex items-center justify-between text-sm">
						<span>描述</span>
						<Badge variant={formData.description.trim() ? 'default' : 'secondary'}>
							{formData.description.trim() ? '已填写' : '未填写'}
						</Badge>
					</div>
					<div class="flex items-center justify-between text-sm">
						<span>提示词</span>
						<Badge variant={formData.content.trim() ? 'default' : 'secondary'}>
							{formData.content.trim() ? '已填写' : '未填写'}
						</Badge>
					</div>
					<div class="flex items-center justify-between text-sm">
						<span>期望输出</span>
						<Badge variant={formData.expectedOutput.trim() ? 'default' : 'secondary'}>
							{formData.expectedOutput.trim() ? '已填写' : '未填写'}
						</Badge>
					</div>
					<div class="flex items-center justify-between text-sm">
						<span>标签</span>
						<Badge variant={formData.tags.length > 0 ? 'default' : 'secondary'}>
							{formData.tags.length} 个
						</Badge>
					</div>
				</CardContent>
			</Card>

			<!-- 使用提示 -->
			<Card>
				<CardHeader>
					<CardTitle class="flex items-center gap-2">
						<Sparkles class="h-4 w-4" />
						创建提示
					</CardTitle>
				</CardHeader>
				<CardContent class="space-y-2 text-sm text-muted-foreground">
					<p>• 提供具体的使用场景</p>
					<p>• 包含完整的输入输出示例</p>
					<p>• 使用测试功能验证效果</p>
					<p>• 添加难度等级帮助用户选择</p>
				</CardContent>
			</Card>
		</div>
	</div>
</div>

<!-- AI助手对话框 -->
<Dialog bind:open={showAIAssistant}>
	<DialogContent class="max-w-4xl max-h-[80vh] overflow-y-auto">
		<DialogHeader>
			<DialogTitle class="flex items-center gap-2">
				<Wand2 class="h-4 w-4" />
				AI助手 - 智能生成提示词范例
			</DialogTitle>
			<DialogDescription>
				描述您的需求，AI将帮助您生成完整的提示词范例
			</DialogDescription>
		</DialogHeader>
		
		<div class="space-y-6">
			<!-- 预设范例 -->
			<div class="space-y-3">
				<Label>快速开始 - 选择预设范例</Label>
				<div class="grid grid-cols-1 md:grid-cols-2 gap-3">
					{#each aiExamples as example}
						<Card class="cursor-pointer hover:shadow-md transition-shadow" on:click={() => useExample(example)}>
							<CardContent class="p-4">
								<h4 class="font-medium">{example.name}</h4>
								<p class="text-sm text-muted-foreground mt-1">{example.description}</p>
							</CardContent>
						</Card>
					{/each}
				</div>
			</div>

			<!-- AI生成区域 -->
			<div class="space-y-4">
				<div class="space-y-2">
					<Label for="ai-prompt">描述您的需求</Label>
					<Textarea 
						id="ai-prompt" 
						placeholder="请详细描述您想要创建的提示词范例，包括具体的使用场景、输入类型、期望的输出格式等..." 
						rows={4}
						bind:value={aiPrompt}
					/>
				</div>

				<Button 
					class="w-full gap-2" 
					on:click={generateWithAI} 
					disabled={!aiPrompt.trim() || isGenerating}
				>
					{#if isGenerating}
						<div class="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
						生成中...
					{:else}
						<Sparkles class="h-4 w-4" />
						生成提示词范例
					{/if}
				</Button>
			</div>

			<!-- 生成结果 -->
			{#if generatedContent}
				<div class="space-y-4">
					<div class="flex items-center justify-between">
						<Label>生成结果</Label>
						<div class="flex gap-2">
							<Button variant="outline" size="sm" on:click={() => navigator.clipboard.writeText(generatedContent)} class="gap-2">
								<Copy class="h-3 w-3" />
								复制
							</Button>
							<Button size="sm" on:click={useGeneratedContent} class="gap-2">
								<Save class="h-3 w-3" />
								应用到表单
							</Button>
						</div>
					</div>
					<div class="bg-muted p-4 rounded-lg max-h-60 overflow-y-auto">
						<pre class="whitespace-pre-wrap text-sm">{generatedContent}</pre>
					</div>
				</div>
			{/if}
		</div>
	</DialogContent>
</Dialog>

<!-- 预览对话框 -->
<Dialog bind:open={showPreview}>
	<DialogContent class="max-w-4xl max-h-[80vh] overflow-y-auto">
		<DialogHeader>
			<DialogTitle class="flex items-center gap-2">
				<Eye class="h-4 w-4" />
				范例预览
			</DialogTitle>
			<DialogDescription>预览您创建的提示词范例</DialogDescription>
		</DialogHeader>
		
		<div class="space-y-4">
			<!-- 范例信息 -->
			<div class="grid grid-cols-2 gap-4">
				<div>
					<Label class="text-sm font-medium text-muted-foreground">标题</Label>
					<p class="mt-1">{formData.title || '未填写'}</p>
				</div>
				<div>
					<Label class="text-sm font-medium text-muted-foreground">主题</Label>
					<p class="mt-1">{formData.theme || '未选择'}</p>
				</div>
			</div>

			<div class="grid grid-cols-2 gap-4">
				<div>
					<Label class="text-sm font-medium text-muted-foreground">使用场景</Label>
					<p class="mt-1">{formData.useCase || '未填写'}</p>
				</div>
				<div>
					<Label class="text-sm font-medium text-muted-foreground">难度等级</Label>
					<p class="mt-1">{formData.difficulty?.value ? difficultyLevels.find(d => d.value === formData.difficulty?.value)?.label : '未选择'}</p>
				</div>
			</div>

			<div>
				<Label class="text-sm font-medium text-muted-foreground">描述</Label>
				<p class="mt-1">{formData.description || '未填写'}</p>
			</div>

			{#if formData.tags.length > 0}
				<div>
					<Label class="text-sm font-medium text-muted-foreground">标签</Label>
					<div class="flex flex-wrap gap-2 mt-1">
						{#each formData.tags as tag}
							<Badge variant="outline">{tag}</Badge>
						{/each}
					</div>
				</div>
			{/if}

			<!-- 提示词内容 -->
			<div>
				<div class="flex items-center justify-between mb-2">
					<Label class="text-sm font-medium text-muted-foreground">提示词内容</Label>
					<Button variant="outline" size="sm" class="gap-2" on:click={copyContent}>
						<Copy class="h-3 w-3" />
						复制
					</Button>
				</div>
				<div class="bg-muted p-4 rounded-lg">
					<pre class="whitespace-pre-wrap text-sm">{formData.content || '暂无内容'}</pre>
				</div>
			</div>

			<!-- 期望输出 -->
			<div>
				<Label class="text-sm font-medium text-muted-foreground">期望输出</Label>
				<div class="bg-muted p-4 rounded-lg mt-2">
					<pre class="whitespace-pre-wrap text-sm">{formData.expectedOutput || '暂无内容'}</pre>
				</div>
			</div>
		</div>
	</DialogContent>
</Dialog>

<style>
	/* 自定义样式 */
	:global(.example-form) {
		@apply space-y-6;
	}
</style>