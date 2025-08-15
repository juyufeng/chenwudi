<script lang="ts">
	// 重定向到提示词广场
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';

	onMount(() => {
		goto('/prompts/square');
	});
</script>

<!-- 如果JavaScript未加载，显示链接 -->
<div class="flex items-center justify-center h-screen">
	<div class="text-center">
		<h1 class="text-2xl font-bold mb-4">提示词管理</h1>
		<p class="mb-4">正在跳转到提示词广场...</p>
		<a href="/prompts/square" class="text-blue-500 hover:underline">点击这里手动跳转</a>
	</div>
</div>