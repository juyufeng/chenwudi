<script lang="ts">
	import { onMount } from 'svelte';
	import { Save, Wand2, Copy, Eye, ArrowLeft, Sparkles } from 'lucide-svelte';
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

	// 导入Selected类型
	import type { Selected } from 'bits-ui';

	// 表单数据类型
	interface TemplateForm {
		title: string;
		description: string;
		theme: Selected<string> | undefined;
		medium: Selected<string> | undefined;
		content: string;
		tags: string[];
		requirements?: string;
		context?: string;
	}

	// 状态管理
	let formData: TemplateForm = {
		title: '',
		description: '',
		theme: undefined,
		medium: undefined,
		content: '',
		tags: [],
		requirements: '',
		context: ''
	};

	let isGenerating = false;
	let isSaving = false;
	let showPreview = false;
	let newTag = '';
	let showAIAssistant = false;
	let aiPrompt = '';
	let generatedContent = '';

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

	const commonTags = [
		'模板', '自动化', '效率工具', '创意写作', '技术文档',
		'用户体验', '数据处理', '代码生成', '内容优化', '流程管理'
	];

	// AI生成建议的预设场景
	const aiScenarios = [
		{
			name: '代码审查助手',
			description: '帮助开发者进行代码质量检查和优化建议',
			prompt: '创建一个专业的代码审查提示词模板，要求包含代码质量评估、性能优化建议、安全性检查和最佳实践建议等方面'
		},
		{
			name: '产品需求文档',
			description: '标准化的PRD文档结构模板',
			prompt: '生成一个完整的产品需求文档模板，包含产品概述、需求背景、功能需求、非功能需求、验收标准等标准结构'
		},
		{
			name: '技术文章写作',
			description: '用于创建结构化的技术博客文章',
			prompt: '设计一个技术文章写作模板，包含引言、技术背景、实现方案、代码示例、总结等部分，适合技术博客发布'
		},
		{
			name: '用户故事模板',
			description: '敏捷开发中的用户故事标准格式',
			prompt: '创建一个用户故事模板，包含角色定义、需求描述、验收条件、优先级评估等敏捷开发要素'
		}
	];

	// 表单验证
	$: isFormValid = formData.title.trim() && 
					 formData.description.trim() && 
					 formData.theme && 
					 formData.medium && 
					 formData.content.trim();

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
			//   body: JSON.stringify({ prompt: aiPrompt, context: formData.context })
			// });
			// const result = await response.json();
			
			// 模拟生成的内容
			generatedContent = `# ${formData.title || '生成的提示词模板'}\n\n## 使用说明\n这是基于您的需求「${aiPrompt}」生成的提示词模板。\n\n## 模板内容\n\n你是一个专业的助手。请根据以下要求完成任务：\n\n### 任务要求\n{任务描述}\n\n### 输入信息\n{输入内容}\n\n### 输出格式\n请按照以下格式输出：\n1. 分析结果\n2. 具体建议\n3. 实施步骤\n\n### 注意事项\n- 保持专业性和准确性\n- 提供具体可行的建议\n- 考虑实际应用场景\n\n请开始处理：`;
			
			toast.success('AI内容生成完成！');
		} catch (error) {
			console.error('AI生成失败:', error);
			toast.error('AI生成失败，请稍后重试');
		} finally {
			isGenerating = false;
		}
	}

	function useGeneratedContent() {
		formData.content = generatedContent;
		showAIAssistant = false;
		toast.success('已应用AI生成的内容');
	}

	function useScenario(scenario: typeof aiScenarios[0]) {
		aiPrompt = scenario.prompt;
		if (!formData.title) formData.title = scenario.name;
		if (!formData.description) formData.description = scenario.description;
	}

	async function saveTemplate() {
		if (!isFormValid) {
			toast.error('请填写所有必填字段');
			return;
		}

		isSaving = true;
		try {
			// 模拟保存过程
			await new Promise(resolve => setTimeout(resolve, 1000));
			
			// 这里应该调用保存API
			// const response = await fetch('/api/prompts/templates', {
			//   method: 'POST',
			//   headers: { 'Content-Type': 'application/json' },
			//   body: JSON.stringify({
			//     ...formData,
			//     type: 'template',
			//     createdAt: new Date().toISOString()
			//   })
			// });
			
			toast.success('提示词模板保存成功！');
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
			tags: [],
			requirements: '',
			context: ''
		};
		toast.success('表单已重置');
	}

	onMount(() => {
		console.log('新建提示词模板页面已加载');
	});
</script>

<svelte:head>
	<title>新建提示词模板 - PromptBee</title>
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
				<h1 class="text-3xl font-bold tracking-tight">新建提示词模板</h1>
				<p class="text-muted-foreground mt-2">创建可重复使用的提示词模板</p>
			</div>
		</div>
		<div class="flex gap-2">
			<Button variant="outline" on:click={() => showAIAssistant = true} class="gap-2">
				<Wand2 class="h-4 w-4" />
				AI助手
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
					<CardDescription>填写模板的基本信息和分类</CardDescription>
				</CardHeader>
				<CardContent class="space-y-4">
					<!-- 标题 -->
					<div class="space-y-2">
						<Label for="title">模板标题 *</Label>
						<Input 
							id="title" 
							type="text" 
							placeholder="输入模板标题，如：代码审查助手" 
							bind:value={formData.title}
						/>
					</div>

					<!-- 描述 -->
					<div class="space-y-2">
						<Label for="description">模板描述 *</Label>
						<Textarea 
							id="description" 
							placeholder="简要描述模板的用途和特点" 
							rows={3}
							bind:value={formData.description}
						/>
					</div>

					<!-- 主题和媒介 -->
					<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div class="space-y-2">
							<Label for="theme">主题分类 *</Label>
							<Select.Root bind:selected={formData.theme}>
			<Select.Trigger>
				<Select.Value placeholder="选择主题分类" />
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
				<Select.Value placeholder="选择输出媒介" />
			</Select.Trigger>
			<Select.Content>
					{#each availableMediums as medium}
						<Select.Item value={medium}>{medium}</Select.Item>
					{/each}
				</Select.Content>
		</Select.Root>
						</div>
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

			<!-- 模板内容 -->
			<Card>
				<CardHeader>
					<CardTitle>模板内容</CardTitle>
					<CardDescription>编写提示词模板的具体内容，使用 &#123;variableName&#125; 表示可替换的部分</CardDescription>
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
							placeholder="输入提示词模板内容...\n\n示例：\n你是一个专业的&#123;role&#125;。请根据以下要求完成任务：\n\n任务：&#123;taskDescription&#125;\n要求：&#123;requirements&#125;\n\n请提供详细的分析和建议。" 
							rows={12}
							class="font-mono text-sm"
							bind:value={formData.content}
						/>
					</div>
					<p class="text-xs text-muted-foreground">
					💡 提示：使用 &#123;variableName&#125; 来标记可替换的部分，如 &#123;userInput&#125;、&#123;taskType&#125; 等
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
						on:click={saveTemplate} 
						disabled={!isFormValid || isSaving}
					>
						{#if isSaving}
							<div class="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
							保存中...
						{:else}
							<Save class="h-4 w-4" />
							保存模板
						{/if}
					</Button>
					<Button variant="outline" class="w-full" on:click={resetForm}>
						重置表单
					</Button>
				</CardContent>
			</Card>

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
						<span>主题</span>
						<Badge variant={formData.theme ? 'default' : 'secondary'}>
							{formData.theme ? '已选择' : '未选择'}
						</Badge>
					</div>
					<div class="flex items-center justify-between text-sm">
						<span>媒介</span>
						<Badge variant={formData.medium ? 'default' : 'secondary'}>
							{formData.medium ? '已选择' : '未选择'}
						</Badge>
					</div>
					<div class="flex items-center justify-between text-sm">
						<span>内容</span>
						<Badge variant={formData.content.trim() ? 'default' : 'secondary'}>
							{formData.content.trim() ? '已填写' : '未填写'}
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
						使用提示
					</CardTitle>
				</CardHeader>
				<CardContent class="space-y-2 text-sm text-muted-foreground">
					<p>• 使用 {'{varName}'} 标记可替换部分</p>
					<p>• 提供清晰的使用说明</p>
					<p>• 添加相关标签便于搜索</p>
					<p>• 可以使用AI助手生成内容</p>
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
				AI助手 - 智能生成提示词模板
			</DialogTitle>
			<DialogDescription>
				描述您的需求，AI将帮助您生成专业的提示词模板
			</DialogDescription>
		</DialogHeader>
		
		<div class="space-y-6">
			<!-- 预设场景 -->
			<div class="space-y-3">
				<Label>快速开始 - 选择预设场景</Label>
				<div class="grid grid-cols-1 md:grid-cols-2 gap-3">
					{#each aiScenarios as scenario}
						<Card class="cursor-pointer hover:shadow-md transition-shadow" on:click={() => useScenario(scenario)}>
							<CardContent class="p-4">
								<h4 class="font-medium">{scenario.name}</h4>
								<p class="text-sm text-muted-foreground mt-1">{scenario.description}</p>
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
						placeholder="请详细描述您想要创建的提示词模板，包括用途、场景、期望的输出格式等..." 
						rows={4}
						bind:value={aiPrompt}
					/>
				</div>

				<div class="space-y-2">
					<Label for="context">补充上下文（可选）</Label>
					<Textarea 
						id="context" 
						placeholder="提供更多背景信息，如目标用户、使用场景、特殊要求等..." 
						rows={3}
						bind:value={formData.context}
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
						生成提示词模板
					{/if}
				</Button>
			</div>

			<!-- 生成结果 -->
			{#if generatedContent}
				<div class="space-y-4">
					<div class="flex items-center justify-between">
						<Label>生成结果</Label>
						<div class="flex gap-2">
							<Button variant="outline" size="sm" on:click={() => copyContent()} class="gap-2">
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
				模板预览
			</DialogTitle>
			<DialogDescription>预览您创建的提示词模板</DialogDescription>
		</DialogHeader>
		
		<div class="space-y-4">
			<!-- 模板信息 -->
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

			<!-- 模板内容 -->
			<div>
				<div class="flex items-center justify-between mb-2">
					<Label class="text-sm font-medium text-muted-foreground">模板内容</Label>
					<Button variant="outline" size="sm" class="gap-2" on:click={copyContent}>
						<Copy class="h-3 w-3" />
						复制
					</Button>
				</div>
				<div class="bg-muted p-4 rounded-lg">
					<pre class="whitespace-pre-wrap text-sm">{formData.content || '暂无内容'}</pre>
				</div>
			</div>
		</div>
	</DialogContent>
</Dialog>

<style>
	/* 自定义样式 */
	:global(.template-form) {
		@apply space-y-6;
	}
</style>