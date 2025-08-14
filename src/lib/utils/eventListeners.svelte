<script lang="ts">
  import { invoke } from '@tauri-apps/api/core';
  import { listen } from '@tauri-apps/api/event';
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { trackEvent } from '@aptabase/web';
  import { isMac, selectedResult, documentsShown, statusMessage, disableInteraction, syncStatus, selectedResultText } from '$lib/stores';
  import { confirm } from '@tauri-apps/plugin-dialog';

  async function startSerialEventListener() {
    // Result Row
    await listen<Payload>('open', (event: any) => {
      trackEvent('openFileOrFolder');
      invoke('open_file_or_folder', { filePath: $selectedResult.path });
    });
    await listen<Payload>('open-folder', (event: any) => {
      trackEvent('openParentFolder');
      invoke('open_folder_containing_file', { filePath: $selectedResult.path });
    });
    await listen<Payload>('ignore-item', async (event: any) => {      
      const fileOrFolder = $selectedResult.file_type === 'folder' ? 'folder' : 'file';
      let result: boolean = false;
      if ($isMac) {
        result = await confirm(
          `${$selectedResult.path}\n\n此${fileOrFolder === "folder" ? "文件夹及其内容" : "文件"}将不再出现在 PromptBee 的搜索结果中。您可以随时在设置中更改此选项。`, {
            title: `您确定要让 PromptBee 忽略此${fileOrFolder === "folder" ? "文件夹" : "文件"}吗？`,
            okLabel: '是',
            cancelLabel: '否'
        });
      } else {
        result = await confirm(
          `您确定要让 PromptBee 忽略此${fileOrFolder === "folder" ? "文件夹" : "文件"}吗？\n\n${$selectedResult.path}\n\n此${fileOrFolder === "folder" ? "文件夹及其内容" : "文件"}将不再出现在 PromptBee 的搜索结果中。您可以随时在设置中更改此选项。`, {
            title: `忽略此${fileOrFolder === "folder" ? "文件夹" : "文件"}？`,
            okLabel: '是',
            cancelLabel: '否'
        });
      }
      if (result) {
        trackEvent(`ignore:${fileOrFolder}`);
        $statusMessage = `正在移除${fileOrFolder === "folder" ? "文件夹" : "文件"}... 请稍候。`;
        $syncStatus = true;
        $disableInteraction = true;
        invoke('ignore_file_or_folder', { path: $selectedResult.path, isDirectory: fileOrFolder === "folder" ? true : false, shouldIgnoreIndexing: true, shouldIgnoreContent: true }).then(() => {
          $statusMessage = `已移除！`;
          $syncStatus = false;
          $disableInteraction = false;
          setTimeout(() => {
            $statusMessage = '';
          }, 2000);
        });
        // remove $selectedResult from $documentsShown
        documentsShown.update((docs) => docs.filter(doc => doc.path !== $selectedResult.path));
      }
      else return;
    });
    await listen<Payload>('ignore-folder', async (event: any) => {
      const fileOrFolder = $selectedResult.file_type === 'folder' ? 'folder' : 'file';
      let parentFolder = '';
      if ($selectedResult.path.includes('/')) parentFolder = $selectedResult.path.split('/').slice(0, -1).join('/');
      else if ($selectedResult.path.includes('\\')) parentFolder = $selectedResult.path.split('\\').slice(0, -1).join('\\');

      let result: boolean = false;
      if ($isMac) {
        result = await confirm(
          `${parentFolder}\n\n此文件夹的内容将不再出现在 PromptBee 的搜索结果中。您可以随时在设置中更改此选项。`, {
            title: `您确定要让 PromptBee 忽略此${fileOrFolder === "folder" ? "文件夹" : "文件"}的父文件夹吗？`,
            okLabel: '是',
            cancelLabel: '否'
        });
      } else {
        result = await confirm(
          `您确定要让 PromptBee 忽略此${fileOrFolder === "folder" ? "文件夹" : "文件"}的父文件夹吗？\n\n${parentFolder}\n\n此文件夹的内容将不再出现在 PromptBee 的搜索结果中。您可以随时在设置中更改此选项。`, {
            title: `忽略此${fileOrFolder === "folder" ? "文件夹" : "文件"}的父文件夹？`,
            okLabel: '是',
            cancelLabel: '否'
        });
      }
      if (result) {
        trackEvent(`ignore:${fileOrFolder}-parent`);
        $statusMessage = `Removing ${fileOrFolder}... Please wait.`;
        $syncStatus = true;
        $disableInteraction = true;
        invoke('ignore_file_or_folder', { path: parentFolder, isDirectory: fileOrFolder === "folder" ? true : false, shouldIgnoreIndexing: true, shouldIgnoreContent: true }).then(() => {
          $statusMessage = `已移除!`;
          $syncStatus = false;
          $disableInteraction = false;
          setTimeout(() => {
            $statusMessage = '';
          }, 2000);
        });
        // remove $selectedResult from $documentsShown
        documentsShown.update((docs) => docs.filter(doc => doc.path !== $selectedResult.path));
      }
      else return;
    });
    await listen<Payload>('ignore-text', async (event: any) => {
      const fileOrFolder = $selectedResult.file_type === 'folder' ? 'folder' : 'file';
      let parentFolder = '';
      if ($selectedResult.path.includes('/')) parentFolder = $selectedResult.path.split('/').slice(0, -1).join('/');
      else if ($selectedResult.path.includes('\\')) parentFolder = $selectedResult.path.split('\\').slice(0, -1).join('\\');
      
      let result: boolean = false;
      if ($isMac) {
        result = await confirm(
          `${parentFolder}\n\n${fileOrFolder === "folder" ? "此文件夹中所有文件" : "此文件"}的文本将不再被 PromptBee 扫描。您可以随时在设置中更改此选项。`, {
            title: `您确定要让 PromptBee 忽略${fileOrFolder === "folder" ? "此文件夹中所有文件" : "此文件"}的文本吗？`,
            okLabel: '是',
            cancelLabel: '否'
        });
      } else {
        result = await confirm(
          `您确定要让 PromptBee 忽略${fileOrFolder === 'folder' ? "此文件夹中所有文件" : "此文件"}的文本吗？\n\n${parentFolder}\n\n${fileOrFolder === "folder" ? "此文件夹中所有文件" : "此文件"}的文本将不再被 PromptBee 扫描。您可以随时在设置中更改此选项。`, {
            title: `忽略文本？`,
            okLabel: '是',
            cancelLabel: '否'
        });
      }
      if (result) {
        trackEvent(`ignore:${fileOrFolder}-text`);
        $statusMessage = `Removing ${fileOrFolder}... Please wait.`;
        $syncStatus = true;
        $disableInteraction = true;
        invoke('ignore_file_or_folder', { path: parentFolder, isDirectory: fileOrFolder === "folder" ? true : false, shouldIgnoreIndexing: false, shouldIgnoreContent: true }).then(() => {
          $statusMessage = `已移除!`;
          $syncStatus = false;
          $disableInteraction = false;
          setTimeout(() => {
            $statusMessage = '';
          }, 2000);
        });
      }
      else return;
    });
    await listen<Payload>('show-preview', (event: any) => {
      trackEvent('showPreview');
      invoke('open_quicklook', { filePath: $selectedResult.path });
    });
    await listen<Payload>('show-text', (event: any) => {
      trackEvent('showText');
      if ($selectedResult !== undefined) {
        // @ts-ignore
        let textModal = new bootstrap.Modal(document.getElementById('file-text-modal'), {});
        invoke('get_text_for_file', { filePath: $selectedResult.path }).then((res) => {
          $selectedResultText = [];
          // @ts-ignore
          res.forEach(element => {
            $selectedResultText.push(element);
          });
        })
        textModal.show();
      }
    });
    // Status Bar - Fun Stuff
    await listen<Payload>('document-stats', (event: any) => {
      trackEvent('magic:stats');
      goto("/magic/stats");
    });
    await listen<Payload>('deep-breathing', (event: any) => {
      trackEvent('magic:deep-breathing');
      goto("/magic/deep-breathing");
    });
    await listen<Payload>('tips-and-shortcuts', (event: any) => {
      trackEvent('magic:tips');
      goto("/magic/tips");
    });
	}

  onMount(async () => {
    startSerialEventListener();
  });
</script>