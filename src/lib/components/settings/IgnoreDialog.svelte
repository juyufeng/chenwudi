<script lang="ts">
	import { invoke } from '@tauri-apps/api/core';
	import { onMount } from 'svelte';
  import { disableInteraction, ignoredPaths, syncStatus, statusMessage, ignoreDialogOpen } from '$lib/stores';
	import { open } from '@tauri-apps/plugin-dialog';
	import Button from '$lib/components/ui/button/button.svelte';
	import { Folder, FolderPlus } from 'lucide-svelte';
	import * as Dialog from "$lib/components/ui/dialog";
	import * as RadioGroup from "$lib/components/ui/radio-group/index.js";
  import { Label } from "$lib/components/ui/label/index.js";
	import { triggerSearch } from '$lib/utils/dbUtils';

	export let pathToIgnore = "";
	let radioValue = "ignore-content-only"
	let ignoreIndexing = false;
	export let dialogOpen = false;

	function addToIgnoreList() {
		if (pathToIgnore === '') return;
		$statusMessage = `正在添加到忽略列表... 请稍候。`;
		$syncStatus = true;
		$disableInteraction = true;
		if (radioValue === "ignore-completely") {ignoreIndexing = true;}
		else { ignoreIndexing = false; }
		invoke('ignore_file_or_folder', { path: pathToIgnore, isDirectory: true, shouldIgnoreIndexing: ignoreIndexing }).then(() => {
			$statusMessage = `已移除!`;
			$syncStatus = false;
			$disableInteraction = false;
			$ignoredPaths  = [...$ignoredPaths, { path: pathToIgnore, is_folder: true, ignore_indexing: ignoreIndexing }];
		});
    triggerSearch();
	}

	async function showFolderDialog() {
		let folderPath = await open({ 
			title: '添加文件夹到忽略列表',
			directory: true,
			recursive: true,
			multiple: false,
			canCreateDirectories: false
		});
		if (folderPath) {
			pathToIgnore = folderPath;
		}
	}

	$: if (!dialogOpen) {
		$disableInteraction = false;
		$statusMessage = "";
    $ignoreDialogOpen = false;
	}

	onMount(() => {
		invoke("show_ignored_paths").then((res) => {
			// @ts-ignore
			$ignoredPaths = res;
		})
	});

</script>

<Dialog.Root bind:open={dialogOpen}>
  <Dialog.Content>
    <Dialog.Header>
      <Dialog.Title>
        {#if $disableInteraction || $statusMessage === "已移除!"}正在从数据库中移除项目
        {:else}添加文件夹到忽略列表
        {/if}
      </Dialog.Title>
      <Dialog.Description>
        {#if $disableInteraction || $statusMessage === "已移除!"}请等待处理完成...
        {:else}添加文件夹的完整路径
        {/if}
      </Dialog.Description>
    </Dialog.Header>
    {#if $disableInteraction || $statusMessage === "已移除!"}
      {#if $statusMessage === "已移除!"}
        <p>完成!</p>
        <div class="flex justify-center items-center">
          <lottie-player src="/checkmark-done.json" background="transparent"  speed="1"  style="width: 200px; height: 200px;" autoplay></lottie-player>
        </div>
      {:else}
        <p>我们的代理正在努力处理这个问题。</p>
        <div class="flex justify-center items-center">
          <lottie-player src="/cat-loop.json" background="transparent"  speed="1"  style="width: 200px; height: 200px;" loop autoplay></lottie-player>
          <!-- <img alt="Cat bashing its arms on a laptop computer" src="/cat-agent.webp" width="200" height="200" /> -->
        </div>
      {/if}
    {:else}
      <div class="flex justify-between gap-2">
        <input
          type="text"
          id="shortcut-input"
          class="form-control w-full border border-1 rounded p-1"
          placeholder="/path/to/folder"
          bind:value={pathToIgnore}
        />
        <Button variant="secondary" on:click={() => showFolderDialog()}>
          <Folder class="h-4 w-4" />
        </Button>
      </div>
      <div class="mt-3">
        <RadioGroup.Root bind:value={radioValue}>
          <div class="flex items-center space-x-2">
            <RadioGroup.Item value="ignore-content-only" id="ignore-content-only" />
            <Label for="ignore-content-only" class="text-sm font-normal leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              保留在索引中但忽略内容
            </Label>
          </div>
          <div class="flex items-center space-x-2">
            <RadioGroup.Item value="ignore-completely" id="ignore-completely" />
            <Label for="ignore-completely" class="text-sm font-normal leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              完全忽略
            </Label>
          </div>
        </RadioGroup.Root>
      </div>
    {/if}
    <Dialog.Footer>
      <Button variant="secondary" disabled={$disableInteraction} aria-label="关闭" on:click={() => {$ignoreDialogOpen = false;}}>关闭</Button>
      <Button aria-label="保存" disabled={pathToIgnore === '' || $disableInteraction || $statusMessage === "已移除!"} on:click={() => addToIgnoreList()}>保存</Button>
    </Dialog.Footer>
  </Dialog.Content>
</Dialog.Root>