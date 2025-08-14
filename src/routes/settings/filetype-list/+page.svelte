<script lang="ts">
  import { fade } from 'svelte/transition';
	import { onMount } from 'svelte';
  import { allowedExtensions } from '$lib/stores';
	import FileTypeList from '$lib/components/settings/fileTypeList.svelte';

	onMount(() => {
	});

</script>

<div class="flex flex-col" in:fade={{ delay: 0, duration: 500 }}>
  <h3 class="text-lg font-semibold leading-none tracking-tight">文件类型列表</h3>
  <p class="text-sm text-muted-foreground">您将能够在即将到来的更新中修改此列表！</p>
</div>
<div class="flex flex-1 flex-col gap-2 items-center justify-between rounded-lg border border-dashed shadow-sm p-4">
	{#key $allowedExtensions.items }
		<FileTypeList />
	{/key}
</div>