<script lang="ts">
  import { listen } from '@tauri-apps/api/event';
  import { invoke } from '@tauri-apps/api/core';
  import type { UnlistenFn } from '@tauri-apps/api/event';
  import { fly, fade } from 'svelte/transition';
	import ConfettiButton from "../ui/confettiButton.svelte";
	import Permissions from "./permissions.svelte";
  import { goto } from '$app/navigation';
	import { onDestroy, onMount } from 'svelte';
  import { trackEvent } from '@aptabase/web';
	import { userPreferences } from '$lib/stores';

  let processingDone = false;
  let showPermissions = false;

  function gotoSearch() {
    $userPreferences.onboarding_done = true;
    goto("/search?highlight-search-bar=true&q=last%20month");
    trackEvent("onboarding:complete");
  }

  let unlisten:UnlistenFn;
  onMount(async () => {
    unlisten = await listen<Payload>('files-added', (event: any) => {
      if (event.payload.message === "files_added_complete") {
			  processingDone = true;
        invoke("set_user_preference", {key: "onboarding_done", value: true}).then(() => {
          console.log("Set onboarding done flag to: " + true);
        });
      }
		});
  })
  onDestroy(() => {
    unlisten();
  })
</script>

<div class="container my-10 h-full w-full px-4 lg:max-w-2xl">
  {#if !showPermissions}
    <div in:fly={{ y: 20 }} class="">
      <div class="text-center my-10">
        <img src="PromptBee Logo.png" alt="PromptBee Logo" width="96" height="96"/>
      </div>
      <h1>欢迎使用 PromptBee！</h1>
      <p>PromptBee 帮助您轻松找到文档</p>

      <div class="text-center my-10">
        <ConfettiButton label="开始使用！" handleClick={() => showPermissions = true} />
      </div>
    </div>
  {:else}
    <Permissions />
  {/if}
  <div id="processing-complete" class={`mt-5 text-center small ${processingDone ? 'faded' : 'hidden'} `} in:fade={{ delay: 200, duration: 1000 }}>
    <p class="my-5">PromptBee 已准备就绪 💪</p>
    <button type="button" class="btn py-1 px-2 leading-tight text-xs my-2 text-dark border-2 border-dark rounded border-hover-purple" on:click={() => gotoSearch()}>
      开始搜索！
    </button>
    <p class="small-explanation my-2">注意：首次完整后台扫描 <i class="fw-bold bi bi-arrow-repeat"/> 完成后，您将能够搜索文档<em>内部</em>的关键词！<br/>后台扫描每小时自动运行两次。您可以使用 <i class="fw-bold bi bi-arrow-repeat"/> 按钮手动启动/停止扫描。</p>
  </div>
</div>

<style lang="scss">
  .hidden {
    opacity: 0;
  }
  .faded {
    opacity: 0.5;
  }

  .small-explanation {
		font-size: 0.7rem;
		font-weight: 300;
		padding: 0;
		background-color: inherit;
	}
</style>