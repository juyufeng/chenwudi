<script lang="ts">
	import { onMount } from 'svelte';
	import { Search, Heart, Copy, Eye, Filter, Trash2 } from 'lucide-svelte';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '$lib/components/ui/card/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '$lib/components/ui/dialog/index.js';
	import { Checkbox } from '$lib/components/ui/checkbox/index.js';
	import { toast } from 'svelte-french-toast';

	// 数据类型定义
	interface PromptTemplate {
		id: string;
		title: string;
		description: string;
		theme: string;
		medium: string;
		content: string;
		tags: string[];
		isFavorite: boolean;
		createdAt: string;
		updatedAt: string;
		type: 'template' | 'example';
		favoriteAt?: string;
	}

	// 状态管理
	let searchQuery = '';
	let showFilters = false;
	let selectedTypes: string[] = [];
	let selectedThemes: string[] = [];
	let selectedPrompt: PromptTemplate | null = null;
	let showDetailDialog = false;
	let showRemoveDialog = false;
	let promptToRemove: PromptTemplate | null = null;

	// 模拟收藏的提示词数据
	let favoritePrompts: PromptTemplate[] = [
		{
			id: '1',
			title: '代码审查助手',
			description: '帮助开发者进行代码审查和优化建议',
			theme: '编程',
			medium: '纯文本',
			content: '你是一个专业的代码审查专家。请仔细审查以下代码，并提供详细的改进建议：\n\n1. 代码质量评估\n2. 性能优化建议\n3. 安全性检查\n4. 最佳实践建议\n\n代码：\n{code}',
			tags: ['代码审查', '编程', '优化'],
			isFavorite: true,
			createdAt: '2024-01-15',
			updatedAt: '2024-01-15',
			type: 'template',
			favoriteAt: '2024-01-16'
		},
		{
			id: '3',
			title: 'API文档生成器',
			description: '自动生成API接口文档',
			theme: '编程',
			medium: 'JSON',
			content: '{\n  "endpoint": "{apiPath}",\n  "method": "{httpMethod}",\n  "description": "{apiDescription}",\n  "parameters": {\n    "required": [],\n    "optional": []\n  },\n  "response": {\n    "success": {},\n    "error": {}\n  }\n}',
			tags: ['API', '文档', '自动化'],
			isFavorite: true,
			createdAt: '2024-01-13',
			updatedAt: '2024-01-13',
			type: 'example',
			favoriteAt: '2024-01-14'
		},
		{
			id: '4',
			title: '产品需求文档模板',
			description: '标准化的产品需求文档结构',
			theme: '产品',
			medium: 'Markdown',
			content: '# 产品需求文档\n\n## 1. 产品概述\n- 产品名称：{productName}\n- 产品版本：{version}\n- 负责人：{owner}\n\n## 2. 需求背景\n{background}\n\n## 3. 功能需求\n### 3.1 核心功能\n{coreFeatures}\n\n### 3.2 辅助功能\n{supportFeatures}\n\n## 4. 非功能需求\n- 性能要求：{performance}\n- 安全要求：{security}\n- 兼容性：{compatibility}\n\n## 5. 验收标准\n{acceptanceCriteria}',
			tags: ['产品', 'PRD', '文档'],
			isFavorite: true,
			createdAt: '2024-01-12',
			updatedAt: '2024-01-12',
			type: 'template',
			favoriteAt: '2024-01-15'
		},
		{
			id: '5',
			title: '会议纪要生成器',
			description: '快速生成结构化的会议纪要',
			theme: '办公',
			medium: '纯文本',
			content: '会议纪要\n\n会议主题：{meetingTopic}\n会议时间：{meetingTime}\n参会人员：{attendees}\n会议地点：{location}\n\n会议议程：\n1. {agenda1}\n2. {agenda2}\n3. {agenda3}\n\n讨论要点：\n- {point1}\n- {point2}\n- {point3}\n\n决议事项：\n1. {decision1} - 负责人：{owner1} - 截止时间：{deadline1}\n2. {decision2} - 负责人：{owner2} - 截止时间：{deadline2}\n\n下次会议：\n时间：{nextMeetingTime}\n议题：{nextAgenda}',
			tags: ['会议', '纪要', '办公'],
			isFavorite: true,
			createdAt: '2024-01-10',
			updatedAt: '2024-01-10',
			type: 'example',
			favoriteAt: '2024-01-13'
		}
	];

	// 可用的类型和主题选项
	const availableTypes = ['template', 'example'];
	const availableThemes = ['编程', '产品', '办公', '写作', '设计', '营销'];

	// 过滤后的收藏提示词
	$: filteredFavorites = favoritePrompts.filter(prompt => {
		const matchesSearch = !searchQuery || 
			prompt.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
			prompt.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
			prompt.content.toLowerCase().includes(searchQuery.toLowerCase());
		
		const matchesType = selectedTypes.length === 0 || selectedTypes.includes(prompt.type);
		const matchesTheme = selectedThemes.length === 0 || selectedThemes.includes(prompt.theme);
		
		return matchesSearch && matchesType && matchesTheme;
	});

	// 按收藏时间排序（最新收藏的在前）
	$: sortedFavorites = filteredFavorites.sort((a, b) => {
		const dateA = new Date(a.favoriteAt || a.createdAt);
		const dateB = new Date(b.favoriteAt || b.createdAt);
		return dateB.getTime() - dateA.getTime();
	});

	// 功能函数
	function removeFavorite(promptId: string) {
		favoritePrompts = favoritePrompts.filter(p => p.id !== promptId);
		toast.success('已从收藏中移除');
		showRemoveDialog = false;
		promptToRemove = null;
	}

	function copyContent(content: string) {
		navigator.clipboard.writeText(content);
		toast.success('内容已复制到剪贴板');
	}

	function clearFilters() {
		selectedTypes = [];
		selectedThemes = [];
		toast.success('过滤器已清除');
	}

	function viewPromptDetail(prompt: PromptTemplate) {
		selectedPrompt = prompt;
		showDetailDialog = true;
	}

	function confirmRemoveFavorite(prompt: PromptTemplate) {
		promptToRemove = prompt;
		showRemoveDialog = true;
	}

	// 统计信息
	$: templateCount = favoritePrompts.filter(p => p.type === 'template').length;
	$: exampleCount = favoritePrompts.filter(p => p.type === 'example').length;

	onMount(() => {
		console.log('提示词收藏页面已加载');
	});
</script>

<svelte:head>
	<title>提示词收藏 - PromptBee</title>
</svelte:head>

<div class="container mx-auto p-6 space-y-6">
	<!-- 页面标题和统计 -->
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-3xl font-bold tracking-tight">我的收藏</h1>
			<p class="text-muted-foreground mt-2">
				管理您收藏的提示词模板与范例
				<span class="ml-2 text-sm">
					共 {favoritePrompts.length} 个收藏 
					(模板: {templateCount}, 范例: {exampleCount})
				</span>
			</p>
		</div>
		<Button href="/prompts/square" variant="outline" class="gap-2">
			<Heart class="h-4 w-4" />
			去广场收藏更多
		</Button>
	</div>

	<!-- 搜索和过滤器 -->
	<Card>
		<CardContent class="p-6">
			<div class="flex flex-col gap-4">
				<!-- 搜索栏 -->
				<div class="flex gap-2">
					<div class="relative flex-1">
						<Search class="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
						<Input 
							type="text" 
							placeholder="搜索收藏的提示词..." 
							class="pl-10" 
							bind:value={searchQuery}
						/>
					</div>
					<Button 
						variant={showFilters ? 'default' : 'outline'} 
						class="gap-2" 
						on:click={() => showFilters = !showFilters}
					>
						<Filter class="h-4 w-4" />
						过滤器
					</Button>
				</div>

				<!-- 过滤器面板 -->
				{#if showFilters}
					<div class="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg">
						<!-- 类型过滤 -->
						<div class="space-y-2">
							<label class="text-sm font-medium">类型</label>
							<div class="space-y-1">
								<div class="flex items-center space-x-2">
									<Checkbox 
										id="type-template" 
										checked={selectedTypes.includes('template')}
										onCheckedChange={(checked) => {
											if (checked) {
												selectedTypes = [...selectedTypes, 'template'];
											} else {
												selectedTypes = selectedTypes.filter(t => t !== 'template');
											}
										}}
									/>
									<label for="type-template" class="text-sm">模板</label>
								</div>
								<div class="flex items-center space-x-2">
									<Checkbox 
										id="type-example" 
										checked={selectedTypes.includes('example')}
										onCheckedChange={(checked) => {
											if (checked) {
												selectedTypes = [...selectedTypes, 'example'];
											} else {
												selectedTypes = selectedTypes.filter(t => t !== 'example');
											}
										}}
									/>
									<label for="type-example" class="text-sm">范例</label>
								</div>
							</div>
						</div>

						<!-- 主题过滤 -->
						<div class="space-y-2">
							<label class="text-sm font-medium">主题</label>
							<div class="space-y-1">
								{#each availableThemes as theme}
									<div class="flex items-center space-x-2">
										<Checkbox 
											id="theme-{theme}" 
											checked={selectedThemes.includes(theme)}
											onCheckedChange={(checked) => {
												if (checked) {
													selectedThemes = [...selectedThemes, theme];
												} else {
													selectedThemes = selectedThemes.filter(t => t !== theme);
												}
											}}
										/>
										<label for="theme-{theme}" class="text-sm">{theme}</label>
									</div>
								{/each}
							</div>
						</div>

						<!-- 操作 -->
						<div class="space-y-2">
							<div class="text-sm font-medium">操作</div>
							<Button variant="outline" size="sm" on:click={clearFilters}>
								清除过滤器
							</Button>
						</div>
					</div>
				{/if}
			</div>
		</CardContent>
	</Card>

	<!-- 结果统计 -->
	<div class="flex items-center justify-between">
		<p class="text-sm text-muted-foreground">
			显示 {sortedFavorites.length} 个收藏的提示词
		</p>
	</div>

	<!-- 收藏展示区域 -->
	<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
		{#each sortedFavorites as prompt (prompt.id)}
			<Card class="hover:shadow-lg transition-shadow duration-200">
				<CardHeader>
					<div class="flex items-start justify-between">
						<div class="flex-1">
							<CardTitle class="text-lg">{prompt.title}</CardTitle>
							<CardDescription class="mt-1">{prompt.description}</CardDescription>
						</div>
						<Button 
							variant="ghost" 
							size="sm" 
							class="text-red-500 hover:text-red-600"
							on:click={() => confirmRemoveFavorite(prompt)}
						>
							<Trash2 class="h-4 w-4" />
						</Button>
					</div>
				</CardHeader>
				<CardContent>
					<div class="space-y-3">
						<!-- 主题和媒介 -->
						<div class="flex gap-2">
							<Badge variant="secondary">{prompt.theme}</Badge>
							<Badge variant="outline">{prompt.medium}</Badge>
							<Badge variant={prompt.type === 'template' ? 'default' : 'destructive'}>
								{prompt.type === 'template' ? '模板' : '范例'}
							</Badge>
						</div>

						<!-- 标签 -->
						<div class="flex flex-wrap gap-1">
							{#each prompt.tags as tag}
								<Badge variant="outline" class="text-xs">{tag}</Badge>
							{/each}
						</div>

						<!-- 操作按钮 -->
						<div class="flex gap-2 pt-2">
							<Button variant="outline" size="sm" class="flex-1 gap-2" on:click={() => viewPromptDetail(prompt)}>
								<Eye class="h-3 w-3" />
								查看
							</Button>
							<Button variant="outline" size="sm" class="flex-1 gap-2" on:click={() => copyContent(prompt.content)}>
								<Copy class="h-3 w-3" />
								复制
							</Button>
						</div>

						<!-- 收藏时间 -->
						<div class="text-xs text-muted-foreground pt-2 border-t">
							收藏于 {prompt.favoriteAt || prompt.createdAt}
						</div>
					</div>
				</CardContent>
			</Card>
		{/each}
	</div>

	<!-- 空状态 -->
	{#if favoritePrompts.length === 0}
		<Card class="text-center py-12">
			<CardContent>
				<div class="space-y-4">
					<div class="text-muted-foreground">
						<Heart class="h-12 w-12 mx-auto mb-4 opacity-50" />
						<p class="text-lg">还没有收藏任何提示词</p>
						<p class="text-sm">去提示词广场发现更多优质内容</p>
					</div>
					<Button href="/prompts/square">前往提示词广场</Button>
				</div>
			</CardContent>
		</Card>
	{:else if sortedFavorites.length === 0}
		<Card class="text-center py-12">
			<CardContent>
				<div class="space-y-4">
					<div class="text-muted-foreground">
						<Search class="h-12 w-12 mx-auto mb-4 opacity-50" />
						<p class="text-lg">没有找到匹配的收藏</p>
						<p class="text-sm">尝试调整搜索条件或清除过滤器</p>
					</div>
					<Button variant="outline" on:click={clearFilters}>清除所有过滤器</Button>
				</div>
			</CardContent>
		</Card>
	{/if}
</div>

<!-- 详情对话框 -->
<Dialog bind:open={showDetailDialog}>
	<DialogContent class="max-w-4xl max-h-[80vh] overflow-y-auto">
		{#if selectedPrompt}
			<DialogHeader>
				<DialogTitle class="flex items-center gap-2">
					{selectedPrompt.title}
					<Badge variant={selectedPrompt.type === 'template' ? 'default' : 'destructive'}>
						{selectedPrompt.type === 'template' ? '模板' : '范例'}
					</Badge>
					<Heart class="h-4 w-4 text-red-500" fill="currentColor" />
				</DialogTitle>
				<DialogDescription>{selectedPrompt.description}</DialogDescription>
			</DialogHeader>
			
			<div class="space-y-4">
				<!-- 元信息 -->
				<div class="grid grid-cols-2 gap-4">
					<div>
						<label class="text-sm font-medium text-muted-foreground">主题</label>
						<p class="mt-1">{selectedPrompt.theme}</p>
					</div>
					<div>
						<label class="text-sm font-medium text-muted-foreground">媒介</label>
						<p class="mt-1">{selectedPrompt.medium}</p>
					</div>
				</div>

				<!-- 标签 -->
				<div>
					<label class="text-sm font-medium text-muted-foreground">标签</label>
					<div class="flex flex-wrap gap-2 mt-1">
						{#each selectedPrompt.tags as tag}
							<Badge variant="outline">{tag}</Badge>
						{/each}
					</div>
				</div>

				<!-- 内容 -->
				<div>
					<div class="flex items-center justify-between mb-2">
						<label class="text-sm font-medium text-muted-foreground">提示词内容</label>
						<Button variant="outline" size="sm" class="gap-2" on:click={() => selectedPrompt && copyContent(selectedPrompt.content)}>
							<Copy class="h-3 w-3" />
							复制
						</Button>
					</div>
					<div class="bg-muted p-4 rounded-lg">
						<pre class="whitespace-pre-wrap text-sm">{selectedPrompt.content}</pre>
					</div>
				</div>

				<!-- 时间信息 -->
				<div class="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
					<div>
						<label class="font-medium">收藏时间</label>
						<p>{selectedPrompt.favoriteAt || selectedPrompt.createdAt}</p>
					</div>
					<div>
						<label class="font-medium">创建时间</label>
						<p>{selectedPrompt.createdAt}</p>
					</div>
				</div>
			</div>
		{/if}
	</DialogContent>
</Dialog>

<!-- 移除收藏确认对话框 -->
<Dialog bind:open={showRemoveDialog}>
	<DialogContent>
		{#if promptToRemove}
			<DialogHeader>
				<DialogTitle>移除收藏</DialogTitle>
				<DialogDescription>
					确定要将「{promptToRemove.title}」从收藏中移除吗？此操作无法撤销。
				</DialogDescription>
			</DialogHeader>
			
			<div class="flex justify-end gap-2 mt-4">
				<Button variant="outline" on:click={() => showRemoveDialog = false}>
					取消
				</Button>
				<Button variant="destructive" on:click={() => promptToRemove && removeFavorite(promptToRemove.id)}>
					移除
				</Button>
			</div>
		{/if}
	</DialogContent>
</Dialog>

<style>
	/* 自定义样式 */
	:global(.favorite-card) {
		@apply border-l-4 border-l-red-500;
	}
</style>