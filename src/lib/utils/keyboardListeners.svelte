<script lang="ts">
	import { invoke } from "@tauri-apps/api/core";
	import { onMount } from 'svelte';
	import { clickRow, selectOneRow, selectAllRows } from './fileUtils';
	import { isMac, documentsShown, shiftKeyPressed, metaKeyPressed, showResultTextPreview, selectedResult, showIconGrid, searchSuggestionsDialogOpen } from '$lib/stores';
	import { trackEvent } from '@aptabase/web';
	import { goto } from '$app/navigation';
	import { page } from "$app/stores";
	

	const allowedKeys = [
		'Space',
		'Enter',
		'KeyO',
		'KeyA',
		'KeyF',
		'KeyK',
		'KeyP',
		'KeyN',
		'KeyS',
		'ShiftLeft',
		'ShiftRight',
		'Tab',
		'MetaLeft',
		'MetaRight',
		'ArrowDown',
		'ArrowUp',
		'ArrowLeft',
		'ArrowRight',
		'Escape',
		'CommandOrControl+A',
		'Digit1',
		'Digit2',
		'Digit3',
		'Digit4',
		'Digit5',
		'Digit6',
		'Digit7',
		'Digit8',
		'Digit9',
	];

	const eventPrefix = 'keyboardListener:';

	function keydownListener(e: KeyboardEvent) {
		if (e.code === 'MetaLeft' || e.code === 'MetaRight' || e.code === 'ControlLeft' || e.code === 'ControlRight') {
			console.log('meta key down');
			$metaKeyPressed = true;
		}
		if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
			console.log('shift key down');
			$shiftKeyPressed = true;
		}
		if (document.activeElement instanceof HTMLInputElement) return;
		if (allowedKeys.indexOf(e.code) < 0) return;

		// 彩蛋：直接跳转到便签本
		if ($metaKeyPressed && $shiftKeyPressed && e.code === 'KeyS') {
			e.preventDefault();
			trackEvent(eventPrefix + 'goToScratchPad');
			goto('/magic/scratchpad');
			return;
		}

		// 如果在搜索页面
		if ($page.route.id === '/search' ) {
			if (e.code === 'KeyN') {
				e.preventDefault();
				(document.querySelector('#next-page-results') as HTMLElement)?.click();
			}
			if (e.code === 'KeyP') {
				e.preventDefault();
				(document.querySelector('#previous-page-results') as HTMLElement)?.click();
			}
			if (e.code === 'Escape') {
				e.preventDefault();
				trackEvent(eventPrefix + 'deselectAllRows');
				selectAllRows(true);
				document.body.focus();
				return;
			}

			const selectedElement = document.activeElement as HTMLElement;
			let thisResultIndex: string | undefined = '-1';

			if ($metaKeyPressed && e.code === 'KeyA' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
				e.preventDefault();
				trackEvent(eventPrefix + 'selectAllRow');
				selectAllRows(false);
				return;
			}

			// 如果选中了一个结果
			if (selectedElement?.classList.contains('selected')) {
				thisResultIndex = Array.from(selectedElement?.classList)
					.find((className) => className.startsWith('result-'))
					?.split('-')[1];
				let result = $documentsShown[Number(thisResultIndex)];

				console.log("thisResultIndex:", thisResultIndex);
				console.log("meta key pressed:", $metaKeyPressed);

				if (e.code === 'Space') {
					e.preventDefault();
					trackEvent(eventPrefix + 'openQuickLook');
					// window.electronAPI?.openQuickLook(result.path);
					invoke("open_quicklook", { filePath: result.path })
				} else if (e.code === 'Enter') {
					e.preventDefault();
					trackEvent(eventPrefix + 'openFile');
					// window.electronAPI?.openFile(result.path);
					invoke("open_file_or_folder", { filePath: result.path })
				} else if (e.code === 'ArrowDown' && $metaKeyPressed && $isMac) {
					e.preventDefault();
					// window.electronAPI?.openFile(result.path);
					invoke("open_file_or_folder", { filePath: result.path })
				} else if (e.code === 'KeyO') {
					e.preventDefault();
					// window.electronAPI?.openFileFolder(result.path);
					invoke("open_folder_containing_file", { filePath: result.path })
				} else if (e.code === 'KeyP' && $shiftKeyPressed) {
					e.preventDefault();
					console.log(result);
					
					if (result.file_type !== 'folder' && result.last_parsed !== 0) {
						$showResultTextPreview = true;
						$selectedResult = result;
					}
				} else if (e.code === 'Tab' && $shiftKeyPressed) {
					$shiftKeyPressed = false;
				} else if (e.code === 'KeyP') {
					e.preventDefault();
					// togglePinState();
				} else if ((!$showIconGrid && e.code === 'ArrowUp') || ($showIconGrid && e.code === 'ArrowLeft')) {
					e.preventDefault();
					if (document.getElementsByClassName('selected').length > 2) {
						trackEvent(eventPrefix + 'deselectAllRows');
						selectAllRows(true);
					}
					if ($shiftKeyPressed) {
						// Have to find which is the "highest" result selected
						// const lastSelected = document.getElementsByClassName("selected")[0];
						// const lastSelectedIndex = Array.from(lastSelected?.classList).find((className) => className.startsWith("result-"))?.split("-")[1];
						// let prevIndex = (Number(lastSelectedIndex) ?? 0) - 1;
						// let prevElement = document.getElementsByClassName("result-" + prevIndex.toString())[0];
						// if (prevElement) {
						//   selectOneRow(prevElement as HTMLDivElement);
						// }
					} else {
						let prevElement = selectedElement.parentElement?.previousElementSibling?.children[0] as HTMLDivElement;
						clickRow(
							{ currentTarget: prevElement } as MouseEvent & {
								currentTarget: EventTarget & HTMLDivElement;
							},
							$shiftKeyPressed
						);
					}
					return;
				} else if ((!$showIconGrid && e.code === 'ArrowDown') || ($showIconGrid && e.code === 'ArrowRight')) {
					e.preventDefault();
					if (document.getElementsByClassName('selected').length > 2) {
						trackEvent(eventPrefix + 'deselectAllRows');
						selectAllRows(true);
					}
					if ($shiftKeyPressed) {
						// Have to find which is the "lowest" result selected
						// const lastSelected = document.getElementsByClassName("selected")[document.getElementsByClassName("selected").length - 1];
						// const lastSelectedIndex = Array.from(lastSelected?.classList).find((className) => className.startsWith("result-"))?.split("-")[1];
						// let nextIndex = (Number(lastSelectedIndex) ?? 0) + 1;
						// let nextElement = document.getElementsByClassName("result-" + nextIndex.toString())[0];
						// if (nextElement) {
						//   selectOneRow(nextElement as HTMLDivElement);
						// }
					} else {
						let nextElement = selectedElement.parentElement?.nextElementSibling?.children[0] as HTMLDivElement;
						clickRow(
							{ currentTarget: nextElement } as MouseEvent & {
								currentTarget: EventTarget & HTMLDivElement;
							},
							$shiftKeyPressed
						);
					}
					return;
				}
			}
		}

		if ($metaKeyPressed && (e.code === 'KeyF' || e.code === 'KeyK')) {
			e.preventDefault();
			if ($shiftKeyPressed) {
				console.log('Cmd + Shift + F');
				trackEvent(eventPrefix + 'toggleAppMode');
				// window.electronAPI?.toggleAppMode();
			} else {
				console.log('Cmd + F');
				trackEvent(eventPrefix + 'focusSearchBar');
				// 如果页面不是 /search，跳转到该页面
				if (window.location.pathname !== '/search') {
					goto('/search?highlight-search-bar=true');
				}
				// 聚焦搜索栏
				(document.querySelector('#search-input') as HTMLElement)?.click();
				// 聚焦 cmdk 对话框中的搜索栏（带有 [data-cmdk-input] 属性的 input 标签）
				if ($searchSuggestionsDialogOpen) {
					(document.querySelector('[data-cmdk-input]') as HTMLElement)?.focus();
				}
			}
			return;
		}

		
	}

	function keyupListener(e: KeyboardEvent) {
		if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
			console.log('shift key up');
			$shiftKeyPressed = false;
		}
		if (e.code === 'MetaLeft' || e.code === 'MetaRight' || e.code === 'ControlLeft' || e.code === 'ControlRight') {
			console.log('meta key up');
			$metaKeyPressed = false;
		}
		// 修复：防止 meta 和 shift 键值卡住
		if (['MetaLeft','MetaRight','ControlLeft','ControlRight','ShiftLeft','ShiftRight'].indexOf(e.code) < 0 
			&& ($searchSuggestionsDialogOpen && document.activeElement?.hasAttribute('data-cmdk-input'))) {
			console.log("hacker");
			$metaKeyPressed = false;
			$shiftKeyPressed = false;
		}
	}

	onMount(() => {
		document.addEventListener('keyup', keyupListener);
		document.addEventListener('keydown', keydownListener);
	});
</script>
