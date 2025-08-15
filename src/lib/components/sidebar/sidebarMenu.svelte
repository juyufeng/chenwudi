<script lang="ts">
	import {
    Coffee,
		House,
		Search,
		Pin,
		PieChart,
		ScanText,
		Trophy,
		NotepadText,
		Lightbulb,
		Wind,
		Settings,
		ExternalLink,
		BusFront,
		Square,
		Heart,
		FileText,
		Plus
	} from 'lucide-svelte';
	import { Button } from '$lib/components/ui/button/index.js';
	import Separator from '$lib/components/ui/separator/separator.svelte';
	import { pagePath, isMac, userPreferences } from '$lib/stores';
	import { openInBrowser } from '$lib/utils/miscUtils';
</script>

<div class={`flex flex-col h-full gap-2`}>
	<div class="flex items-center border-b px-4 h-[60px] min-h-[60px] lg:px-6">
		<a href="/" class="flex items-center gap-2 font-semibold">
			<!-- <Rocket class="h-6 w-6" /> -->
			<img id="buzee-logo-img" class="h-6 w-6" src="/PromptBee Logo.png" alt="No Results" />
			<span class="">PromptBee</span>
		</a>
		<!-- <Button href="/settings" variant="outline" size="icon" 
			class={`ml-auto h-8 w-8 ${$pagePath === '/settings' ? 'bg-[var(--very-light-purple)] text-primary' : 'text-muted-foreground'}`}
		>
			<Settings class="h-4 w-4" />
			<span class="sr-only">Settings</span>
		</Button> -->
	</div>
	<!-- 第一块：核心业务块 -->
	<div class="flex-1">
		<nav class="grid items-start px-2 text-sm font-normal lg:px-4">
			<!-- 仪表板隐藏，默认显示提示词广场 -->
			<a
				href="/prompts/square"
				class={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${$pagePath === '/prompts/square' ? 'bg-[var(--very-light-purple)] text-primary' : 'text-muted-foreground'}`}
			>
				<Square class="h-4 w-4" />
				提示词广场
			</a>
			<a
				href="/prompts/favorites"
				class={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${$pagePath === '/prompts/favorites' ? 'bg-[var(--very-light-purple)] text-primary' : 'text-muted-foreground'}`}
			>
				<Heart class="h-4 w-4" />
				提示词收藏
			</a>
			<a
				href="/prompts/new-template"
				class={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${$pagePath === '/prompts/new-template' ? 'bg-[var(--very-light-purple)] text-primary' : 'text-muted-foreground'}`}
			>
				<FileText class="h-4 w-4" />
				新建提示词模板
			</a>
			<a
				href="/prompts/new-example"
				class={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${$pagePath === '/prompts/new-example' ? 'bg-[var(--very-light-purple)] text-primary' : 'text-muted-foreground'}`}
			>
				<Plus class="h-4 w-4" />
				新建提示词范例
			</a>
		</nav>
	</div>

	<Separator />

	<!-- 第二块：非核心业务块 -->
	<div class="flex-1">
		<nav class="grid items-start px-2 text-sm font-normal lg:px-4">
			<!-- 深呼吸、提取文本、便签本、截止日期都隐藏，只保留搜索 -->
			<a
				href="/search"
				class={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${$pagePath === '/search' ? 'bg-[var(--very-light-purple)] text-primary' : 'text-muted-foreground'}`}
			>
				<Search class="h-4 w-4" />
				搜索
			</a>
		</nav>
	</div>

	<Separator />

	<!-- 第三块：辅助功能块 -->
	<div class="flex-1">
		<nav class="grid items-start px-2 text-sm font-normal lg:px-4">
			<a
				href="/magic/stats"
				class={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${$pagePath === '/magic/stats' ? 'bg-[var(--very-light-purple)] text-primary' : 'text-muted-foreground'}`}
			>
				<PieChart class="h-4 w-4" />
				统计
			</a>
			<a
				href="/magic/tips"
				class={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${$pagePath === '/magic/tips' ? 'bg-[var(--very-light-purple)] text-primary' : 'text-muted-foreground'}`}
			>
				<Lightbulb class="h-4 w-4" />
				技巧与快捷键
			</a>
			<a
				href="/settings"
				class={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${$pagePath === '/settings' ? 'bg-[var(--very-light-purple)] text-primary' : 'text-muted-foreground'}`}
			>
				<Settings class="h-4 w-4" />
				设置
			</a>
			<!-- 路线图调查隐藏 -->
		</nav>
	</div>

	<Separator />
  
	<div class="mt-auto flex flex-col p-4 text-center space-y-1">
    <p class="text-sm" id="app-version">PromptBee v1.2.0</p>
    <Button id="bmac-btn" class="animate__headShake" variant="outlinePurple" on:click={() => openInBrowser('https://www.baidu.com')}>
      <Coffee id="bmac-btn-coffee-icon" class="mr-2 h-4 w-4" />
      请我喝咖啡
    </Button>
	</div>
</div>

<style>
	
</style>