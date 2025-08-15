<script lang="ts">
	import { onMount } from 'svelte';
	import { Search, Filter, Plus, Heart, Copy, Edit, Trash2, Eye } from 'lucide-svelte';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '$lib/components/ui/card/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { Separator } from '$lib/components/ui/separator/index.js';
	import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '$lib/components/ui/dialog/index.js';
	import * as Select from '$lib/components/ui/select/index.js';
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
	}

	// 状态管理
	let searchQuery = '';
	let showFilters = false;
	let selectedThemes: string[] = [];
	let selectedMediums: string[] = [];
	let selectedTags: string[] = [];
	let showFavoritesOnly = false;
	let selectedPrompt: PromptTemplate | null = null;
	let showDetailDialog = false;

	// 模拟数据
	let prompts: PromptTemplate[] = [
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
			type: 'template'
		},
		{
			id: '2',
			title: '文章写作模板',
			description: '用于创建结构化的技术文章',
			theme: '写作',
			medium: 'Markdown',
			content: '# {articleTitle}\n\n## 概述\n{overview}\n\n## 主要内容\n{mainContent}\n\n## 总结\n{summary}\n\n## 参考资料\n{references}',
			tags: ['写作', '技术文章', '模板'],
			isFavorite: false,
			createdAt: '2024-01-14',
			updatedAt: '2024-01-14',
			type: 'template'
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
			type: 'example'
		}
	];

	// 可用的主题和媒介选项
	const availableThemes = ['编程', '写作', '设计', '营销', '教育', '娱乐'];
	const availableMediums = ['纯文本', 'Markdown', 'JSON', 'HTML', 'CSS', '视频脚本'];
	const availableTags = ['代码审查', '编程', '优化', '写作', '技术文章', '模板', 'API', '文档', '自动化'];

	// 过滤后的提示词
	$: filteredPrompts = prompts.filter(prompt => {
		const matchesSearch = !searchQuery || 
			prompt.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
			prompt.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
			prompt.content.toLowerCase().includes(searchQuery.toLowerCase());
		
		const matchesTheme = selectedThemes.length === 0 || selectedThemes.includes(prompt.theme);
		const matchesMedium = selectedMediums.length === 0 || selectedMediums.includes(prompt.medium);
		const matchesTags = selectedTags.length === 0 || selectedTags.some(tag => prompt.tags.includes(tag));
		const matchesFavorite = !showFavoritesOnly || prompt.isFavorite;
		
		return matchesSearch && matchesTheme && matchesMedium && matchesTags && matchesFavorite;
	});

	// 功能函数
	function toggleFavorite(promptId: string) {
		prompts = prompts.map(p => 
			p.id === promptId ? { ...p, isFavorite: !p.isFavorite } : p
		);
		toast.success('收藏状态已更新');
	}

	function copyContent(content: string) {
		navigator.clipboard.writeText(content);
		toast.success('内容已复制到剪贴板');
	}

	function clearFilters() {
		selectedThemes = [];
		selectedMediums = [];
		selectedTags = [];
		showFavoritesOnly = false;
		toast.success('过滤器已清除');
	}

	function viewPromptDetail(prompt: PromptTemplate) {
		selectedPrompt = prompt;
		showDetailDialog = true;
	}

	onMount(() => {
		// 页面加载时的初始化逻辑
		console.log('提示词广场页面已加载');
	});
</script>

<svelte:head>
	<title>提示词广场 - PromptBee</title>
</svelte:head>

<div class="container mx-auto p-6 space-y-6">
	<!-- 页面标题 -->
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-3xl font-bold tracking-tight">提示词广场</h1>
			<p class="text-muted-foreground mt-2">发现和管理优质的提示词模板与范例</p>
		</div>
		<Button href="/prompts/new-template" class="gap-2">
			<Plus class="h-4 w-4" />
			新建提示词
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
							placeholder="搜索提示词标题、描述或内容..." 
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
					<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-muted/50 rounded-lg">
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

						<!-- 媒介过滤 -->
						<div class="space-y-2">
							<label class="text-sm font-medium">媒介</label>
							<div class="space-y-1">
								{#each availableMediums as medium}
									<div class="flex items-center space-x-2">
										<Checkbox 
											id="medium-{medium}" 
											checked={selectedMediums.includes(medium)}
											onCheckedChange={(checked) => {
												if (checked) {
													selectedMediums = [...selectedMediums, medium];
												} else {
													selectedMediums = selectedMediums.filter(m => m !== medium);
												}
											}}
										/>
										<label for="medium-{medium}" class="text-sm">{medium}</label>
									</div>
								{/each}
							</div>
						</div>

						<!-- 标签过滤 -->
						<div class="space-y-2">
							<label class="text-sm font-medium">标签</label>
							<div class="space-y-1">
								{#each availableTags as tag}
									<div class="flex items-center space-x-2">
										<Checkbox 
											id="tag-{tag}" 
											checked={selectedTags.includes(tag)}
											onCheckedChange={(checked) => {
												if (checked) {
													selectedTags = [...selectedTags, tag];
												} else {
													selectedTags = selectedTags.filter(t => t !== tag);
												}
											}}
										/>
										<label for="tag-{tag}" class="text-sm">{tag}</label>
									</div>
								{/each}
							</div>
						</div>

						<!-- 快捷过滤 -->
						<div class="space-y-2">
							<label class="text-sm font-medium">快捷过滤</label>
							<div class="space-y-1">
								<div class="flex items-center space-x-2">
									<Checkbox 
										id="favorites-only" 
										bind:checked={showFavoritesOnly}
									/>
									<label for="favorites-only" class="text-sm">仅显示收藏</label>
								</div>
							</div>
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
			找到 {filteredPrompts.length} 个提示词
		</p>
	</div>

	<!-- 提示词展示区域 -->
	<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
		{#each filteredPrompts as prompt (prompt.id)}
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
							class={prompt.isFavorite ? 'text-red-500 hover:text-red-600' : 'text-muted-foreground hover:text-foreground'}
							on:click={() => toggleFavorite(prompt.id)}
						>
							<Heart class="h-4 w-4" fill={prompt.isFavorite ? 'currentColor' : 'none'} />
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

						<!-- 时间信息 -->
						<div class="text-xs text-muted-foreground pt-2 border-t">
							创建于 {prompt.createdAt}
						</div>
					</div>
				</CardContent>
			</Card>
		{/each}
	</div>

	<!-- 空状态 -->
	{#if filteredPrompts.length === 0}
		<Card class="text-center py-12">
			<CardContent>
				<div class="space-y-4">
					<div class="text-muted-foreground">
						<Search class="h-12 w-12 mx-auto mb-4 opacity-50" />
						<p class="text-lg">没有找到匹配的提示词</p>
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
						<label class="font-medium">创建时间</label>
						<p>{selectedPrompt.createdAt}</p>
					</div>
					<div>
						<label class="font-medium">更新时间</label>
						<p>{selectedPrompt.updatedAt}</p>
					</div>
				</div>
			</div>
		{/if}
	</DialogContent>
</Dialog>

<style>
	/* 自定义样式 */
	:global(.daisy-card) {
		@apply bg-base-100 shadow-xl;
	}
	
	:global(.daisy-badge) {
		@apply badge badge-primary;
	}
</style>