<script lang="ts">
	import { fade } from 'svelte/transition';
	import PopoverIcon from '$lib/components/ui/popoverIcon.svelte';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { trackEvent } from '@aptabase/web';
	import { invoke } from '@tauri-apps/api/core';
	import { isMac, statusMessage, userPreferences, dbCreationInProgress, syncStatus } from '$lib/stores';
	import { check } from '@tauri-apps/plugin-updater';
	import { ask, open, message } from '@tauri-apps/plugin-dialog';
	import * as Dialog from "$lib/components/ui/dialog";
  import Button from "$lib/components/ui/button/button.svelte";
	import * as Select from "$lib/components/ui/select";
	import { Switch } from "$lib/components/ui/switch";
	import {PencilLine, TriangleAlert} from "lucide-svelte";
	import Separator from '$lib/components/ui/separator/separator.svelte';
	import Input from '$lib/components/ui/input/input.svelte';

	let showSearchSuggestions: boolean;
	let launchAtStartup: boolean;
	let globalShortcutDialogOpen = false;
	let globalShortcutEnabled: boolean;
	let globalShortcut: String;
	let globalShortcutModifiers: any[] = [{value: "Alt", label: "Option (⌥)"}, {value: "", label: " "}];
	if (!$isMac) { globalShortcutModifiers[0].label = "Alt"; }
	let globalShortcutCode: String = "Space";
	let automaticBackgroundSyncEnabled: boolean;
	let detailedScanEnabled: boolean;
	let parsePDF: boolean;
	let manualSetupMode: boolean;
	let clearIndexDialogOpen = false;

	// AI模型供应商配置
	let selectedAIProvider: string = 'siliconflow';
	let siliconflowToken: string = '';
	let bytedanceToken: string = '';
	let aiProviderDialogOpen = false;
	let tokenManagementDialogOpen = false;

	const aiProviders = [
		{ value: 'siliconflow', label: '硅基流动 (SiliconFlow)' },
		{ value: 'bytedance', label: '拜特火种 (ByteDance)' }
	];

	function setKeydownHandlerOnGlobalShortuctInput(event: KeyboardEvent) {
		console.log("~>>! pressed:", event.key);
		event.preventDefault(); // Prevent the default action of the keypress
		if (event.key === 'Backspace' || event.key === 'Delete') {
			// if the pressed key is backspace or delete, clear the input field
			const shortcutInput = document.getElementById('shortcut-input');
			(shortcutInput as HTMLInputElement).value = '';
			globalShortcutCode = '';
			return;
		}
		// if event.key is alphanumeric, space or F1-F24, proceed
		console.log("pressed:", event.key);
		if (event.key.match(/^[a-zA-Z0-9]$/) || event.key.match(/^F[1-2]?[0-9]$/) || event.key === ' ') {
			let shortcut = '';
			if (event.key === ' ') shortcut = 'Space';
			else shortcut = event.key.toUpperCase();
			// Update the input field value with the captured shortcut
			const shortcutInput = document.getElementById('shortcut-input');
			(shortcutInput as HTMLInputElement).value = shortcut;
			globalShortcutCode = shortcut;
		}
	}

	function toggleShowSearchSuggestions() {
		showSearchSuggestions = !showSearchSuggestions;
		$userPreferences.show_search_suggestions = showSearchSuggestions;
		trackEvent('click:toggleShowSearchSuggestions', { showSearchSuggestions });
		$statusMessage = `Setting changed!`;
		setTimeout(() => {$statusMessage = "";}, 3000);
		invoke("set_user_preference", {key: "show_search_suggestions", value: showSearchSuggestions}).then(() => {
			console.log("Set show search suggestions flag to: " + showSearchSuggestions);
		});

		// 初始化AI供应商配置（如果不存在）
		if (!$userPreferences.ai_provider) {
			invoke("set_user_preference", {key: "ai_provider", value: "siliconflow"});
		}
	}

	function setAIProvider(provider: string) {
		selectedAIProvider = provider;
		trackEvent('click:setAIProvider', { provider });
		$statusMessage = `AI供应商已切换到${aiProviders.find(p => p.value === provider)?.label}！`;
		setTimeout(() => {$statusMessage = "";}, 3000);
		invoke("set_user_preference", {key: "ai_provider", value: provider}).then(() => {
			console.log("Set AI provider to: " + provider);
		});
	}

	function saveSiliconflowToken() {
		trackEvent('click:saveSiliconflowToken');
		$statusMessage = `硅基流动Token已保存！`;
		setTimeout(() => {$statusMessage = "";}, 3000);
		invoke("set_user_preference", {key: "siliconflow_token", value: siliconflowToken}).then(() => {
			console.log("Saved SiliconFlow token");
		});
		tokenManagementDialogOpen = false;
	}

	function saveBytedanceToken() {
		trackEvent('click:saveBytedanceToken');
		$statusMessage = `拜特火种Token已保存！`;
		setTimeout(() => {$statusMessage = "";}, 3000);
		invoke("set_user_preference", {key: "bytedance_token", value: bytedanceToken}).then(() => {
			console.log("Saved ByteDance token");
		});
		tokenManagementDialogOpen = false;
	}

	function clearTokens() {
		siliconflowToken = '';
		bytedanceToken = '';
		trackEvent('click:clearTokens');
		$statusMessage = `所有Token已清除！`;
		setTimeout(() => {$statusMessage = "";}, 3000);
		invoke("set_user_preference", {key: "siliconflow_token", value: ""});
		invoke("set_user_preference", {key: "bytedance_token", value: ""});
		tokenManagementDialogOpen = false;
	}

	function toggleLaunchAtStartup() {
		launchAtStartup = !launchAtStartup;
		trackEvent('click:toggleLaunchAtStartup', { launchAtStartup });
		$statusMessage = `Setting changed!`;
		setTimeout(() => {$statusMessage = "";}, 3000);
		invoke("set_user_preference", {key: "launch_at_startup", value: launchAtStartup}).then(() => {
			console.log("Set launch at startup flag to: " + showSearchSuggestions);
		});
	}

	function toggleGlobalShortcut() {
		globalShortcutEnabled = !globalShortcutEnabled;
		trackEvent('click:toggleGlobalShortcut', { globalShortcutEnabled });
		$statusMessage = `Setting changed. Restarting the app...`;
		setTimeout(() => {$statusMessage = "";}, 3000);
		invoke("set_user_preference", {key: "global_shortcut_enabled", value: globalShortcutEnabled}).then(() => {
			console.log("Set global shortcut flag to: " + globalShortcutEnabled);
		});
	}

	function toggleDetailedScan() {
		detailedScanEnabled = !detailedScanEnabled;
		trackEvent('click:toggleDetailedScan', { detailedScanEnabled });
		$statusMessage = `Setting changed!`;
		setTimeout(() => {$statusMessage = "";}, 3000);
		invoke("set_user_preference", {key: "detailed_scan", value: detailedScanEnabled}).then(() => {
			console.log("Set detailed scan flag to: " + detailedScanEnabled);
		});
	}

	function toggleManualSetupMode() {
		manualSetupMode = !manualSetupMode;
		trackEvent('click:toggleManualSetupMode', { manualSetupMode });
		$statusMessage = `Setting changed!`;
		setTimeout(() => {$statusMessage = "";}, 3000);
		invoke("set_user_preference", {key: "manual_setup", value: manualSetupMode}).then(() => {
			console.log("Set manual setup flag to: " + manualSetupMode);
		});
	}

	function toggleParsePDF() {
		parsePDF = !parsePDF;
		trackEvent('click:toggleParsePDF', { parsePDF });
		$statusMessage = `Setting changed!`;
		setTimeout(() => {$statusMessage = "";}, 3000);
		invoke("set_user_preference", {key: "parse_pdfs", value: parsePDF}).then(() => {
			console.log("Set parsePDF flag to: " + parsePDF);
		});
	}

	function toggleAutomaticBackgroundSync() {
		automaticBackgroundSyncEnabled = !automaticBackgroundSyncEnabled;
		trackEvent('click:toggleAutomaticBackgroundSync', { automaticBackgroundSyncEnabled });
		$statusMessage = `Setting changed!`;
		setTimeout(() => {$statusMessage = "";}, 3000);
		invoke("set_user_preference", {key: "automatic_background_sync", value: automaticBackgroundSyncEnabled}).then(() => {
			console.log("Set automatic background sync flag to: " + automaticBackgroundSyncEnabled);
		});
	}

	function resetDefault() {
    trackEvent('click:resetDefault');
		$statusMessage = `Settings reset. Restarting the app...`;
		setTimeout(() => {$statusMessage = "";}, 3000);
		invoke("reset_user_preferences").then(() => {
			console.log("User preferences reset to default");
		});
	}

	async function clearIndex() {
    trackEvent('click:clearIndex');
		await invoke("clear_index");
		$statusMessage = `Cleared!`;
	}

	function uninstallApp() {
    trackEvent("click:uninstallApp");
		goto('/uninstall');
	}

	async function addDocsToDB() {
		trackEvent('click:addDocsToDB');
		let isFolder = true;
		const yesFolders = await ask("Would you like to add individual files or complete folders?", { 
			title: 'Files or Folders',
			kind: 'info',
			okLabel: 'Folders',
			cancelLabel: 'Files'
		});
		let filePaths: String[] = [];
		if (yesFolders) {
			let folderPaths = await open({ 
				title: 'Add Folders',
				directory: true,
				recursive: true,
				multiple: true,
				canCreateDirectories: false
			});
			if (folderPaths === null) {
				return;
			}
			filePaths = folderPaths;
		} else {
			let filePathObjects = await open({ 
				title: 'Add Files',
				directory: false,
				multiple: true,
				canCreateDirectories: false
			});
			if (filePathObjects === null) {
				return;
			}
			filePaths = filePathObjects.map((file) => file);
			isFolder = false;
		}
		$statusMessage = "Adding documents to the database...";
		$dbCreationInProgress = true;
		$syncStatus = true;
		invoke("run_file_indexing", {filePaths: filePaths, isFolder: isFolder }).then((res) => {
			console.log(res);
			$statusMessage = "Documents added successfully!";
			setTimeout(() => {
				$statusMessage = "";
				$dbCreationInProgress = false;
				$syncStatus = false;
			}, 3000);
		});
	}

	function setNewGlobalShortcut() {
		// ensure that globalShortcutModifers[1] is not empty and different from globalShortcutModifiers[0]
		if (globalShortcutModifiers[1].value === globalShortcutModifiers[0].value) {
			globalShortcutModifiers[1] = {value: "", label: ""};
		}
		if (globalShortcutModifiers[1].value === "") {
			globalShortcut = globalShortcutModifiers[0].value + "+" + globalShortcutCode;
		} else {
			globalShortcut = globalShortcutModifiers[0].value + "+" + globalShortcutModifiers[1].value + "+" + globalShortcutCode;
		}
		console.log(globalShortcut);
		$statusMessage = `Setting changed. Restarting the app...`;
		setTimeout(() => {$statusMessage = "";}, 3000);
		invoke("set_new_global_shortcut", { newShortcutString: globalShortcut }).then((res) => {
			console.log(res);
		});
		if ($isMac) {
			globalShortcut = globalShortcut.replace("Alt", "Option");
			globalShortcut = globalShortcut.replace("Super", "Command");
		}
	}

	async function checkForAppUpdates() {
		// const update = { version: "v1.0.0", body: "buzee"};
		const update = await check();
		if (update === null) {
			if ($isMac) {
				await message('Failed to check for updates.\nPlease try again later.', {
					title: 'Error',
					kind: 'error',
					okLabel: 'OK'
				});
				return;
			} else {
				await message('You are on the latest version. Stay awesome!', {
					title: 'No Update Available',
					kind: 'info',
					okLabel: 'OK'
				});
			}
		} else if (update.available) {
			const yes = await ask(`Update to v${update.version} is available!\n\nRelease notes: ${update.body}`, {
				title: 'Update Available',
				kind: 'info',
				okLabel: 'Update',
				cancelLabel: 'Cancel'
			});
			if (yes) {
				await update.downloadAndInstall();
				await invoke("polite_restart");
			}
		} else {
			await message('You are on the latest version. Stay awesome!', {
				title: 'No Update Available',
				kind: 'info',
				okLabel: 'OK'
			});
		}
	}

	onMount(() => {
		invoke("get_os").then((res) => {
			// @ts-ignore
			if (res == "macos") {
				$isMac = true;
			} else {
				$isMac = false;
			}
		});

		invoke("get_user_preferences_state").then((res) => {
			console.log(res);
			// @ts-ignore
			$userPreferences = res;
			showSearchSuggestions = $userPreferences.show_search_suggestions;
			launchAtStartup = $userPreferences.launch_at_startup;
			globalShortcutEnabled = $userPreferences.global_shortcut_enabled;
			globalShortcut = $userPreferences.global_shortcut;
			
			// 加载AI供应商配置
			selectedAIProvider = $userPreferences.ai_provider || 'siliconflow';
			siliconflowToken = $userPreferences.siliconflow_token || '';
			bytedanceToken = $userPreferences.bytedance_token || '';
			console.log(globalShortcut);
			globalShortcut = globalShortcut.replace("Key", "");
			globalShortcut = globalShortcut.replace("Digit", "");
			if (globalShortcut.split("+").length === 2) {
				globalShortcutModifiers[0].value = globalShortcut.split("+")[0];
				globalShortcutModifiers[1].value = "";
				globalShortcutModifiers[0].label = globalShortcut.split("+")[0];
				globalShortcutModifiers[1].label = " ";
				globalShortcutCode = globalShortcut.split("+")[1];
			} else if (globalShortcut.split("+").length === 3) {
				globalShortcutModifiers[0].value = globalShortcut.split("+")[0];
				globalShortcutModifiers[1].value = globalShortcut.split("+")[1];
				globalShortcutModifiers[0].label = globalShortcut.split("+")[0];
				globalShortcutModifiers[1].label = globalShortcut.split("+")[1];
				globalShortcutCode = globalShortcut.split("+")[2];
			}
			console.log(globalShortcutModifiers);
			console.log(globalShortcutCode);
			if ($isMac) {
				globalShortcut = globalShortcut.replace("Alt", "Option");
				globalShortcut = globalShortcut.replace("Super", "Command");
			}
			console.log(globalShortcut);
			automaticBackgroundSyncEnabled = $userPreferences.automatic_background_sync;
			detailedScanEnabled = $userPreferences.detailed_scan;
			parsePDF = $userPreferences.parse_pdfs;
			manualSetupMode = $userPreferences.manual_setup;
		});
	});
</script>

<div class="flex flex-col" in:fade={{ delay: 0, duration: 500 }}>
  <h3 class="text-lg font-semibold leading-none tracking-tight">设置</h3>
  <p class="text-sm text-muted-foreground">调整设置，让 PromptBee 更适合您</p>
</div>
<div class="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed shadow-sm p-4">
	<table class="w-4/5 md:w-3/5 table table-bordered my-2">
		<!-- Buttons / Links -->
		<tr class="hover:text-violet-500">
			<td class="text-center px-2">
				<button on:click={() => addDocsToDB()}>
					<i class="bi bi-plus-circle" />
				</button>
			</td>
			<td class="py-2" role="button" on:click={() => addDocsToDB()}>
				添加文档
				<div class="flex items-center small-explanation gap-1">
					将文档添加到数据库
				</div>
			</td>
			<td class="">
				<PopoverIcon
					title="默认情况下，PromptBee 会扫描您的整个系统。您可以在此处添加来自外部驱动器或网络驱动器的文件。"
				/>
			</td>
		</tr>
		<tr class="hover:text-violet-500">
			<td class="text-center px-2">
				<button on:click={() => goto('/settings/ignore')}>
					<div class="flex">
						<i class="bi bi-file-earmark-x" />
						<i class="bi bi-folder-x" />
					</div>
				</button>
			</td>
			<td class="py-2" role="button" on:click={() => goto('/settings/ignore')}>
				忽略列表
				<div class="flex items-center small-explanation gap-1">
					<div>管理要忽略的文件和文件夹列表</div>
				</div>
			</td>
		</tr>
		<tr class="hover:text-violet-500">
			<td class="text-center px-2">
				<button on:click={() => goto('/settings/filetype-list')}>
					<div class="flex">
						<i class="bi bi-file-earmark" />
					</div>
				</button>
			</td>
			<td class="py-2" role="button" on:click={() => goto('/settings/filetype-list')}>
				文件类型列表
				<div class="flex items-center small-explanation gap-1">
					<div>管理要扫描的文件类型列表</div>
				</div>
			</td>
		</tr>

		<tr class="h-10">
			<td colspan="3"><Separator /></td>
		</tr>

		<!-- On/Off Toggles -->
		<tr>
			<td class="text-center px-2">
				<Switch class="hover:data-[state=checked]:bg-violet-500" bind:checked={showSearchSuggestions} on:click={() => toggleShowSearchSuggestions()} />
			</td>
			<td class="py-2 skip-hover">
				显示搜索建议
				<div class="flex items-center small-explanation gap-1">
					输入时显示搜索建议
				</div>
			</td>
		</tr>
		<tr>
			<td class="text-center px-2">
				<Switch class="hover:data-[state=checked]:bg-violet-500" bind:checked={globalShortcutEnabled} on:click={() => toggleGlobalShortcut()} />
			</td>
			<td class="py-2 skip-hover">
				允许全局快捷键
				<div class="flex items-center small-explanation gap-1">
					按下全局快捷键 <code class="small-explanation">{globalShortcut}</code>
						<Dialog.Root bind:open={globalShortcutDialogOpen}>
							<Dialog.Trigger class="skip-hover border p-1 rounded-full flex justify-center items-center gap-1 hover:border-violet-500 hover:text-violet-500"><PencilLine class="h-3 w-3"/></Dialog.Trigger>
							<Dialog.Content>
								<Dialog.Header>
								<Dialog.Title>更改全局快捷键</Dialog.Title>
								<Dialog.Description>按下全局快捷键可从任何地方显示应用。</Dialog.Description>
							</Dialog.Header>
								<div>
									<p>当前快捷键：<code>{globalShortcut}</code></p>
									<p>在下方设置新快捷键：</p>
									<div class="flex gap-1 justify-center items-center">
										<div class="col-4 flex items-center">
											<Select.Root bind:selected={globalShortcutModifiers[0]}>
			<Select.Trigger class="md:w-[150px]">
				<Select.Value placeholder={globalShortcutModifiers[0]} />
			</Select.Trigger>
			<Select.Content>
												{#if $isMac}
									<Select.Item value="Super">Command (⌘)</Select.Item>
	<Select.Item value="Alt">Option (⌥)</Select.Item>
	<Select.Item value="Control">Control (^)</Select.Item>
	{:else}
	<Select.Item value="Control">Control</Select.Item>
	<Select.Item value="Alt">Alt</Select.Item>
	{/if}
	<Select.Item value="Shift">Shift</Select.Item>
							</Select.Content>
		</Select.Root>
										</div>
										<div class="col-4 flex items-center">
											<Select.Root bind:selected={globalShortcutModifiers[1]}>
			<Select.Trigger class="md:w-[150px]">
				<Select.Value placeholder={globalShortcutModifiers[1]} />
			</Select.Trigger>
			<Select.Content>
												{#if $isMac}
										<Select.Item value="Super">Command (⌘)</Select.Item>
	<Select.Item value="Alt">Option (⌥)</Select.Item>
	<Select.Item value="Control">Control (^)</Select.Item>
	{:else}
	<Select.Item value="Control">Control</Select.Item>
	<Select.Item value="Alt">Alt</Select.Item>
	{/if}
	<Select.Item value="Shift">Shift</Select.Item>
	<Select.Item value="">&nbsp;</Select.Item>
							</Select.Content>
		</Select.Root>
										</div>
										<div class="col-4">
											<Input
												type="text"
												id="shortcut-input"
												class={`flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-offset-0 focus-visible:ring-0 md:w-[150px] ${globalShortcutCode === '' ? 'border-red-500' : ''}`}
												placeholder="按键"
												on:keydown={(e) => setKeydownHandlerOnGlobalShortuctInput(e)}
												bind:value={globalShortcutCode}
											/>
										</div>
									</div>
									<div class="my-2">
										{#if globalShortcutCode === ""}
											<small class="text-danger small-explanation">快捷键值不能为空</small>
											{#if globalShortcutModifiers[1].value === globalShortcutModifiers[0].value}<br/>{/if}
										{/if}
										{#if globalShortcutModifiers[1].value === globalShortcutModifiers[0].value}
											<small class="text-danger small-explanation">两个修饰键不能相同</small>
										{/if}
									</div>
								</div>
								<Dialog.Footer class="flex sm:justify-between items-center gap-2">
									<Dialog.Description>设置新快捷键将自动重启应用</Dialog.Description>
									<Button
												type="button"
												class="btn btn-success"
												disabled={globalShortcutCode === "" || globalShortcutModifiers[1].value === globalShortcutModifiers[0].value}
												on:click={() => setNewGlobalShortcut()}>保存</Button>
								</Dialog.Footer>
							</Dialog.Content>
						</Dialog.Root>
					将从任何地方显示应用
				</div>
			</td>
			<td>
				<PopoverIcon title="更改将在应用重启后生效" />
			</td>
		</tr>

		<tr class="h-10">
			<td colspan="3"><Separator /></td>
		</tr>

		<tr class="h-10">
			<td colspan="3" class="text-center text-muted-foreground font-mono"><small>AI模型配置</small></td>
		</tr>

		<!-- AI供应商选择 -->
		<tr class="hover:text-violet-500">
			<td class="text-center px-2">
				<Dialog.Root bind:open={aiProviderDialogOpen}>
					<Dialog.Trigger class="flex justify-center items-center w-full">
						<i class="bi bi-cpu" />
					</Dialog.Trigger>
					<Dialog.Content>
						<Dialog.Header>
							<Dialog.Title>选择AI模型供应商</Dialog.Title>
							<Dialog.Description>选择您偏好的AI模型供应商</Dialog.Description>
						</Dialog.Header>
						<div class="space-y-4">
							{#each aiProviders as provider}
								<div class="flex items-center space-x-2">
									<input
										type="radio"
										id={provider.value}
										name="aiProvider"
										value={provider.value}
										bind:group={selectedAIProvider}
										on:change={() => setAIProvider(provider.value)}
										class="w-4 h-4 text-violet-600 bg-gray-100 border-gray-300 focus:ring-violet-500"
									/>
									<label for={provider.value} class="text-sm font-medium text-gray-900">
										{provider.label}
									</label>
								</div>
							{/each}
						</div>
						<Dialog.Footer>
							<Dialog.Close asChild let:builder>
								<Button variant="secondary" aria-label="Close" builders={[builder]}>关闭</Button>
							</Dialog.Close>
						</Dialog.Footer>
					</Dialog.Content>
				</Dialog.Root>
			</td>
			<td class="py-2" role="button" on:click={() => {aiProviderDialogOpen = true;}}>
				AI模型供应商
				<div class="flex items-center small-explanation gap-1">
					当前选择：{aiProviders.find(p => p.value === selectedAIProvider)?.label}
				</div>
			</td>
			<td>
				<PopoverIcon title="选择您偏好的AI模型供应商，用于提示词生成和优化" />
			</td>
		</tr>

		<!-- Token管理 -->
		<tr class="hover:text-violet-500">
			<td class="text-center px-2">
				<Dialog.Root bind:open={tokenManagementDialogOpen}>
					<Dialog.Trigger class="flex justify-center items-center w-full">
						<i class="bi bi-key" />
					</Dialog.Trigger>
					<Dialog.Content class="max-w-md">
						<Dialog.Header>
							<Dialog.Title>Token管理</Dialog.Title>
							<Dialog.Description>管理您的AI供应商API Token</Dialog.Description>
						</Dialog.Header>
						<div class="space-y-4">
							<!-- 硅基流动Token -->
							<div>
								<label for="siliconflow-token" class="block text-sm font-medium text-gray-700 mb-1">
									硅基流动 Token
								</label>
								<Input
									id="siliconflow-token"
									type="password"
									placeholder="输入硅基流动API Token"
									bind:value={siliconflowToken}
									class="w-full"
								/>
								<Button
									size="sm"
									class="mt-2"
									on:click={saveSiliconflowToken}
									disabled={!siliconflowToken.trim()}
								>
									保存硅基流动Token
								</Button>
							</div>

							<!-- 拜特火种Token -->
							<div>
								<label for="bytedance-token" class="block text-sm font-medium text-gray-700 mb-1">
									拜特火种 Token
								</label>
								<Input
									id="bytedance-token"
									type="password"
									placeholder="输入拜特火种API Token"
									bind:value={bytedanceToken}
									class="w-full"
								/>
								<Button
									size="sm"
									class="mt-2"
									on:click={saveBytedanceToken}
									disabled={!bytedanceToken.trim()}
								>
									保存拜特火种Token
								</Button>
							</div>
						</div>
						<Dialog.Footer class="flex justify-between">
							<Button variant="destructive" size="sm" on:click={clearTokens}>
								清除所有Token
							</Button>
							<Dialog.Close asChild let:builder>
								<Button variant="secondary" aria-label="Close" builders={[builder]}>关闭</Button>
							</Dialog.Close>
						</Dialog.Footer>
					</Dialog.Content>
				</Dialog.Root>
			</td>
			<td class="py-2" role="button" on:click={() => {tokenManagementDialogOpen = true;}}>
				Token管理
				<div class="flex items-center small-explanation gap-1">
					管理AI供应商的API Token
				</div>
			</td>
			<td>
				<PopoverIcon title="安全地管理您的AI供应商API Token，用于提示词生成功能" />
			</td>
		</tr>

		<tr class="h-10">
			<td colspan="3"><Separator /></td>
		</tr>

		<tr class="h-10">
			<td colspan="3" class="text-center text-muted-foreground font-mono"><small>高级设置</small></td>
		</tr>

		<tr>
			<td class="text-center px-2">
				<Switch class="hover:data-[state=checked]:bg-violet-500" bind:checked={automaticBackgroundSyncEnabled} on:click={() => toggleAutomaticBackgroundSync()} />
			</td>
			<td class="py-2 skip-hover">
				允许自动后台扫描
				<div class="flex items-center small-explanation gap-1">
					<div>允许 PromptBee 自动扫描您的文件（每小时两次）</div>
				</div>
			</td>
			<td>
				<PopoverIcon title="我们建议保持此设置启用" />
			</td>
		</tr>
		<tr>
			<td class="text-center px-2">
				<Switch class="hover:data-[state=checked]:bg-violet-500" bind:checked={detailedScanEnabled} on:click={() => toggleDetailedScan()} />
			</td>
			<td class="py-2 skip-hover">
				扫描文件文本
				<div class="flex items-center small-explanation gap-1">
					<div>保持开启以便搜索文件内容（PDF 文件最后扫描）</div>
				</div>
			</td>
			<td>
				<PopoverIcon title="禁用此设置可能会提高速度但降低搜索结果质量"/>
			</td>
		</tr>
		<tr>
			<td class="text-center px-2">
				<Switch class="hover:data-[state=checked]:bg-violet-500" bind:checked={parsePDF} on:click={() => toggleParsePDF()} />
			</td>
			<td class="py-2 skip-hover">
				扫描 PDF 和图像中的文本
				<div class="flex items-center small-explanation gap-1">
					<div>此功能使用 OCR 技术，可能需要较长时间。</div>
				</div>
			</td>
			<td>
				<PopoverIcon title="禁用此设置可能会提高搜索结果质量但使应用不稳定"/>
			</td>
		</tr>
		<tr>
			<td class="text-center px-2">
				<Switch class="hover:data-[state=checked]:bg-violet-500" bind:checked={manualSetupMode} on:click={() => toggleManualSetupMode()} />
			</td>
			<td class="py-2 skip-hover">
				运行在手动设置模式
				<div class="flex items-center small-explanation gap-1">
					<div>在手动模式下，PromptBee 只会同步您自己添加的文件和文件夹。</div>
				</div>
			</td>
			<td>
				<PopoverIcon title="禁用此设置将使 PromptBee 自动扫描整个系统"/>
			</td>
		</tr>
		<tr class="hover:text-red-500">
			<td class="text-center px-2">
				<!-- <Switch class="hover:data-[state=checked]:bg-violet-500" bind:checked={manualSetupMode} on:click={() => toggleManualSetupMode()} /> -->
				<Dialog.Root bind:open={clearIndexDialogOpen}>
					<Dialog.Trigger class="flex justify-center items-center w-full">
						<TriangleAlert class="h-6 w-6" />
					</Dialog.Trigger>
					<Dialog.Content>
						<Dialog.Header>
							<Dialog.Title>清除索引</Dialog.Title>
							<Dialog.Description>清除索引后请记得运行后台同步</Dialog.Description>
						</Dialog.Header>
						{#if $statusMessage === "已清除！"}
			<p>完成！</p>
			<div class="flex justify-center items-center">
				<lottie-player src="/checkmark-done.json" background="transparent"  speed="1"  style="width: 200px; height: 200px;" autoplay></lottie-player>
			</div>
						{:else}
							<p class="mb-0">
							如果搜索结果质量不佳，清除索引然后重建可能会有帮助。<br/><br/>
							或者，您可以清除索引，关闭扫描文件文本设置，仅使用 PromptBee 搜索文件元数据。
						</p>
						{/if}
						<Dialog.Footer>
							<Dialog.Close asChild let:builder>
								<Button variant="secondary" aria-label="Close" builders={[builder]}>关闭</Button>
							</Dialog.Close>
							<Button on:click={() => clearIndex()}>是的，清除索引</Button>
						</Dialog.Footer>
					</Dialog.Content>
				</Dialog.Root>
			</td>
			<td class="py-2 skip-hover" role="button" on:click={() => {clearIndexDialogOpen = true;}}>
				清除索引
				<div class="flex items-center small-explanation gap-1">
					<div>如果搜索结果质量不佳，清除索引可能会有帮助。</div>
				</div>
			</td>
			<td>
				
			</td>
		</tr>

		<tr class="h-10">
			<td colspan="3"><Separator /></td>
		</tr>
	</table>
	<div class="w-4/5 md:w-3/5 flex justify-between settings-links">
		<div class="relative flex-grow max-w-full flex-1 px-4 text-start mobile-text-center my-1">
			<Button variant="link" class="gap-2 text-xs !px-2" on:click={() => resetDefault()}>
				<span class="font-normal text-xs">重置默认设置</span>
				<PopoverIcon title="Reset all settings to default and restart the app. This will NOT clear the database." />
			</Button>
		</div>
		<div class="relative flex-grow max-w-full flex-1 px-4 text-end mobile-text-center my-1">
			<Button variant="link" class="gap-2 text-xs !px-2" on:click={() => checkForAppUpdates()}>
				<span class="font-normal text-xs">检查更新</span>
			</Button>
		</div>
	</div>
</div>

<style lang="scss">
	.small-explanation {
		font-size: 0.7rem;
		font-weight: 300;
		padding: 0;
		background-color: inherit;

		&:not(code) {
			color: var(--bs-gray);
		}
	}

	.settings-links > div {
		@media (min-width: 576px) {
			font-size: 0.7rem;
			font-weight: 300;
			padding: 0;
			background-color: inherit;
			color: var(--bs-gray);
		}
	}

	tr {
		cursor: default;
		// &:not(.skip-hover):hover {
		// 	cursor: default;
		// 	color: var(--purple);
		// }
	}

	i {
		font-size: 1.5rem;
	}

	.mobile-text-center {
		@media (max-width: 576px) {
			text-align: center !important;
		}
	}
</style>
